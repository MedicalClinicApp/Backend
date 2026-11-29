import React, { useState, useEffect } from 'react';
import {
    Calendar,
    LogOut,
    FileText,
    PlusCircle,
    CheckCircle,
    ChevronRight
} from 'lucide-react';

const PatientPanel = ({ onLogout }) => {

    const user = JSON.parse(localStorage.getItem("user"));
    const patientId = user?.id;

    const [activeTab, setActiveTab] = useState('dashboard');

    const [myVisits, setMyVisits] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [recommendations, setRecommendations] = useState([]);

    const [bookingData, setBookingData] = useState({
        doctorId: '',
        date: '',
        time: ''
    });

    const [showSuccess, setShowSuccess] = useState(false);

    // =========================
    // FETCH WIZYT
    // =========================
    const fetchVisits = async () => {
    if (!patientId) return;

    const res = await fetch(`http://localhost:5003/get_appointments`);
    const data = await res.json();

    const filtered = data.filter(v => v.patient_id === patientId);
    setMyVisits(filtered);
};

    // =========================
    // FETCH LEKARZY
    // =========================
    const fetchDoctors = async () => {
    const res = await fetch("http://localhost:5002/get_doctors");
    const data = await res.json();
    setDoctors(data);
};

    // =========================
    // INIT
    // =========================
    useEffect(() => {
    fetchDoctors();
    fetchVisits();
}, []);

     // =========================
    // BOOK VISIT
    // =========================
    const handleBookVisit = async (e) => {
        e.preventDefault();

        // Bezpieczne porównanie ID jako String zapobiega błędom typów danych
        const selectedDoc = doctors.find(d => String(d.id) === String(bookingData.doctorId));

        if (!selectedDoc) {
            alert("Proszę wybrać lekarza z listy!");
            return;
        }

        try {
            const res = await fetch("http://localhost:5003/api/appointments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    patient_id: patientId,
                    doctor_id: selectedDoc.id,
                    doctor_name: selectedDoc.name,
                    doctor_surname: selectedDoc.surname,
                    doctor_specialty: selectedDoc.specialty || selectedDoc.specialization || "", 
                    doctor_specialization: selectedDoc.specialization || selectedDoc.specialty || "", 
                    date: bookingData.date,
                    time: bookingData.time
                })
            });

            if (res.ok) {
                setShowSuccess(true);
                setBookingData({ doctorId: '', date: '', time: '' }); // Reset pól formularza
                fetchVisits(); // Automatyczne odświeżenie listy wizyt pod formularzem
                setTimeout(() => setShowSuccess(false), 3000);
            } else {
                alert("Błąd serwera podczas zapisywania wizyty.");
            }
        } catch (err) {
            console.error("Błąd sieci:", err);
            alert("Brak połączenia z serwerem.");
        }
    };

    const fetchRecommendations = async () => {

    try {

        const all = [];

        for (const visit of myVisits) {

            const res = await fetch(
                `http://localhost:5004/get_recommendations_by_appointment_id/${visit.id}`
            );

            if (res.ok) {

                const data = await res.json();

                if (Array.isArray(data)) {

                    all.push({
                        appointmentId: visit.id,
                        visit,
                        recommendations: data
                    });

                }
            }
        }

        setRecommendations(all);

    } catch (err) {

        console.error(err);

    }
};
useEffect(() => {

    if (myVisits.length > 0) {
        fetchRecommendations();
    }

}, [myVisits]);

    // =========================
    // UI
    // =========================
    return (
        <div className="min-h-screen bg-gray-50 flex">

            {/* SIDEBAR */}
            <aside className="w-64 bg-neutral-900 text-white flex flex-col">

                <div className="p-8 border-b border-white/10">
                    <div className="text-xl font-bold uppercase">
                        Klinika <span className="text-red-500 italic">ABC</span>
                    </div>
                    <div className="text-[9px] opacity-50 uppercase">
                        Panel Pacjenta
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2">

                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`w-full flex items-center gap-3 p-3 text-[10px] uppercase ${
                            activeTab === 'dashboard'
                                ? 'bg-[#711616]'
                                : 'text-gray-400 hover:bg-white/5'
                        }`}
                    >
                        <Calendar size={16} /> Wizyty
                    </button>

                    <button
                        onClick={() => setActiveTab('book')}
                        className={`w-full flex items-center gap-3 p-3 text-[10px] uppercase ${
                            activeTab === 'book'
                                ? 'bg-[#711616]'
                                : 'text-gray-400 hover:bg-white/5'
                        }`}
                    >
                        <PlusCircle size={16} /> Rezerwacja
                    </button>

                </nav>

                <button
                    onClick={onLogout}
                    className="p-6 text-[10px] uppercase text-gray-400 hover:text-white border-t border-white/10"
                >
                    Wyloguj
                </button>

            </aside>

            {/* MAIN */}
            <main className="flex-1 p-10">

                {/* DASHBOARD */}
                {activeTab === 'dashboard' && (
                    <div>
                        <h1 className="text-2xl font-light mb-8">
                            Twoje wizyty
                        </h1>

                        {myVisits.length === 0 && (
                            <p className="text-gray-500">Brak wizyt</p>
                        )}

                        <div className="space-y-4">
                            {myVisits.map(v => (
                                <div
                                    key={v.id}
                                    className="bg-white p-6 shadow-sm border-l-4 border-blue-500"
                                >
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="font-bold text-gray-800">
                                                dr {v.doctor_name} {v.doctor_surname}
                                            </p>
                                            <p className="text-xs text-blue-600 font-medium uppercase tracking-wider mb-2">
                                                {v.doctor_specialty || "Lekarz spec."}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                Termin: {v.date} {v.time}
                                            </p>
                                        </div>
                                        <ChevronRight className="text-gray-300" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    


                )}

                {/* BOOK */}
                {activeTab === 'book' && (
                    <div className="max-w-xl">

                        <h1 className="text-2xl font-light mb-8">
                            Umów wizytę
                        </h1>

                        {showSuccess ? (
                            <div className="bg-green-50 p-10 text-center">
                                <CheckCircle className="mx-auto text-green-500 mb-3" />
                                <p className="font-bold text-green-700">
                                    Zarezerwowano wizytę
                                </p>
                            </div>
                        ) : (
                            <form
                                onSubmit={handleBookVisit}
                                className="bg-white p-8 shadow space-y-5"
                            >

                                <select
                                    required
                                    className="w-full p-3 border bg-gray-400"
                                    value={bookingData.doctorId}
                                    onChange={(e) =>
                                        setBookingData({
                                            ...bookingData,
                                            doctorId: e.target.value
                                        })
                                    }
                                >
                                    <option value="">Wybierz lekarza</option>
                                    {doctors.map(d => (
                                        <option key={d.id} value={d.id}>
                                            {d.name} {d.surname}
                                        </option>
                                    ))}
                                </select>

                                <input
                                    type="date"
                                    required
                                    className="w-full p-3 border bg-gray-400"
                                    onChange={(e) =>
                                        setBookingData({
                                            ...bookingData,
                                            date: e.target.value
                                        })
                                    }
                                />

                                <input
                                    type="time"
                                    required
                                    className="w-full p-3 border bg-gray-400"
                                    onChange={(e) =>
                                        setBookingData({
                                            ...bookingData,
                                            time: e.target.value
                                        })
                                    }
                                />

                                <button
                                    type="submit"
                                    className="w-full bg-[#711616] text-white p-4"
                                >
                                    Potwierdź
                                </button>

                            </form>
                        )}
                    </div>
                )}

            </main>
        </div>
    );
};

export default PatientPanel;