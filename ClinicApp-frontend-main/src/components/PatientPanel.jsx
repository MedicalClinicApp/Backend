import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";

import {
    Calendar,
    LogOut,
    PlusCircle,
    CheckCircle,
    FileText,
    XCircle
} from 'lucide-react';

const PatientPanel = ({ onLogout }) => {

    const user = JSON.parse(localStorage.getItem("user"));
    const patientId = user?.id;

    const [activeTab, setActiveTab] = useState('dashboard');

    const [upcomingVisits, setUpcomingVisits] = useState([]);
    const [completedVisits, setCompletedVisits] = useState([]);

    const [doctors, setDoctors] = useState([]);

    const [bookingData, setBookingData] = useState({
        doctorId: '',
        date: '',
        time: ''
    });

    const [showSuccess, setShowSuccess] = useState(false);

    // =====================================================
    // FETCH LEKARZY
    // =====================================================

    const fetchDoctors = async () => {

        try {

            const res = await fetch(
                "http://localhost:5002/get_doctors"
            );

            const data = await res.json();

            setDoctors(data);

        } catch (err) {

            console.error(err);

        }
    };

    // =====================================================
    // FETCH WIZYT
    // =====================================================

    const fetchVisits = async () => {

        try {

            const res = await fetch(
                "http://localhost:5003/get_appointments"
            );

            const data = await res.json();

            const patientVisits = data.filter(
                v => Number(v.patient_id) === Number(patientId)
            );

            const completed = [];
            const upcoming = [];

            // for (const visit of patientVisits) {

            //     try {

            //         const recRes = await fetch(
            //             `http://localhost:5004/get_recommendations_by_appointment_id/${visit.id}`
            //         );

            //         if (recRes.ok) {

            //             const recommendations = await recRes.json();

            //             completed.push({
            //                 ...visit,
            //                 recommendations
            //             });

            //         } else {

            //             upcoming.push(visit);

            //         }

            //     } catch {

            //         upcoming.push(visit);

            //     }
            // }
            for (const visit of patientVisits) {

    if (visit.status === "done") {
        
        try {

            const recRes = await fetch(
                `http://localhost:5004/get_recommendations_by_appointment_id/${visit.id}`
            );

            let recommendations = [];

            if (recRes.ok) {
                recommendations = await recRes.json();
            }

            completed.push({
                ...visit,
                recommendations
            });

        } catch (err) {

            completed.push({
                ...visit,
                recommendations: []
            });

        }

    } else {

        upcoming.push(visit);

    }
}

            setUpcomingVisits(upcoming);
            setCompletedVisits(completed);

        } catch (err) {

            console.error(err);

        }
    };

    // =====================================================
    // INIT
    // =====================================================

    useEffect(() => {

        fetchDoctors();
        fetchVisits();

    }, []);

    // =====================================================
    // BOOK VISIT
    // =====================================================

    const handleBookVisit = async (e) => {

        e.preventDefault();

        const selectedDoc = doctors.find(
            d => String(d.id) === String(bookingData.doctorId)
        );

        if (!selectedDoc) {
            alert("Wybierz lekarza");
            return;
        }

        try {

            const res = await fetch(
                "http://localhost:5003/api/appointments",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        patient_id: patientId,
                        doctor_id: selectedDoc.id,
                        doctor_name: selectedDoc.name,
                        doctor_surname: selectedDoc.surname,
                        doctor_specialty:
                            selectedDoc.specialty || "",

                        date: bookingData.date,
                        time: bookingData.time
                    })
                }
            );

            if (res.ok) {

                setShowSuccess(true);

                setBookingData({
                    doctorId: '',
                    date: '',
                    time: ''
                });

                fetchVisits();

                setTimeout(() => {
                    setShowSuccess(false);
                }, 3000);

            } else {

                alert("Błąd rezerwacji");

            }

        } catch (err) {

            console.error(err);
            alert("Błąd serwera");

        }
    };

    // =====================================================
    // CANCEL VISIT
    // =====================================================

    const handleCancelVisit = async (id) => {

        try {

            await fetch(
                `http://localhost:5003/api/appointments/${id}`,
                {
                    method: 'DELETE'
                }
            );

            fetchVisits();

        } catch (err) {

            console.error(err);

        }
    };
    const navigate = useNavigate();
    // =====================================================
    // UI
    // =====================================================

    // return (
    //     <div className="min-h-screen bg-[#f5f5f5] flex">

    //         {/* SIDEBAR */}

    //         <aside className="w-64 bg-neutral-900 text-white flex flex-col">

    //             <div className="p-10 border-b border-white/10">

    //                 <div className="text-2xl font-black tracking-tight uppercase">
    //                     Klinika
    //                     <span className="text-[#b91c1c] italic ml-2">
    //                         ABC
    //                     </span>
    //                 </div>

    //                 <div className="text-[10px] uppercase tracking-[0.4em] text-gray-500 mt-2">
    //                     Panel Pacjenta
    //                 </div>

    //             </div>

    //             <nav className="flex-1 p-6 space-y-3">

    //                 <button
    //                     onClick={() => setActiveTab('dashboard')}
    //                     className={`w-full flex items-center gap-3 p-5 uppercase text-[11px] tracking-[0.2em] font-bold transition-all ${
    //                         activeTab === 'dashboard'
    //                             ? 'bg-[#711616] text-white'
    //                             : 'text-gray-400 hover:bg-white/5'
    //                     }`}
    //                 >
    //                     <Calendar size={16} />
    //                     Moje Wizyty
    //                 </button>

    //                 <button
    //                     onClick={() => setActiveTab('book')}
    //                     className={`w-full flex items-center gap-3 p-5 uppercase text-[11px] tracking-[0.2em] font-bold transition-all ${
    //                         activeTab === 'book'
    //                             ? 'bg-[#711616] text-white'
    //                             : 'text-gray-400 hover:bg-white/5'
    //                     }`}
    //                 >
    //                     <PlusCircle size={16} />
    //                     Umów Wizytę
    //                 </button>

    //             </nav>

    //             <div className="p-6">

    //                 <div className="bg-white/5 p-6">

    //                     <p className="text-[10px] uppercase text-gray-500 mb-2">
    //                         Pacjent
    //                     </p>

    //                     <p className="font-bold text-lg">
    //                         {user?.name} {user?.surname}
    //                     </p>

    //                 </div>

    //             </div>

    //             <button
    //                 onClick={() => {
    //                     localStorage.removeItem("user");
    //                     navigate("/login");
    //                 }}
    //                 className="p-8 border-t border-white/10 flex items-center gap-3 uppercase text-[10px] tracking-[0.2em] text-gray-400 hover:text-white transition-all"
    //             >
    //                 <LogOut size={16} />
    //                 Wyloguj
    //             </button>

    //         </aside>

    //         {/* MAIN */}

    //         <main className="flex-1 p-12 pt-24 overflow-y-auto">

    //             {/* DASHBOARD */}

    //             {activeTab === 'dashboard' && (

    //                 <div>

    //                     <h1 className="text-3xl font-light text-gray-800 uppercase tracking-tighter mb-12">
    //                         Twoje Leczenie
    //                     </h1>

    //                     {/* UPCOMING */}

    //                     <div className="mb-20">

    //                         <h2 className="text-[10px] uppercase tracking-widest text-gray-400 font-black mb-8">
    //                             Nadchodzące Spotkania
    //                         </h2>

    //                         <div className="space-y-5">

    //                             {upcomingVisits.length === 0 && (
    //                                 <div className="bg-white p-10 text-gray-400">
    //                                     Brak nadchodzących wizyt
    //                                 </div>
    //                             )}

    //                             {upcomingVisits.map(v => (

    //                                 <div
    //                                     key={v.id}
    //                                     className="bg-white p-6 shadow-sm border-l-4 border-blue-500 flex justify-between items-center"
    //                                 >

    //                                     <div className="flex gap-8 items-center">

    //                                         <div className="bg-gray-100 p-3 text-center min-w-[80px]">

    //                                             <p className="text-xs text-gray-400 font-bold">
    //                                                 {v.date}
    //                                             </p>

    //                                             <p className="text-[10px] text-gray-400 font-bold">
    //                                                 {v.time}
    //                                             </p>

    //                                         </div>

    //                                         <div>

    //                                             <h3 className="text-2xl uppercase font-black text-gray-800">
    //                                                 dr {v.doctor_name} {v.doctor_surname}
    //                                             </h3>

    //                                             <p className="text-gray-500 mt-2 text-lg">
    //                                                 {v.doctor_specialty || 'Konsultacja'}
    //                                             </p>

    //                                         </div>

    //                                     </div>

    //                                     <button
    //                                         onClick={() => handleCancelVisit(v.id)}
    //                                         className="text-red-500 uppercase text-sm font-bold hover:text-red-700 transition-all flex items-center gap-2"
    //                                     >
    //                                         <XCircle size={18} />
    //                                         Odwołaj
    //                                     </button>

    //                                 </div>

    //                             ))}

    //                         </div>

    //                     </div>

    //                     {/* HISTORY */}

    //                     <div>

    //                         <h2 className="text-[10px] uppercase tracking-widest text-gray-400 font-black mb-8">
    //                             Historia i Zalecenia
    //                         </h2>

    //                         <div className="space-y-8">

    //                             {completedVisits.length === 0 && (
    //                                 <div className="bg-white p-10 text-gray-400">
    //                                     Brak historii leczenia
    //                                 </div>
    //                             )}

    //                             {completedVisits.map(v => (

    //                                 <div
    //                                     key={v.id}
    //                                     className="bg-white p-8 shadow-sm"
    //                                 >

    //                                     <div className="flex justify-between items-start mb-8">

    //                                         <div className="flex items-center gap-5">

    //                                             <div className="text-[#711616]">
    //                                                 <FileText size={28} />
    //                                             </div>

    //                                             <div>

    //                                                 <h3 className="text-2xl uppercase font-black text-gray-800">
    //                                                     dr {v.doctor_name} {v.doctor_surname}
    //                                                 </h3>

    //                                                 <p className="text-gray-500 mt-1">
    //                                                     {v.date}
    //                                                 </p>

    //                                             </div>

    //                                         </div>

    //                                         <div className="bg-green-100 text-green-700 px-5 py-3 rounded-full uppercase text-xs font-black tracking-wider">
    //                                             Zrealizowano
    //                                         </div>

    //                                     </div>

    //                                     <div className="space-y-4">

    //                                         {v.recommendations.map(rec => (

    //                                             <div
    //                                                 key={rec.id}
    //                                                 className="bg-gray-50 border-l-4 border-[#711616] p-6"
    //                                             >

    //                                                 <p className="text-[#711616] uppercase text-xs font-black mb-3">
    //                                                     Zalecenia Lekarskie
    //                                                 </p>

    //                                                 <p className="italic text-gray-700 text-xl leading-relaxed">
    //                                                     "{rec.recommendation}"
    //                                                 </p>

    //                                             </div>

    //                                         ))}

    //                                     </div>

    //                                 </div>

    //                             ))}

    //                         </div>

    //                     </div>

    //                 </div>

    //             )}

    //             {/* BOOK */}

    //             {activeTab === 'book' && (

    //                 <div className="max-w-2xl">

    //                     <h1 className="text-5xl font-extralight uppercase tracking-tight mb-12">
    //                         Rezerwacja Wizyty
    //                     </h1>

    //                     {showSuccess ? (

    //                         <div className="bg-green-50 p-16 text-center border border-green-100">

    //                             <CheckCircle
    //                                 className="mx-auto text-green-500 mb-6"
    //                                 size={60}
    //                             />

    //                             <h2 className="text-3xl font-bold text-green-700 mb-3">
    //                                 Wizyta Zarezerwowana
    //                             </h2>

    //                             <p className="text-green-600">
    //                                 Termin został dodany do systemu.
    //                             </p>

    //                         </div>

    //                     ) : (

    //                         <form
    //                             onSubmit={handleBookVisit}
    //                             className="bg-white p-10 shadow-sm space-y-6"
    //                         >

    //                             <select
    //                                 required
    //                                 value={bookingData.doctorId}
    //                                 onChange={(e) =>
    //                                     setBookingData({
    //                                         ...bookingData,
    //                                         doctorId: e.target.value
    //                                     })
    //                                 }
    //                                 className="w-full p-5 border bg-neutral-800 text-white bg-gray-50 text-lg"
    //                             >

    //                                 <option value="">
    //                                     Wybierz lekarza
    //                                 </option>

    //                                 {doctors.map(d => (

    //                                     <option
    //                                         key={d.id}
    //                                         value={d.id}
    //                                     >
    //                                         dr {d.name} {d.surname} — {d.specialty}
    //                                     </option>

    //                                 ))}

    //                             </select>

    //                             <input
    //                                 type="date"
    //                                 required
    //                                 value={bookingData.date}
    //                                 onChange={(e) =>
    //                                     setBookingData({
    //                                         ...bookingData,
    //                                         date: e.target.value
    //                                     })
    //                                 }
    //                                 className="w-full p-5 border bg-neutral-800 text-white bg-gray-50 text-lg"
    //                             />

    //                             <input
    //                                 type="time"
    //                                 required
    //                                 value={bookingData.time}
    //                                 onChange={(e) =>
    //                                     setBookingData({
    //                                         ...bookingData,
    //                                         time: e.target.value
    //                                     })
    //                                 }
    //                                 className="w-full p-5 border bg-neutral-800 text-white bg-gray-50 text-lg"
    //                             />

    //                             <button
    //                                 type="submit"
    //                                 className="w-full bg-[#711616] hover:bg-[#5a1212] transition-all text-white p-6 uppercase tracking-widest text-sm font-black"
    //                             >
    //                                 Potwierdź Rezerwację
    //                             </button>

    //                         </form>

    //                     )}

    //                 </div>

    //             )}

    //         </main>

    //     </div>
    // );

    return (
  <div className="min-h-screen bg-[#f5f5f5] flex flex-col lg:flex-row">

    {/* MOBILE TOP BAR */}
    <header className="lg:hidden bg-neutral-900 text-white flex items-center justify-between p-4">
      <div className="font-black uppercase tracking-tight">
        Klinika <span className="text-[#b91c1c] italic">ABC</span>
      </div>

      <button
        onClick={() =>
          setActiveTab(activeTab === 'dashboard' ? 'book' : 'dashboard')
        }
        className="text-xs uppercase tracking-widest bg-white/10 px-3 py-2"
      >
        Menu
      </button>
    </header>

    {/* SIDEBAR (DESKTOP) */}
    <aside className="hidden lg:flex w-64 bg-neutral-900 text-white flex-col">

      <div className="p-10 border-b border-white/10">
        <div className="text-2xl font-black tracking-tight uppercase">
          Klinika
          <span className="text-[#b91c1c] italic ml-2">ABC</span>
        </div>

        <div className="text-[10px] uppercase tracking-[0.4em] text-gray-500 mt-2">
          Panel Pacjenta
        </div>
      </div>

      <nav className="flex-1 p-6 space-y-3">

        <button
          onClick={() => setActiveTab('dashboard')}
          className={`group w-full flex items-center gap-3 p-4 lg:p-5 uppercase text-[11px] tracking-[0.2em] font-bold ${
            activeTab === 'dashboard'
              ? 'bg-[#711616] text-white'
              : 'text-gray-400 hover:bg-white/5'
          }`}
        >
          <Calendar size={16} className="text-current"/>
          Moje Wizyty
        </button>

        <button
          onClick={() => setActiveTab('book')}
          className={`w-full flex items-center gap-3 p-4 lg:p-5 uppercase text-[11px] tracking-[0.2em] font-bold ${
            activeTab === 'book'
              ? 'bg-[#711616] text-white'
              : 'text-gray-400 hover:bg-white/5'
          }`}
        >
          <PlusCircle size={16} />
          Umów Wizytę
        </button>

      </nav>

      <div className="p-6">
        <div className="bg-white/5 p-4 lg:p-6">
          <p className="text-[10px] uppercase text-gray-500 mb-2">
            Pacjent
          </p>

          <p className="font-bold text-lg">
            {user?.name} {user?.surname}
          </p>
        </div>
      </div>

      <button
        onClick={() => {
          localStorage.removeItem("user");
          navigate("/login");
        }}
        className="p-6 lg:p-8 border-t border-white/10 flex items-center gap-3 uppercase text-[10px] tracking-[0.2em] text-gray-400 hover:text-white"
      >
        <LogOut size={16} />
        Wyloguj
      </button>
    </aside>

    {/* MAIN */}
    <main className="flex-1 p-4 sm:p-6 lg:p-10 pt-4 lg:pt-8 overflow-y-auto">

      {/* DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-light uppercase tracking-tighter mb-8 lg:mb-12">
            Twoje Leczenie
          </h1>

          {/* UPCOMING */}
          <div className="mb-12 lg:mb-20">

            <h2 className="text-[10px] uppercase tracking-widest text-gray-400 font-black mb-6 lg:mb-8">
              Nadchodzące Spotkania
            </h2>

            <div className="space-y-4 lg:space-y-5">

              {upcomingVisits.length === 0 && (
                <div className="bg-white p-6 lg:p-10 text-gray-400 text-sm">
                  Brak nadchodzących wizyt
                </div>
              )}

              {upcomingVisits.map(v => (
                <div
                  key={v.id}
                  className="bg-white p-4 lg:p-6 shadow-sm border-l-4 border-blue-500 flex flex-col sm:flex-row sm:justify-between gap-4 sm:items-center"
                >

                  <div className="flex gap-4 sm:gap-8 items-start sm:items-center">

                    <div className="bg-gray-100 p-2 lg:p-3 text-center min-w-[70px] lg:min-w-[80px]">
                      <p className="text-xs text-gray-400 font-bold">
                        {v.date}
                      </p>
                      <p className="text-[10px] text-gray-400 font-bold">
                        {v.time}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg lg:text-2xl uppercase font-black text-gray-800">
                        dr {v.doctor_name} {v.doctor_surname}
                      </h3>

                      <p className="text-gray-500 mt-1 lg:mt-2 text-sm lg:text-lg">
                        {v.doctor_specialty || 'Konsultacja'}
                      </p>
                    </div>

                  </div>

                  <button
                    onClick={() => handleCancelVisit(v.id)}
                    className="text-red-500 uppercase text-xs lg:text-sm font-bold flex items-center gap-2"
                  >
                    <XCircle size={16} />
                    Odwołaj
                  </button>

                </div>
              ))}

            </div>
          </div>

          {/* HISTORY */}
          <div>

            <h2 className="text-[10px] uppercase tracking-widest text-gray-400 font-black mb-6 lg:mb-8">
              Historia i Zalecenia
            </h2>

            <div className="space-y-6 lg:space-y-8">

              {completedVisits.length === 0 && (
                <div className="bg-white p-6 lg:p-10 text-gray-400 text-sm">
                  Brak historii leczenia
                </div>
              )}

              {completedVisits.map(v => (
                <div
                  key={v.id}
                  className="bg-white p-5 lg:p-8 shadow-sm"
                >

                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6 lg:mb-8">

                    <div className="flex items-start gap-4 lg:gap-5">

                      <div className="text-[#711616]">
                        <FileText size={24} className="lg:w-7 lg:h-7" />
                      </div>

                      <div>
                        <h3 className="text-lg lg:text-2xl uppercase font-black text-gray-800">
                          dr {v.doctor_name} {v.doctor_surname}
                        </h3>

                        <p className="text-gray-500 text-sm lg:text-base mt-1">
                          {v.date}
                        </p>
                      </div>

                    </div>

                    <div className="bg-green-100 text-green-700 px-3 py-2 lg:px-5 lg:py-3 rounded-full uppercase text-[10px] lg:text-xs font-black">
                      Zrealizowano
                    </div>

                  </div>

                  <div className="space-y-4">

                    {v.recommendations.map(rec => (
                      <div
                        key={rec.id}
                        className="bg-gray-50 border-l-4 border-[#711616] p-4 lg:p-6"
                      >
                        <p className="text-[#711616] uppercase text-[10px] lg:text-xs font-black mb-2 lg:mb-3">
                          Zalecenia Lekarskie
                        </p>

                        <p className="italic text-gray-700 text-base lg:text-xl leading-relaxed">
                          "{rec.recommendation}"
                        </p>
                      </div>
                    ))}

                  </div>

                </div>
              ))}

            </div>
          </div>
        </div>
      )}

      {/* BOOK */}
      {activeTab === 'book' && (
        <div className="max-w-2xl">

          <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extralight uppercase mb-8 lg:mb-12">
            Rezerwacja Wizyty
          </h1>

          {showSuccess ? (
            <div className="bg-green-50 p-10 lg:p-16 text-center border border-green-100">

              <CheckCircle className="mx-auto text-green-500 mb-6" size={50} />

              <h2 className="text-xl lg:text-3xl font-bold text-green-700 mb-3">
                Wizyta Zarezerwowana
              </h2>

              <p className="text-green-600 text-sm lg:text-base">
                Termin został dodany do systemu.
              </p>

            </div>
          ) : (
            <form
              onSubmit={handleBookVisit}
              className="bg-white p-5 sm:p-8 lg:p-10 shadow-sm space-y-5"
            >

              <select
                required
                value={bookingData.doctorId}
                onChange={(e) =>
                  setBookingData({
                    ...bookingData,
                    doctorId: e.target.value
                  })
                }
                className="w-full p-4 lg:p-5 border bg-gray-50 text-sm lg:text-lg"
              >
                <option value="">Wybierz lekarza</option>

                {doctors.map(d => (
                  <option key={d.id} value={d.id}>
                    dr {d.name} {d.surname} — {d.specialty}
                  </option>
                ))}
              </select>

              <input
                type="date"
                required
                value={bookingData.date}
                onChange={(e) =>
                  setBookingData({ ...bookingData, date: e.target.value })
                }
                className="w-full p-4 lg:p-5 border bg-gray-50 text-sm lg:text-lg"
              />

              <input
                type="time"
                required
                value={bookingData.time}
                onChange={(e) =>
                  setBookingData({ ...bookingData, time: e.target.value })
                }
                className="w-full p-4 lg:p-5 border bg-gray-50 text-sm lg:text-lg"
              />

              <button
                type="submit"
                className="w-full bg-[#711616] hover:bg-[#5a1212] text-white p-4 lg:p-6 uppercase tracking-widest text-xs lg:text-sm font-black"
              >
                Potwierdź Rezerwację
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