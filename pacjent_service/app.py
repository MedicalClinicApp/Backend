import requests
from flask import Flask, request, render_template, redirect, url_for, session, flash, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_session import Session
from flask_cors import CORS

app = Flask(__name__)
# Otwieramy CORS szeroko, aby React z localhost:3000 mógł swobodnie rozmawiać z Flaskiem
CORS(app, supports_credentials=True)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///appointments.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_COOKIE_NAME'] = 'patient_session'
Session(app)

db = SQLAlchemy(app)

# ==========================================
# MODELE BAZY DANYCH
# ==========================================
class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    surname = db.Column(db.String(50), nullable=False)
    password = db.Column(db.String(100), nullable=False)
    appointments = db.relationship('Appointment', back_populates='patient', cascade='all, delete-orphan')

class Appointment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    doctor_id = db.Column(db.Integer, nullable=False)
    doctor_name = db.Column(db.String(50), nullable=False)
    doctor_surname = db.Column(db.String(50), nullable=False)
    doctor_specialty = db.Column(db.String(100), nullable=False)
    appointment_date = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), default="pending")
    patient = db.relationship('Patient', back_populates='appointments')


# Powołanie tabel przy starcie (na wypadek braku pliku sqlite)
with app.app_context():
    db.create_all()


# ==========================================
# TRADYCYJNE ŚCIEŻKI (HTML / SZABLONY)
# ==========================================
@app.route('/', methods=['GET', 'POST'])
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        name = request.form['name']
        password = request.form['password']
        response = requests.get(f'http://rejestracja:5002/get_patient/{name}')
        if response.status_code == 200:
            patient_data = response.json()
            if patient_data and password == patient_data.get("password"):
                session['patient_id'] = patient_data["id"]
                session['patient_name'] = patient_data["name"]
                session['patient_surname'] = patient_data["surname"]
                session['patient_password'] = patient_data["password"]
                return redirect('/appointments')
            else:
                return "Nieprawidłowe dane logowania, spróbuj ponownie!"
        else:
            return "Nie znaleziono pacjenta, spróbuj ponownie!"
    return render_template('login.html')

@app.route('/appointments', methods=['GET', 'POST'])
def appointments():
    if 'patient_id' not in session:
        return redirect(url_for('login'))

    response = requests.get('http://rejestracja:5002/get_doctors')
    doctors = response.json() if response.status_code == 200 else []

    if request.method == 'POST':
        doctor_id = request.form['doctor_id']
        appointment_date = request.form['appointment_date']
        doctor = next((doc for doc in doctors if doc['id'] == int(doctor_id)), None)

        if not doctor_id or not appointment_date:
            return "Wszystkie pola są wymagane!", 400

        patient = db.session.get(Patient, session.get('patient_id'))
        if not patient:
            patient = Patient(
                id=session.get('patient_id'),
                name=session.get('patient_name'),
                surname=session.get('patient_surname'),
                password=session.get('patient_password')
            )
            try:
                db.session.add(patient)
                db.session.commit()
            except Exception as e:
                db.session.rollback()
                flash(f"Błąd zapisu pacjenta: {str(e)}")
                return redirect(url_for('appointments'))

        new_appointment = Appointment(
            patient_id=session.get('patient_id'),
            doctor_id=doctor['id'],
            doctor_name=doctor['name'],
            doctor_surname=doctor['surname'],
            doctor_specialty=doctor.get('specialty') or doctor.get('specialization') or 'Lekarz',
            appointment_date=appointment_date
        )

        try:
            db.session.add(new_appointment)
            db.session.commit()
            return redirect('/view_appointments')
        except Exception as e:
            db.session.rollback()
            flash(f"Coś poszło nie tak: {str(e)}")
            return redirect(url_for('appointments'))

    return render_template('appointments.html', doctors=doctors)

@app.route('/view_appointments')
def view_appointments():
    if 'patient_id' not in session:
        return redirect(url_for('login'))
    
    patient = db.session.get(Patient, session['patient_id'])
    patient_full_name = session['patient_name'] + ' ' + session['patient_surname']
    
    if not patient:
        return "Nie znaleziono wizyt pacjenta", 404
    
    appointments = patient.appointments
    appointments_with_recommendations = []

    for appointment in appointments:
        response = requests.get(f'http://lekarz:5004/get_recommendations_by_appointment_id/{appointment.id}')
        recommendations = response.json() if response.status_code == 200 else []
        appointments_with_recommendations.append({
            "appointment": appointment,
            "recommendations": recommendations
        })

    return render_template('view_appointments.html', appointments_with_recommendations=appointments_with_recommendations, patient_full_name=patient_full_name)


# ==========================================
# NOWE ENDPOINTY DLA KLIENTA REACT (API)
# ==========================================

