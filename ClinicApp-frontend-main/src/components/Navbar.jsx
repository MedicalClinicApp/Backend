// src/components/Navbar.jsx
import React from 'react';
import { User, Gamepad2 } from 'lucide-react';
import { Link } from "react-router-dom"; // Importujemy Link

const Navbar = () => {
    return (
        <nav className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-md text-white border-b border-white/10 uppercase font-bold text-[10px] tracking-[0.2em]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex justify-between items-center">

                {/* LOGO - Linkuje do strony głównej */}
                <div className="flex-shrink-0">
                    <Link to="/" className="no-underline text-white block text-left leading-tight">
                        KLINIKA<br/>
                        <span className="text-red-500 font-light tracking-[0.4em]">ABC</span>
                    </Link>
                </div>

                {/* LINKI SEKCYJNE - zostawiamy <a> dla scrollowania na stronie głównej */}
                <div className="hidden md:flex items-center space-x-4 lg:space-x-8">
                    <a href="/#o-nas" className="hover:text-red-400 no-underline text-white">O nas</a>
                    <a href="/#uslugi" className="hover:text-red-400 no-underline text-white">Usługi</a>
                    <a href="/#statystyki" className="hover:text-red-400 no-underline text-white">Statystyki</a>
                    <a href="/#gra" className="hover:text-red-400 flex items-center no-underline text-white">
                        <Gamepad2 size={14} className="mr-2"/> Gra
                    </a>
                </div>

                {/* ZALOGUJ - Teraz używamy Link do /login */}
                <div className="flex items-center">
                    <Link
                        to="/login"
                        className="flex items-center px-4 py-2 text-[10px] hover:text-red-400 transition-colors bg-transparent border border-white/20 md:border-none rounded-sm no-underline text-white"
                    >
                        <User size={16} className="mr-2" />
                        <span>Zaloguj</span>
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;