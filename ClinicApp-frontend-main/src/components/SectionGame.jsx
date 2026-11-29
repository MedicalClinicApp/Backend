import React from 'react';
import HospitalHeroGame from '../game/HospitalHeroGame';

const SectionGame = () => (
    <section id="gra" className="py-24 bg-neutral-900 text-white text-center">
        <h2 className="text-4xl font-light uppercase tracking-[0.3em] mb-12">Strefa Relaksu</h2>
        <HospitalHeroGame />
    </section>
);
export default SectionGame;