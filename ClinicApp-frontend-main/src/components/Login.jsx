import React, { useState } from 'react';
import { User, Lock, ArrowLeft } from 'lucide-react';
import { useNavigate } from "react-router-dom"; // Hook do nawigacji

const Login = () => {
    const navigate = useNavigate(); // Inicjalizacja nawigacji
    const [role, setRole] = useState('admin');
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    // const handleSubmit = (e) => {
    //     e.preventDefault(); // Blokujemy przeładowanie strony

    //     const l = login.trim();
    //     const p = password.trim();

    //     console.log("Próba logowania:", { role, l, p });

    //     // LOGIKA PRZEKIEROWAŃ ZAMIAST onLoginSuccess
    //     if (role === 'admin' && l === 'admin' && p === '123') {
    //         navigate('/admin'); // Przenosi pod adres /admin
    //     }
    //     else if (role === 'doctor' && l === 'jkowal' && p === 'kowal123') {
    //         navigate('/doctor'); // Przenosi pod adres /doctor
    //     }
    //     else if (role === 'patient' && l === 'pacjent' && p === '123') {
    //         navigate('/patient'); // Przenosi pod adres /patient
    //     }
    //     else {
    //         setError('Błędny login lub hasło dla wybranej roli.');
    //     }
    // };
    const handleSubmit = async (e) => {

    e.preventDefault();

    setError('');

    try {

        const response = await fetch('http://localhost:5002/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                login,
                password,
                role
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        localStorage.setItem('user', JSON.stringify(data));

        if (data.role === 'admin') {
            navigate('/admin');
        }

        else if (data.role === 'doctor') {
            navigate('/doctor');
        }

        else if (data.role === 'patient') {
            navigate('/patient');
        }

    } catch (err) {

        setError(err.message);
    }
};

    return (
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center px-4">
            {/* Przycisk Powrót - teraz używa navigate do strony głównej */}
            <button
                onClick={() => navigate('/')}
                className="absolute top-8 left-8 text-white/50 hover:text-white flex items-center gap-2 border-none bg-transparent cursor-pointer uppercase text-[10px] font-bold tracking-widest"
            >
                <ArrowLeft size={16} /> Powrót do strony głównej
            </button>

            <div className="max-w-md w-full bg-white p-10 rounded-sm shadow-2xl text-left">
                <h2 className="text-2xl font-light text-center mb-8 uppercase tracking-tighter text-black">
                    Logowanie <span className="text-[#711616] italic font-serif">ABC</span>
                </h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-left">Zaloguj jako:</p>
                        {['admin', 'doctor', 'patient'].map((r) => (
                            <label key={r} className="flex items-center p-3 border border-gray-100 rounded-sm cursor-pointer hover:bg-gray-50 uppercase text-[10px] tracking-widest font-bold text-black">
                                <input
                                    type="radio"
                                    name="role"
                                    checked={role === r}
                                    onChange={() => setRole(r)}
                                    className="accent-[#711616]"
                                />
                                <span className="ml-3">
                                    {r === 'admin' ? 'Administracja' : r === 'doctor' ? 'Lekarz' : 'Pacjent'}
                                </span>
                            </label>
                        ))}
                    </div>

                    <div className="relative">
                        <User className="absolute left-3 top-3 text-gray-300" size={18} />
                        <input
                            type="text"
                            placeholder="LOGIN"
                            value={login}
                            onChange={(e) => setLogin(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-sm text-xs tracking-widest uppercase outline-none focus:border-[#711616] text-black"
                        />
                    </div>

                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-gray-300" size={18} />
                        <input
                            type="password"
                            placeholder="HASŁO"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-sm text-xs tracking-widest uppercase outline-none focus:border-[#711616] text-black"
                        />
                    </div>

                    {error && <p className="text-red-600 text-[10px] font-bold uppercase text-center">{error}</p>}

                    <button
                        type="submit"
                        className="w-full bg-[#711616] text-white py-4 text-[11px] font-bold uppercase tracking-[0.3em] hover:bg-[#5a1212] transition-colors cursor-pointer border-none shadow-md"
                    >
                        Zaloguj się
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;