import React from 'react';
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import SectionAbout from './components/SectionAbout.jsx';
import SectionServices from './components/SectionServices.jsx';
import SectionStats from './components/SectionStats.jsx';
import SectionGame from './components/SectionGame.jsx';
import SectionContact from './components/SectionContact.jsx';
import Footer from './components/Footer.jsx';
import Login from './components/Login.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import DoctorPanel from './components/DoctorPanel.jsx';
import PatientPanel from './components/PatientPanel.jsx';

// Komponent strony głównej (wszystkie sekcje w jednym)
const HomePage = () => (
    <>
        <Hero />
        <main>
            <SectionAbout />
            <SectionServices />
            <SectionStats />
            <SectionGame />
            <SectionContact />
        </main>
        <Footer />
    </>
);

function App() {

    const location = useLocation();
    const navbarRoutes = ["/", "/login"];
    const showNavbar = navbarRoutes.includes(location.pathname);
    
    return (
        <div className="min-h-screen font-sans text-gray-800 bg-white scroll-smooth">
            <style>{`html { scroll-behavior: smooth; } section { scroll-margin-top: 80px; }`}</style>

            {/* <Navbar /> Navbar widoczny zawsze */}
            {showNavbar && <Navbar />}

            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="/doctor" element={<DoctorPanel />} />
                <Route path="/patient" element={<PatientPanel />} />
            </Routes>
        </div>
    );
}

export default App;