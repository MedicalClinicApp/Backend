import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

// Rejestracja modułów Chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

const SectionStats = () => {
    const patientsData = {
        labels: ['Chirurgia', 'Kardiologia', 'Ortopedia', 'Inne'],
        datasets: [{
            data: [450, 300, 200, 150],
            backgroundColor: ['#711616', '#a52a2a', '#cd5c5c', '#d3d3d3'],
            hoverBackgroundColor: ['#5a1212', '#8b2323', '#b24444', '#bcbcbc'],
            borderWidth: 0,
        }],
    };

    const options = {
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    boxWidth: 12,
                    padding: 20,
                    font: { size: 11, weight: 'bold' }
                }
            }
        }
    };

    return (
        <section id="statystyki" className="py-24 bg-white border-t border-gray-100">
            <div className="max-w-5xl mx-auto px-8 text-center">
                <h2 className="text-3xl text-[#711616] mb-16 uppercase tracking-widest font-bold">
                    Statystyki Kliniki
                </h2>
                <div className="flex justify-center h-[300px]">
                    <Pie data={patientsData} options={options} />
                </div>
                <p className="mt-8 text-gray-400 text-xs italic">
                    Dane prezentują orientacyjny podział pacjentów w skali miesiąca.
                </p>
            </div>
        </section>
    );
};

export default SectionStats;