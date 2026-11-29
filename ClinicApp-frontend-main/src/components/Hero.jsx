import React from 'react';

const Hero = () => {
    return (
        <header className="h-[70vh] bg-neutral-900 flex items-center justify-center text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{backgroundImage: 'url("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1920&q=80")'}} />
            <div className="relative z-10 text-center px-4 max-w-5xl">
                <h1 className="text-5xl md:text-7xl font-light tracking-tighter mb-12 uppercase">Klinika <span className="font-serif italic text-red-500 text-6xl">ABC</span></h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto border-t border-white/20 pt-10 uppercase tracking-widest">
                    <div><div className="text-4xl font-extralight">15+</div><div className="text-[10px] opacity-60">Lat doświadczenia</div></div>
                    <div><div className="text-4xl font-extralight">50+</div><div className="text-[10px] opacity-60">Specjalistów</div></div>
                    <div><div className="text-4xl font-extralight">100%</div><div className="text-[10px] opacity-60">Zaangażowania</div></div>
                </div>
            </div>
        </header>
    );
};
export default Hero;