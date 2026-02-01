import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sliders } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const Simulator = ({ aqi, condition, age, indoorSolution }) => {
    const [activity, setActivity] = useState(50);
    const [mask, setMask] = useState(0);
    const [location, setLocation] = useState(1); // 0: Indoor, 1: Outdoor
    const [risk, setRisk] = useState(70);
    const [loading, setLoading] = useState(false);

    // Map UI values to backend expected values
    const getMaskType = (maskIndex) => {
        const masks = ['None', 'Cloth', 'N95'];
        return masks[maskIndex];
    };

    const getActivityType = (activityLevel) => {
        if (activityLevel > 70) return 'Running';
        if (activityLevel > 30) return 'Walking';
        return 'Resting';
    };

    // Advanced local calculation including real-time markers
    const calculateRiskLocally = useCallback(() => {
        // Normalize AQI to a base risk factor (0-100)
        let baseAqiRisk = (aqi / 300) * 100;

        // Personal Sensitivity Multipliers
        const healthFactors = { 'normal': 1, 'asthma': 1.6, 'allergies': 1.3 };
        const ageFactors = { 'child': 1.4, 'adult': 1, 'elderly': 1.5 };
        const sensitivity = (healthFactors[condition] || 1) * (ageFactors[age] || 1);

        let situationRisk = baseAqiRisk * sensitivity;

        // Protection Factors
        if (location === 0) {
            // Indoor Protection
            let indoorReduction = 0.5; // Natural 50% reduction indoors
            if (indoorSolution) {
                // Device specific reductions
                if (indoorSolution.includes("HEPA")) indoorReduction *= 0.2; // 80% more off
                if (indoorSolution.includes("Hybrid")) indoorReduction *= 0.1; // 90% more off
                if (indoorSolution.includes("Carbon")) indoorReduction *= 0.4;
            }
            situationRisk *= indoorReduction;
        }

        // Mask Protection
        if (mask === 1) situationRisk *= 0.7; // Cloth: 30% reduction
        if (mask === 2) situationRisk *= 0.1; // N95: 90% reduction

        // Activity Intensity (Breathing Rate)
        const activityFactor = activity > 70 ? 2.5 : activity > 30 ? 1.5 : 1.0;

        let finalRisk = Math.min(Math.round(situationRisk * activityFactor), 100);
        return finalRisk;
    }, [activity, mask, location, aqi, condition, age, indoorSolution]);

    // Fetch risk from backend API
    const fetchRiskFromBackend = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axios.post(`${API_URL}/simulate-risk`, {
                aqi: aqi,
                trend: 'Stable',
                ageGroup: age,
                healthCondition: condition,
                activityType: getActivityType(activity),
                maskType: getMaskType(mask),
                location: location === 0 ? 'Indoor' : 'Outdoor',
                indoorSolution: location === 0 ? indoorSolution : null
            });

            if (response.data && typeof response.data.riskScore === 'number') {
                setRisk(Math.min(response.data.riskScore, 100));
            } else {
                setRisk(calculateRiskLocally());
            }
        } catch (error) {
            console.error('Error fetching risk from backend:', error);
            setRisk(calculateRiskLocally());
        } finally {
            setLoading(false);
        }
    }, [activity, mask, location, aqi, condition, age, indoorSolution, calculateRiskLocally]);

    // Debounce API calls
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchRiskFromBackend();
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [fetchRiskFromBackend]);

    const getRiskColor = (r) => {
        if (r < 30) return 'text-emerald-500';
        if (r < 60) return 'text-yellow-500';
        return 'text-red-500';
    };

    const getRiskStroke = (r) => {
        if (r < 30) return '#10b981';
        if (r < 60) return '#eab308';
        return '#ef4444';
    };

    return (
        <section className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-8 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

                <div className="space-y-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-zinc-800 rounded-lg border border-zinc-700"><Sliders className="w-5 h-5 text-blue-400" /></div>
                            <h2 className="text-2xl font-bold text-white">What-If Simulator</h2>
                        </div>
                        <p className="text-zinc-400">Adjust parameters to see how your potential risk changes in real-time.</p>
                        <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300">
                            Simulating for: <span className="font-bold capitalize">{age}</span> • <span className="font-bold capitalize">{condition}</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm font-medium">
                                <span className="text-zinc-400">Activity Level</span>
                                <span className="text-blue-300">{activity > 70 ? 'Running' : activity > 30 ? 'Walking' : 'Resting'}</span>
                            </div>
                            <input
                                type="range"
                                min="0" max="100"
                                value={activity}
                                onChange={(e) => setActivity(parseInt(e.target.value))}
                                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            {['No Mask', 'Cloth', 'N95'].map((m, i) => (
                                <button
                                    key={m}
                                    onClick={() => setMask(i)}
                                    className={`py-2 px-4 rounded-xl text-sm font-medium transition-all ${mask === i ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 border border-zinc-700'
                                        }`}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>

                        <div className="flex bg-zinc-800 p-1 rounded-xl border border-zinc-700">
                            {['Indoor', 'Outdoor'].map((l, i) => (
                                <button
                                    key={l}
                                    onClick={() => setLocation(i)}
                                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${location === i ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-300'
                                        }`}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-center p-8 bg-black/30 rounded-3xl border border-zinc-800">
                    <div className="relative w-48 h-48 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="96" cy="96" r="88" strokeWidth="12" stroke="#27272a" fill="none" />
                            <motion.circle
                                cx="96" cy="96" r="88" strokeWidth="12" fill="none"
                                strokeLinecap="round"
                                stroke={getRiskStroke(risk)}
                                strokeDasharray={2 * Math.PI * 88}
                                initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
                                animate={{ strokeDashoffset: 2 * Math.PI * 88 * (1 - risk / 100) }}
                                transition={{ type: "spring", stiffness: 50 }}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className={`text-5xl font-bold ${getRiskColor(risk)}`}>{risk}%</span>
                            <span className="text-sm text-zinc-500 uppercase tracking-widest mt-1">Risk</span>
                        </div>
                    </div>
                    <div className="mt-6 text-center">
                        <p className="text-lg font-medium text-white">
                            {risk < 30 ? "Safe to proceed." : risk < 60 ? "Caution advised." : "High Danger!"}
                        </p>
                        {loading && <p className="text-xs text-zinc-500 mt-2">Calculating...</p>}
                    </div>
                </div>

            </div>
        </section >
    );
};

export default Simulator;

