import React from 'react';
import { motion } from 'framer-motion';

const Meter = ({ label, value, color, delay }) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx="64"
                        cy="64"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-zinc-900"
                    />
                    <motion.circle
                        cx="64"
                        cy="64"
                        r={radius}
                        stroke={color}
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        whileInView={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.5, delay: delay, ease: "easeOut" }}
                        viewport={{ once: true }}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                    <span className="text-2xl font-bold">{value}%</span>
                    <span className="text-xs text-zinc-500 font-medium">RISK</span>
                </div>
            </div>
            <div className="text-center">
                <div className="font-bold text-zinc-300 mb-1">{label}</div>
                <div className="text-xs text-zinc-500 max-w-[120px]">
                    {value > 50 ? 'High exposure likely.' : 'Safe for outdoors.'}
                </div>
            </div>
        </div>
    );
};

const RiskMeter = ({ condition, age, aqi }) => {
    const calculateRiskForTime = (hourFactor) => {
        const healthFactors = { 'normal': 1, 'asthma': 1.6, 'allergies': 1.2 };
        const ageFactors = { 'child': 1.3, 'adult': 1, 'elderly': 1.4 };

        const baseRisk = aqi / 3; // Normalize AQI to a 0-100 scale for visual meter
        const sensitivity = (healthFactors[condition] || 1) * (ageFactors[age] || 1);
        const finalRisk = Math.min(Math.round(baseRisk * sensitivity * hourFactor), 100);
        return finalRisk;
    };

    const risks = [
        { label: 'Morning', value: calculateRiskForTime(1.1), color: '#3b82f6' },
        { label: 'Afternoon', value: calculateRiskForTime(0.8), color: '#f59e0b' },
        { label: 'Night', value: calculateRiskForTime(1.3), color: '#ef4444' },
    ];

    return (
        <section className="bg-zinc-900/60 backdrop-blur-md rounded-3xl p-8 border border-zinc-800 shadow-2xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-4">
                <div className="text-center md:text-left">
                    <h3 className="text-2xl font-bold text-white mb-2">Daily Risk Forecast</h3>
                    <p className="text-zinc-400 max-w-xs">Projected impact based on your sensitivity profile and expected AQI.</p>
                </div>

                <div className="flex flex-wrap justify-center gap-8 md:gap-12">
                    {risks.map((risk, idx) => (
                        <Meter key={risk.label} {...risk} delay={idx * 0.2} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default RiskMeter;
