import React from 'react';

const SectionServices = () => {
    const services = [
        { name: "Konsultacja ogólna", desc: "Lorem ipsum dolor sit amet", price: "200 PLN" },
        { name: "Badania diagnostyczne", desc: "Consectetur adipiscing elit", price: "od 150 PLN" },
        { name: "Zabieg specjalistyczny", desc: "Sed do eiusmod tempor", price: "1200 PLN" },
        { name: "Rehabilitacja", desc: "Ut enim ad minim veniam", price: "180 PLN" },
    ];

    return (
        <section id="uslugi" className="py-24 bg-gray-50">
            <div className="max-w-5xl mx-auto px-8">
                <h2 className="text-3xl text-[#711616] mb-12 uppercase tracking-widest text-center font-bold">Nasze Usługi</h2>
                <div className="bg-white shadow-2xl overflow-hidden rounded-sm">
                    <table className="w-full text-left">
                        <thead>
                        <tr className="bg-neutral-900 text-white text-[10px] uppercase tracking-[0.2em]">
                            <th className="px-8 py-5">Usługa</th>
                            <th className="px-8 py-5">Opis</th>
                            <th className="px-8 py-5 text-right">Cena</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                        {services.map((s, i) => (
                            <tr key={i} className="hover:bg-red-50 transition-colors group">
                                <td className="px-8 py-6 font-bold text-sm">{s.name}</td>
                                <td className="px-8 py-6 text-gray-500 italic text-sm">{s.desc}</td>
                                <td className="px-8 py-6 text-right font-mono text-[#711616] font-bold">{s.price}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
};

export default SectionServices;