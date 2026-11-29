import React from 'react';

const Footer = () => {
    return (
        <footer className="py-12 bg-black text-white/40 text-center text-[10px] tracking-[0.5em] uppercase border-t border-white/5">
            <div className="mb-4">
                Klinika ABC — Nowoczesne podejście do pacjenta
            </div>
            <div>
                © {new Date().getFullYear()} Wszelkie prawa zastrzeżone
            </div>
        </footer>
    );
};

export default Footer;