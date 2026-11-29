import React, { useState, useEffect } from 'react';
import { Calendar, ClipboardList, LogOut, Search, User, History, MessageSquarePlus, CheckCircle } from 'lucide-react';
import { useNavigate } from "react-router-dom";

const DoctorPanel = ({ onLogout }) => {

    const user = JSON.parse(localStorage.getItem("user"));
    const doctorId = user?.id;

    const doctorName = user
    ? `dr ${user.name} ${user.surname}`
    : "Nieznany lekarz";

    // 1. STANY
    const [activeTab, setActiveTab] = useState('today'); // 'today' lub 'history'
    const [selectedVisit, setSelectedVisit] = useState(null);
    const [newNote, setNewNote] = useState(''); // Stan dla pola tekstowego
    const [saveSuccess, setSaveSuccess] = useState(false); // Komunikat o zapisie
    const [pendingVisits, setPendingVisits] = useState([]);
    const [doneVisits, setDoneVisits] = useState([]);

    // Historia jako stan, aby można było do niej dodawać
    const [dynamicHistory, setDynamicHistory] = useState([
        // { date: '2024-05-10', doctor: 'dr Adam Ginek (Kardiolog)', note: 'Zalecane EGO wysiłkowe. Pacjent zgłasza kołatanie serca.' },
        // { date: '2024-04-15', doctor: 'dr Beata Myca (Ortopeda)', note: 'Zalecenie rehabilitacji stawu kolanowego 2x w tygodniu.' }
    ]);

    // const visits = [
    //     { id: 1, time: '09:00', patient: 'Jan Kowalski', reason: 'Bóle w klatce piersiowej', status: 'Oczekuje' },
    //     { id: 2, time: '10:30', patient: 'Anna Nowak', reason: 'Konsultacja wyników krwi', status: 'W trakcie' },
    //     { id: 3, time: '12:00', patient: 'Marek Zięba', reason: 'Kontrola pooperacyjna', status: 'Oczekuje' },
    // ];
    const [visits, setVisits] = useState([]);

    useEffect(() => {

    fetch(`http://localhost:5004/api/appointments/${doctorId}`)
        .then(res => res.json())
        .then(data => {

            const mappedVisits = data.map(app => ({
                id: app.id,
                time: app.date || '09:00',
                patient: `${app.patient_name} ${app.patient_surname}`,
                reason: app.reason || 'Konsultacja',
                status: app.status,

                patient_id: app.patient_id,

                recommendations: app.recommendations || []
            }));
            setPendingVisits(
                mappedVisits.filter(v => v.status === "pending")
            );

            setDoneVisits(
                mappedVisits.filter(v => v.status === "done")
            );

            setVisits(mappedVisits);
        })
        .catch(err => console.error(err));

}, []);

useEffect(() => {

    if (selectedVisit) {

        const mappedHistory = selectedVisit.recommendations.map(r => ({
            date: selectedVisit.date,
            time: selectedVisit.time,
            doctor: r.doctor_specialty,
            note: r.recommendation
        }));

        setDynamicHistory(mappedHistory);
    }

}, [selectedVisit]);

    // 2. FUNKCJA ZAPISU
    // const handleSaveNote = () => {
    //     if (!newNote.trim()) return; // Nie zapisuj pustych

    //     const entry = {
    //         date: new Date().toLocaleDateString(),
    //         doctor: 'dr Jan Kowal (Ty)',
    //         note: newNote
    //     };

    //     setDynamicHistory([entry, ...dynamicHistory]); // Dodaj na początek listy
    //     setNewNote(''); // Wyczyść pole
    //     setSaveSuccess(true);
    //     setTimeout(() => setSaveSuccess(false), 3000); // Ukryj info po 3s
    // };
    const handleSaveNote = async () => {

    if (!newNote.trim()) return;

    try {

        const response = await fetch(
            'http://localhost:5004/api/recommendation',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    appointment_id: selectedVisit.id,
                    doctor_id: doctorId,
                    patient_id: selectedVisit.patient_id,
                    recommendation: newNote
                })
            }
        );

        if (!response.ok) {
            throw new Error('Błąd zapisu');
        }

        const newEntry = {
            date: new Date().toLocaleDateString(),
            doctor: 'dr Jan Kowal',
            note: newNote
        };


        setDynamicHistory(prev => [newEntry, ...prev]);

        setNewNote('');
        setSaveSuccess(true);
        window.location.reload();

        setTimeout(() => setSaveSuccess(false), 3000);

    } catch (err) {

        console.error(err);
        alert('Nie udało się zapisać');

    }
};
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* SIDEBAR LEKARZA */}
            <aside className="w-64 bg-[#711616] text-white flex flex-col">
                <div className="p-8 border-b border-white/10 text-left">
                    <div className="text-xl font-bold tracking-tighter uppercase">Klinika <span className="font-serif italic">ABC</span></div>
                    <div className="text-[9px] opacity-70 tracking-[0.3em] font-bold mt-1 uppercase">Panel Lekarza</div>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => setActiveTab('today')}
                        className={`w-full flex items-center gap-3 p-3 text-[10px] font-bold uppercase tracking-widest rounded-sm transition-all ${activeTab === 'today' ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/5'}`}
                    >
                        <Calendar size={16} /> Dzisiejsze Wizyty
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`w-full flex items-center gap-3 p-3 text-[10px] font-bold uppercase tracking-widest rounded-sm transition-all ${activeTab === 'history' ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/5'}`}
                    >
                        <ClipboardList size={16} /> Historia Pacjentów
                    </button>
                </nav>

                <div className="p-4 bg-black/20 m-4 rounded-sm text-left">
                    <p className="text-[9px] font-bold uppercase text-white/50 mb-1">Zalogowany:</p>
                    <p className="text-xs font-bold">{doctorName}</p>
                </div>

                <button onClick={() => {
                    localStorage.removeItem("user");
                    navigate("/login");
                }} 
                    className="p-8 flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-white/60 hover:text-white border-t border-white/10 transition-colors bg-transparent cursor-pointer">
                    <LogOut size={16} /> Wyloguj
                </button>
            </aside>

            {/* GŁÓWNA TREŚĆ */}
            <main className="flex-1 p-8 overflow-y-auto">
                {activeTab === 'today' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* KOLUMNA LEWA: LISTA WIZYT */}
                        <div className="lg:col-span-1 space-y-6 text-left">
                            <h2 className="text-xl font-light text-gray-800 uppercase tracking-tighter flex items-center gap-2">
                                <Calendar className="text-[#711616]" size={20} /> Harmonogram Dnia
                            </h2>
                            <div className="space-y-3">
                                {pendingVisits.map(visit => (
                                    <div
                                        key={visit.id}
                                        onClick={() => { setSelectedVisit(visit); setSaveSuccess(false); }}
                                        className={`p-4 bg-white border-l-4 rounded-sm shadow-sm cursor-pointer transition-all hover:shadow-md ${selectedVisit?.id === visit.id ? 'border-[#711616] scale-[1.02]' : 'border-gray-200 opacity-80'}`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-lg font-mono font-bold text-[#711616]">{visit.time}</span>
                                            <span className={`text-[9px] px-2 py-1 rounded-full font-bold uppercase ${visit.status === 'W trakcie' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                                {visit.status}
                                            </span>
                                        </div>
                                        <p className="font-bold text-sm text-gray-800 uppercase tracking-tight">{visit.patient}</p>
                                        <p className="text-xs text-gray-500 italic mt-1">{visit.reason}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* KOLUMNA PRAWA: KARTA WIZYTY */}
                        <div className="lg:col-span-2 space-y-6 text-left">
                            {selectedVisit ? (
                                <div className="bg-white shadow-xl rounded-sm p-8 border-t-8 border-[#711616]">
                                    <div className="flex justify-between items-start mb-8">
                                        <div>
                                            <h3 className="text-3xl font-light text-gray-800 uppercase tracking-tighter">{selectedVisit.patient}</h3>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Karta Wizyty #{selectedVisit.id}</p>
                                        </div>
                                        <div className="p-3 bg-gray-50 rounded-full text-[#711616]"><User size={24} /></div>
                                    </div>

                                    {/* HISTORIA (KONSULTACJA) */}
                                    <div className="mb-10">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4 flex items-center gap-2">
                                            <History size={14} /> Historia i Konsultacje
                                        </h4>
                                        <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                                            {dynamicHistory.map((h, i) => (
                                                <div key={i} className="p-4 bg-gray-50 rounded-sm border border-gray-100 italic text-sm text-gray-600">
                                                    <div className="flex justify-between mb-2">
                                                        <span className="font-bold text-[10px] uppercase text-[#711616]">{h.doctor}</span>
                                                        <span className="text-[10px] font-mono">{h.date}</span>
                                                    </div>
                                                    "{h.note}"
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* NOWE ZALECENIA */}
                                    <div className="pt-8 border-t border-gray-100 relative">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4 flex items-center gap-2">
                                            <MessageSquarePlus size={14} /> Nowe Zalecenia
                                        </h4>
                                        <textarea
                                            value={newNote}
                                            onChange={(e) => setNewNote(e.target.value)}
                                            placeholder="Wpisz zalecenia dla pacjenta..."
                                            className="w-full h-40 p-4 bg-gray-50 border border-gray-200 rounded-sm text-sm focus:outline-none focus:border-[#711616] transition-colors resize-none"
                                        ></textarea>

                                        <button
                                            onClick={handleSaveNote}
                                            className="mt-4 bg-[#711616] text-white px-8 py-4 text-[11px] font-bold uppercase tracking-[0.3em] hover:bg-[#5a1212] transition-all shadow-lg flex items-center gap-2"
                                        >
                                            Zatwierdź i Zapisz w Historii
                                        </button>

                                        {saveSuccess && (
                                            <div className="absolute bottom-4 right-0 flex items-center gap-2 text-green-600 font-bold text-[10px] uppercase tracking-widest animate-bounce">
                                                <CheckCircle size={16} /> Zapisano pomyślnie!
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-gray-300 py-20 border-2 border-dashed border-gray-200 rounded-sm uppercase tracking-widest text-[10px] font-bold">
                                    <Search size={48} className="mb-4 opacity-20" />
                                    Wybierz pacjenta, aby rozpocząć
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // WIDOK: HISTORIA PACJENTÓW
                    <div className="text-left">
                        <h2 className="text-3xl font-light text-gray-800 uppercase tracking-tighter mb-8">Centralna Baza Historii</h2>
                        <div className="bg-white p-8 shadow-sm rounded-sm italic text-gray-500">
                            Tutaj lekarz może przeglądać pełną bazę pacjentów i ich historyczne zalecenia wystawione przez cały zespół Kliniki ABC.
                            {/* <div className="mt-8 space-y-4">
                                {dynamicHistory.map((h, i) => (
                                    <div key={i} className="border-b pb-4">
                                        <p className="text-[#711616] font-bold uppercase text-[10px]">{h.date} — {h.doctor}</p>
                                        <p className="text-sm mt-1">"{h.note}"</p>
                                    </div>
                                ))}
                            </div> */}
                            <div className="mt-8 space-y-4">

    {doneVisits.length === 0 && (
        <div className="text-gray-400">
            Brak zrealizowanych wizyt
        </div>
    )}

    {doneVisits.map(visit => (
    <div
        key={visit.id}
        className="border-l-4 border-green-500 bg-gray-50 p-4"
    >
        <p className="font-bold">
            {visit.patient}
        </p>

        <p className="text-gray-500 text-sm mb-3">
            {visit.time}
        </p>

        <div className="space-y-2">

            {visit.recommendations?.length > 0 ? (

                visit.recommendations.map(rec => (
                    <div
                        key={rec.id}
                        className="bg-white p-3 border rounded"
                    >
                        <p className="text-xs uppercase text-[#711616] font-bold mb-1">
                            Zalecenie
                        </p>

                        <p className="text-sm">
                            {rec.recommendation}
                        </p>
                    </div>
                ))

            ) : (

                <p className="text-gray-400 text-sm">
                    Brak zaleceń
                </p>

            )}

        </div>
    </div>
))}
</div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default DoctorPanel;