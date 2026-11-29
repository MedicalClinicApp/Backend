import React, { useState, useEffect } from 'react';
import { Users, UserPlus, LogOut, Trash2, Edit2, ShieldCheck, Stethoscope } from 'lucide-react';
import { useNavigate } from "react-router-dom";

const AdminPanel = ({ onLogout }) => {
    const [activeTab, setActiveTab] = useState('users'); // 'users', 'doctors'
    // const [users, setUsers] = useState([
    //     { id: 1, name: 'Jan Kowalski', role: 'Pacjent', email: 'jan@wp.pl' },
    //     { id: 2, name: 'Anna Nowak', role: 'Pacjent', email: 'anna@gmail.com' }
    // ]);
    // const [doctors, setDoctors] = useState([
    //     { id: 1, name: 'dr Adam Ginek', spec: 'Kardiolog' },
    //     { id: 2, name: 'dr Beata Myca', spec: 'Ortopeda' }
    // ]);
    const [users, setUsers] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [editItem, setEditItem] = useState(null);
    const [addModal, setAddModal] = useState(false);
    const [form, setForm] = useState({});

    const fetchPatients = async () => {
        try {
            const res = await fetch('http://localhost:5002/get_patients');
            const data = await res.json();

            setUsers(data.map(p => ({
                id: p.id,
                name: p.name,
                surname: p.surname,
                role: 'Pacjent',
                email: p.contact || '-'
            })));
        } catch (err) {
            console.error(err);
            }
    };

    const fetchDoctors = async () => {
        try {
            const res = await fetch('http://localhost:5002/get_doctors');
            const data = await res.json();

            setDoctors(data.map(d => ({
                id: d.id,
                name: d.name,
                surname: d.surname,
                spec: d.specialty
            })));
        } catch (err) {
            console.error(err);
            }
    };

    useEffect(() => {
        fetchPatients();
        fetchDoctors();
    }, []);

    //const deleteUser = (id) => setUsers(users.filter(u => u.id !== id));
    //const deleteDoctor = (id) => setDoctors(doctors.filter(d => d.id !== id));
    const deleteUser = async (id) => {
        try {
            await fetch(`http://localhost:5002/api/patients/${id}`, {
                method: 'DELETE'
            });

            fetchPatients(); // odśwież listę
        } catch (err) {
            console.error(err);
        }
    };
    const deleteDoctor = async (id) => {
        try {
            await fetch(`http://localhost:5002/api/doctors/${id}`, {
                method: 'DELETE'
            });

            fetchDoctors();
        } catch (err) {
            console.error(err);
        }
    };

    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* SIDEBAR */}
            <aside className="w-64 bg-neutral-900 text-white flex flex-col">
                <div className="p-8 border-b border-white/10">
                    <div className="text-xl font-bold tracking-tighter uppercase">Klinika <span className="text-red-500 italic font-serif">ABC</span></div>
                    <div className="text-[9px] text-gray-500 tracking-[0.3em] font-bold mt-1 uppercase">Panel Admina</div>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`w-full flex items-center gap-3 p-3 text-[10px] font-bold uppercase tracking-widest rounded-sm transition-colors ${activeTab === 'users' ? 'bg-[#711616] text-white' : 'text-gray-400 hover:bg-white/5'}`}
                    >
                        <Users size={16} /> Zarządzanie Użytkownikami
                    </button>
                    <button
                        onClick={() => setActiveTab('doctors')}
                        className={`w-full flex items-center gap-3 p-3 text-[10px] font-bold uppercase tracking-widest rounded-sm transition-colors ${activeTab === 'doctors' ? 'bg-[#711616] text-white' : 'text-gray-400 hover:bg-white/5'}`}
                    >
                        <Stethoscope size={16} /> Baza Lekarzy
                    </button>
                </nav>

                <button
                    onClick={() => {
                        localStorage.removeItem("user");
                        navigate("/login");
                    }}
                    className="p-8 flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-red-400 hover:text-red-300 border-t border-white/10 transition-colors bg-transparent cursor-pointer"
                >
                    <LogOut size={16} /> Wyloguj
                </button>
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex-1 p-12 overflow-y-auto">
                <header className="flex justify-between items-center mb-12">
                    <h1 className="text-3xl font-light text-gray-800 uppercase tracking-tighter">
                        {activeTab === 'users' ? 'Zarządzanie Osobami' : 'Profile Lekarskie'}
                    </h1>
                    <button onClick={() => setAddModal(true)} className="flex items-center gap-2 bg-neutral-900 text-white px-6 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-colors rounded-sm shadow-lg">
                        <UserPlus size={16} /> Dodaj {activeTab === 'users' ? 'Pacjenta' : 'Lekarza'}
                    </button>
                </header>

                {/* TABELA - WIDOK CENTRALNY */}
                <div className="bg-white shadow-xl rounded-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100 text-[10px] uppercase tracking-widest text-gray-400">
                        <tr>
                            <th className="px-8 py-5">Imię i Nazwisko</th>
                            <th className="px-8 py-5">{activeTab === 'users' ? 'Rola / Email' : 'Specjalizacja'}</th>
                            <th className="px-8 py-5 text-right">Akcje</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {activeTab === 'users' ? (
                            users.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-8 py-6 font-bold text-sm text-gray-700">{user.name} {user.surname}</td>
                                    <td className="px-8 py-6 text-xs text-gray-500 italic">{user.email}</td>
                                    <td className="px-8 py-6 text-right space-x-4">
                                        <button className="text-blue-500 hover:text-blue-700" 
                                            onClick={() =>
                                                setEditItem({
                                                    type: 'patient',
                                                    data: user
                                                })
                                            }><Edit2 size={16} /></button>
                                        <button onClick={() => deleteUser(user.id)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            doctors.map(doc => (
                                <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-8 py-6 font-bold text-sm text-gray-700">{doc.name} {doc.surname}</td>
                                    <td className="px-8 py-6"><span className="bg-red-50 text-[#711616] px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full">{doc.spec}</span></td>
                                    <td className="px-8 py-6 text-right space-x-4">
                                        <button className="text-blue-500 hover:text-blue-700"
                                            onClick={() =>
                                                setEditItem({
                                                    type: 'doctor',
                                                    data: doc
                                                })
                                            }
                                        ><Edit2 size={16} /></button>
                                        <button onClick={() => deleteDoctor(doc.id)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>

                {/* STATYSTYKI PODSUMOWUJĄCE */}
                <div className="grid grid-cols-3 gap-8 mt-12">
                    <div className="bg-white p-6 shadow-md border-l-4 border-[#711616]">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Zarejestrowanych osób</p>
                        <p className="text-3xl font-light">{users.length + doctors.length}</p>
                    </div>
                    <div className="bg-white p-6 shadow-md border-l-4 border-blue-500">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Aktywnych lekarzy</p>
                        <p className="text-3xl font-light">{doctors.length}</p>
                    </div>
                    <div className="bg-white p-6 shadow-md border-l-4 border-green-500">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status systemu</p>
                        <div className="flex items-center gap-2 text-green-500 font-bold text-xs uppercase mt-2">
                            <ShieldCheck size={16} /> Online
                        </div>
                    </div>
                </div>
            </main>
            {editItem && (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white p-6 w-96 rounded-sm">

            <h2 className="text-lg font-bold mb-4">
                Edycja {editItem.type === 'patient' ? 'pacjenta' : 'lekarza'}
            </h2>

            {/* NAME */}
            <input
                className="border p-2 w-full mb-2"
                placeholder="Imię"
                value={editItem.data.name}
                onChange={(e) =>
                    setEditItem({
                        ...editItem,
                        data: { ...editItem.data, name: e.target.value }
                    })
                }
            />
            <input
                className="border p-2 w-full mb-2"
                placeholder="Nazwisko"
                value={editItem.data.surname}
                onChange={(e) =>
                    setEditItem({
                        ...editItem,
                        data: { ...editItem.data, surname: e.target.value }
                    })
                }
            />

            {/* EMAIL / SPECIALTY */}
            {editItem.type === 'patient' ? (
                <input
                    className="border p-2 w-full mb-2"
                    placeholder="Email"
                    value={editItem.data.email}
                    onChange={(e) =>
                        setEditItem({
                            ...editItem,
                            data: { ...editItem.data, email: e.target.value }
                        })
                    }
                />
            ) : (
                <input
                    className="border p-2 w-full mb-2"
                    placeholder="Specjalizacja"
                    value={editItem.data.spec}
                    onChange={(e) =>
                        setEditItem({
                            ...editItem,
                            data: { ...editItem.data, spec: e.target.value }
                        })
                    }
                />
            )}

            {/* BUTTONS */}
            <div className="flex gap-2 mt-4">

                <button
                    className="bg-green-600 text-white px-4 py-2"
                    onClick={async () => {

                        if (editItem.type === 'patient') {
                            await fetch(
                                `http://localhost:5002/api/patients/${editItem.data.id}`,
                                {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                    name: editItem.data.name,
                                    surname: editItem.data.surname,
                                    age: editItem.data.age,
                                    contact: editItem.data.email
                                    })
                                }
                            );
                            fetchPatients();
                        }

                        if (editItem.type === 'doctor') {
                            await fetch(
                                `http://localhost:5002/api/doctors/${editItem.data.id}`,
                                {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        name: editItem.data.name.replace('dr ', ''),
                                        surname: editItem.data.surname,
                                        specialty: editItem.data.spec
                                    })
                                }
                            );
                            fetchDoctors();
                        }

                        setEditItem(null);
                    }}
                >
                    Zapisz
                </button>

                <button
                    className="bg-gray-400 px-4 py-2"
                    onClick={() => setEditItem(null)}
                >
                    Anuluj
                </button>

            </div>
        </div>
    </div>
)}
{addModal && (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white p-6 w-96 rounded-sm">

            <h2 className="text-lg text-black font-bold mb-4">
                Dodaj {activeTab === 'users' ? 'Pacjenta' : 'Lekarza'}
            </h2>

            {/* NAME */}
            <input
                className="border bg-neutral-800 text-white p-2 w-full mb-2"
                placeholder="Imię"
                onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                }
            />

            <input
                className="border bg-neutral-800 text-white p-2 w-full mb-2"
                placeholder="Nazwisko"
                onChange={(e) =>
                    setForm({ ...form, surname: e.target.value })
                }
            />

            {/* PATIENT ONLY */}
            {activeTab === 'users' ? (
                <>
                    <input
                        className="border bg-neutral-800 text-white p-2 w-full mb-2"
                        placeholder="Wiek"
                        onChange={(e) =>
                            setForm({ ...form, age: e.target.value })
                        }
                    />

                    <input
                        className="border bg-neutral-800 text-white p-2 w-full mb-2"
                        placeholder="Kontakt (email)"
                        onChange={(e) =>
                            setForm({ ...form, contact: e.target.value })
                        }
                    />
                </>
            ) : (
                <input
                    className="border bg-neutral-800 text-white p-2 w-full mb-2"
                    placeholder="Specjalizacja"
                    onChange={(e) =>
                        setForm({ ...form, specialty: e.target.value })
                    }
                />
            )}

            <div className="flex gap-2 mt-4">

                <button
                    className="bg-green-600 text-white px-4 py-2"
                    onClick={async () => {

                        if (activeTab === 'users') {
                            await fetch('http://localhost:5002/api/patients', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(form)
                            });

                            fetchPatients();
                        }

                        if (activeTab === 'doctors') {
                            await fetch('http://localhost:5002/api/doctors', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(form)
                            });

                            fetchDoctors();
                        }

                        setForm({});
                        setAddModal(false);
                    }}
                >
                    Zapisz
                </button>

                <button
                    className="bg-gray-400 px-4 py-2"
                    onClick={() => setAddModal(false)}
                >
                    Anuluj
                </button>

            </div>
        </div>
    </div>
)}
        </div>
        
    );
};

export default AdminPanel;