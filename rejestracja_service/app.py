from flask import Flask, request, render_template, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_session import Session
from flask import Flask, request, jsonify
from flask_cors import CORS
import random
import string


app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///patients.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SESSION_TYPE'] = 'filesystem'
Session(app)

db = SQLAlchemy(app)

# Model Pacjenta
class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    surname = db.Column(db.String(50), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    contact = db.Column(db.String(50), nullable=False)
    password = db.Column(db.String(100), nullable=False)

# Model Lekarza
class Doctor(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    surname = db.Column(db.String(50), nullable=False)
    specialty = db.Column(db.String(100), nullable=False)
    password = db.Column(db.String(100), nullable=False)


# Strona główna
@app.route('/')
def home():
    patients = Patient.query.all()  # Pobierz wszystkich pacjentów
    doctors = Doctor.query.all()    # Pobierz wszystkich lekarzy
    return render_template('index.html', patients=patients, doctors=doctors)

# Dodanie pacjenta
@app.route('/add_patient', methods=['GET', 'POST'])
def add_patient():
    if request.method == 'POST':
        name = request.form['name']
        surname = request.form['surname']
        age = request.form['age']
        contact = request.form['contact']
        password = f"{request.form['name']}{request.form['surname']}{request.form['age']}"
        # password = generate_password()

        new_patient = Patient(name=name, surname=surname, age=age, contact=contact, password=password)
        db.session.add(new_patient)
        db.session.commit()
        print(f'Patient: name={name}, surname={surname}, age={age}, contact={contact}, password={password}', flush=True)
        return redirect('/')

    return render_template('add_patient.html')

@app.route('/api/patients', methods=['POST'])
def add_patient_api():
    data = request.get_json()

    patient = Patient(
        name=data['name'],
        surname=data['surname'],
        age=data.get('age', 0),
        contact=data.get('contact', ''),
        password=data.get('password', '123')
    )

    db.session.add(patient)
    db.session.commit()

    return jsonify({"message": "created"})

@app.route('/api/doctors', methods=['POST'])
def add_doctor_api():
    data = request.get_json()

    doctor = Doctor(
        name=data['name'],
        surname=data['surname'],
        specialty=data['specialty'],
        password=data.get('password', '123')
    )

    db.session.add(doctor)
    db.session.commit()

    return jsonify({"message": "created"})

def generate_password(length=12):
    chars = string.ascii_letters + string.digits
    password = ''.join(random.choice(chars) for _ in range(length))
    print(password)
    return password

# Edytowanie pacjenta
@app.route('/edit_patient/<int:id>', methods=['GET', 'POST'])
def edit_patient(id):
    patient = Patient.query.get_or_404(id)
    
    if request.method == 'POST':
        patient.name = request.form['name']
        patient.surname = request.form['surname']
        patient.age = request.form['age']
        patient.contact = request.form['contact']
        
        db.session.commit()
        return redirect('/')

    return render_template('edit_patient.html', patient=patient)

# Dodanie lekarza
@app.route('/add_doctor', methods=['GET', 'POST'])
def add_doctor():
    if request.method == 'POST':
        name = request.form['name']
        surname = request.form['surname']
        specialty = request.form['specialty']
        password = f"{request.form['name']}{request.form['surname']}{request.form['specialty']}"
        # password = generate_password()

        new_doctor = Doctor(name=name, surname=surname, specialty=specialty, password=password)
        db.session.add(new_doctor)
        db.session.commit()
        print(f'Doctor: name={name}, surname={surname}, specialty={specialty}, password={password}', flush=True)

        return redirect('/')

    return render_template('add_doctor.html')

# Edytowanie lekarza
@app.route('/edit_doctor/<int:id>', methods=['GET', 'POST'])
def edit_doctor(id):
    doctor = Doctor.query.get_or_404(id)
    
    if request.method == 'POST':
        doctor.name = request.form['name']
        doctor.surname = request.form['surname']
        doctor.specialty = request.form['specialty']
        
        db.session.commit()
        return redirect('/')

    return render_template('edit_doctor.html', doctor=doctor)

# Endpoint do pobrania pacjenta po imieniu (do logowania)
@app.route('/get_patient/<name>', methods=['GET'])
def get_patient(name):
    patient = Patient.query.filter_by(name=name).first()
    
    if patient:
        return jsonify({
            "id": patient.id,
            "name": patient.name,
            "surname": patient.surname,
            "password": patient.password
        }), 200
    else:
        return jsonify({"message": "Pacjent nie znaleziony"}), 404


# Endpoint do pobrania pacjenta po ID
@app.route('/get_patient_by_id/<int:patient_id>', methods=['GET'])
def get_patient_by_id(patient_id):
    patient = Patient.query.filter_by(id=patient_id).first()
    print('rejestracja - patient_id', patient_id)
    print('password: ', patient.password)
    if patient:
        return jsonify({
            "id": patient.id,
            "name": patient.name,
            "surname": patient.surname,
            "age": patient.age,
            "password": patient.password
        }), 200
    else:
        return jsonify({"message": "Pacjent nie znaleziony"}), 404




# Endpoint do pobrania lekarzy
@app.route('/get_doctors', methods=['GET'])
def get_doctors():
    doctors = Doctor.query.all()  # Pobieramy wszystkich lekarzy z bazy danych
    
    # Jeśli są lekarze w bazie danych
    if doctors:
        doctors_list = [
            {
                "id": doctor.id,
                "name": doctor.name,
                "surname": doctor.surname,
                "specialty": doctor.specialty,
                "password": doctor.password
            }
            for doctor in doctors
        ]
        return jsonify(doctors_list), 200
    else:
        return jsonify({"message": "Brak lekarzy w systemie"}), 404
    
@app.route('/get_patients', methods=['GET'])
def get_patients():
    patients = Patient.query.all()

    return jsonify([
        {
            "id": p.id,
            "name": p.name,
            "surname": p.surname,
            "age": p.age,
            "contact": p.contact
        }
        for p in patients
    ]) 



# @app.route('/api/login', methods=['POST'])
# def api_login():

#     data = request.get_json()

#     login = data.get('login')
#     password = data.get('password')
#     role = data.get('role')

#     # LOGIN LEKARZA
#     if role == 'doctor':

#         doctor = Doctor.query.filter_by(name=login).first()

#         if doctor and doctor.password == password:
#             return jsonify({
#                 "success": True,
#                 "role": "doctor",
#                 "id": doctor.id,
#                 "name": doctor.name,
#                 "surname": doctor.surname,
#                 "specialty": doctor.specialty
#             }), 200

#     # LOGIN PACJENTA
#     elif role == 'patient':

#         patient = Patient.query.filter_by(name=login).first()

#         if patient and patient.password == password:
#             return jsonify({
#                 "success": True,
#                 "role": "patient",
#                 "id": patient.id,
#                 "name": patient.name,
#                 "surname": patient.surname
#             }), 200

#     # ADMIN
#     elif role == 'admin':

#         if login == 'admin' and password == '123':
#             return jsonify({
#                 "success": True,
#                 "role": "admin"
#             }), 200

#     return jsonify({
#         "success": False,
#         "message": "Nieprawidłowe dane logowania"
#     }), 401

@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.get_json()

    login = data.get('login', '').strip().lower()
    password = data.get('password', '').strip()
    role = data.get('role')

    # ADMIN
    if role == 'admin':
        if login == 'admin' and password == 'admin':
            return jsonify({
                "role": "admin",
                "name": "Admin"
            }), 200

        return jsonify({"message": "Złe dane admina"}), 401

    # PACJENT
    if role == 'patient':
        patient = None

        for p in Patient.query.all():
            full_login = f"{p.name}{p.surname}".lower()
            if full_login == login:
                patient = p
                break

        if patient and patient.password == password:
            return jsonify({
                "role": "patient",
                "id": patient.id,
                "name": patient.name,
                "surname": patient.surname
            }), 200

        return jsonify({"message": "Błędny pacjent"}), 401

    # LEKARZ
    if role == 'doctor':
        doctor = None

        for d in Doctor.query.all():
            full_login = f"{d.name}{d.surname}".lower()
            if full_login == login:
                doctor = d
                break

        if doctor and doctor.password == password:
            return jsonify({
                "role": "doctor",
                "id": doctor.id,
                "name": doctor.name,
                "surname": doctor.surname
            }), 200

        return jsonify({"message": "Błędny lekarz"}), 401

    return jsonify({"message": "Nieznana rola"}), 400

@app.route('/api/patients/<int:id>', methods=['PUT'])
def update_patient(id):
    data = request.get_json()

    patient = Patient.query.get(id)

    if not patient:
        return jsonify({"message": "Not found"}), 404

    patient.name = data.get('name', patient.name)
    patient.surname = data.get('surname', patient.surname)
    patient.age = data.get('age', patient.age)
    patient.contact = data.get('contact', patient.contact)

    db.session.commit()

    return jsonify({"message": "updated"})

@app.route('/api/doctors/<int:id>', methods=['PUT'])
def update_doctor(id):
    data = request.get_json()

    doctor = Doctor.query.get(id)

    if not doctor:
        return jsonify({"message": "Not found"}), 404

    doctor.name = data.get('name', doctor.name)
    doctor.surname = data.get('surname', doctor.surname)
    doctor.specialty = data.get('specialty', doctor.specialty)

    db.session.commit()

    return jsonify({"message": "updated"})

@app.route('/api/patients/<int:id>', methods=['DELETE'])
def delete_patient(id):
    patient = Patient.query.get(id)

    if not patient:
        return jsonify({"message": "Not found"}), 404

    db.session.delete(patient)
    db.session.commit()

    return jsonify({"message": "deleted"})

@app.route('/api/doctors/<int:id>', methods=['DELETE'])
def delete_doctor(id):
    doctor = Doctor.query.get(id)

    if not doctor:
        return jsonify({"message": "Not found"}), 404

    db.session.delete(doctor)
    db.session.commit()

    return jsonify({"message": "deleted"})

@app.route('/debug/patients')
def debug_patients():
    patients = Patient.query.all()
    return jsonify([
        {
            "id": p.id,
            "name": p.name,
            "surname": p.surname,
            "password": p.password
        } for p in patients
    ])

if __name__ == '__main__':
    with app.app_context():
        db.create_all()  # Tworzy bazę danych, jeśli jeszcze nie istnieje
    app.run(host='0.0.0.0', debug=True, port=5002)  # Uruchom na porcie 5002
