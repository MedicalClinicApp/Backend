import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';

const SectionContact = () => {
    return (
        <section id="kontakt" className="py-24 bg-white">
            <div className="max-w-5xl mx-auto px-8">
                <h2 className="text-3xl text-[#711616] mb-16 uppercase tracking-widest text-center font-bold">Kontakt</h2>
                <div className="grid md:grid-cols-3 gap-12">
                    <div className="text-center group">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#711616] group-hover:text-white transition-all">
                            <MapPin size={24} />
                        </div>
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-2">Lokalizacja</h3>
                        <p className="text-gray-500 text-sm italic">ul. Medyczna 123<br/>00-001 Warszawa</p>
                    </div>
                    <div className="text-center group">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#711616] group-hover:text-white transition-all">
                            <Phone size={24} />
                        </div>
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-2">Infolinia</h3>
                        <p className="text-gray-500 text-sm italic">+48 22 123 44 55<br/>Pn-Pt: 8:00 - 20:00</p>
                    </div>
                    <div className="text-center group">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#711616] group-hover:text-white transition-all">
                            <Mail size={24} />
                        </div>
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-2">Napisz do nas</h3>
                        <p className="text-gray-500 text-sm italic">biuro@klinikaabc.pl<br/>kontakt@klinikaabc.pl</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SectionContact;