# 1. POBIERANIE WIZYT
# @app.route('/get_appointments', methods=['GET'])
# def get_appointments():
#     try:
#         appointments_list = Appointment.query.all()
#         output = []
#         for appt in appointments_list:
#             output.append({
#                 "id": appt.id,
#                 "patient_id": appt.patient_id,
#                 "doctor_id": appt.doctor_id,
#                 "doctor_name": appt.doctor_name,
#                 "doctor_surname": appt.doctor_surname,
#                 "doctor_specialty": appt.doctor_specialty,
#                 "date": appt.appointment_date,
#                 "time": ""  # Rozbicie obsługuje frontend z zapisanego stringa
#             })
#         return jsonify(output), 200
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

@app.route('/get_appointments', methods=['GET'])
def get_appointments():
    doctor_id = request.args.get('doctor_id')

    query = Appointment.query

    if doctor_id:
        query = query.filter_by(doctor_id=doctor_id)

    appointments_list = query.all()

    return jsonify([
        {
            "id": appt.id,
            "patient_id": appt.patient_id,
            "doctor_id": appt.doctor_id,
            "doctor_name": appt.doctor_name,
            "doctor_surname": appt.doctor_surname,
            "doctor_specialty": appt.doctor_specialty,
            "date": appt.appointment_date,
            "status": appt.status
        }
        for appt in appointments_list
    ])


# 2. ZAPISYWANIE WIZYTY PRZEZ INTERFEJS JSON (API REACT) - W PEŁNI DOKOŃCZONE
@app.route('/api/appointments', methods=['POST'])
def api_create_appointment():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Brak danych JSON w żądaniu"}), 400

    patient_id = data.get('patient_id')
    if not patient_id:
        return jsonify({"error": "Brak identyfikatora pacjenta (patient_id)"}), 400

    # Sprawdzenie / synchronizacja instancji pacjenta w bazie wizyt
    patient = db.session.get(Patient, patient_id)
    if not patient:
        try:
            response = requests.get(f'http://rejestracja:5002/get_patient_by_id/{patient_id}', timeout=2)
            if response.status_code != 200:
                response = requests.get(f'http://localhost:5002/get_patient_by_id/{patient_id}', timeout=2)
            
            if response.status_code == 200:
                p_data = response.json()
                patient = Patient(id=patient_id, name=p_data['name'], surname=p_data['surname'], password=p_data.get('password', '***'))
            else:
                patient = Patient(id=patient_id, name="Pacjent", surname=str(patient_id), password="***")
        except Exception:
            patient = Patient(id=patient_id, name="Pacjent", surname=str(patient_id), password="***")

        try:
            db.session.add(patient)
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": f"Nie udało się zainicjować pacjenta w bazie: {str(e)}"}), 500

    # Łączenie daty i godziny w jeden czytelny string
    full_date_string = f"{data.get('date')} {data.get('time')}".strip()

    # Szukanie specjalizacji ze wszystkich możliwych kluczy wysłanych przez klienta
    detected_specialty = (
        data.get('doctor_specialization') or 
        data.get('doctor_specialty') or 
        "Lekarz"
    )

    new_appointment = Appointment(
        patient_id=patient_id,
        doctor_id=data.get('doctor_id'),
        doctor_name=data.get('doctor_name'),
        doctor_surname=data.get('doctor_surname'),
        doctor_specialty=detected_specialty,
        appointment_date=full_date_string,
        status="pending"
    )

    try:
        db.session.add(new_appointment)
        db.session.commit()
        return jsonify({"message": "Wizyta została pomyślnie zapisana!", "id": new_appointment.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Błąd zapisu wizyty: {str(e)}"}), 500

# 3. USUWANIE WIZYTY
@app.route('/api/appointments/<int:appointment_id>', methods=['DELETE'])
def delete_appointment(appointment_id):

    try:

        appointment = db.session.get(Appointment, appointment_id)

        if not appointment:
            return jsonify({
                "error": "Nie znaleziono wizyty"
            }), 404

        # ==========================================
        # USUWANIE REKOMENDACJI LEKARZA
        # ==========================================

        try:

            requests.delete(
                f'http://lekarz:5004/api/recommendations/by_appointment/{appointment_id}',
                timeout=2
            )

        except Exception:
            pass

        # ==========================================
        # USUWANIE WIZYTY
        # ==========================================

        db.session.delete(appointment)
        db.session.commit()

        return jsonify({
            "message": "Wizyta została usunięta"
        }), 200

    except Exception as e:

        db.session.rollback()

        return jsonify({
            "error": str(e)
        }), 500


@app.route('/api/appointments/<int:appointment_id>/status', methods=['PATCH'])
def update_status(appointment_id):

    appointment = Appointment.query.get(appointment_id)

    if not appointment:
        return jsonify({
            "error": "Appointment not found"
        }), 404

    data = request.json

    appointment.status = data.get(
        "status",
        appointment.status
    )

    db.session.commit()

    return jsonify({
        "message": "Status updated"
    })



if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5003, debug=True)
