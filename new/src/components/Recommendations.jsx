import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, PersonStanding, Wind, Clock, Pill, Baby, UserPlus } from 'lucide-react';

const RecommendationCard = ({ icon: Icon, title, desc, delay }) => (
    <motion.div
        className="bg-zinc-900/70 border border-zinc-800 p-5 rounded-2xl flex flex-col gap-3 group hover:border-brand-600/50 transition-colors shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ delay, duration: 0.4 }}
        whileHover={{ y: -5, boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.5)" }}
    >
        <div className="w-10 h-10 rounded-full bg-slate-800/50 border border-white/10 flex items-center justify-center group-hover:bg-brand-500/20 transition-colors">
            <Icon className="w-5 h-5 text-slate-400 group-hover:text-brand-400 transition-colors" />
        </div>
        <div>
            <h4 className="font-semibold text-slate-200 mb-1">{title}</h4>
            <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
        </div>
    </motion.div>
);

const Recommendations = ({ condition, age, aqi }) => {
    const [items, setItems] = useState([]);

    useEffect(() => {
        let recs = [];

        // 1. AQI-BASED PRIMARY RECOMMENDATIONS
        if (aqi > 200) {
            recs.push({ icon: Shield, title: "Stay Indoors", desc: "Hazardous air. Avoid all outdoor activities." });
            recs.push({ icon: Wind, title: "Purifier Max", desc: "Run your air purifier on the highest setting." });
        } else if (aqi > 150) {
            recs.push({ icon: Shield, title: "N95 Recommended", desc: "Air is unhealthy. Wear an N95 mask if going out." });
            recs.push({ icon: Clock, title: "Stay Home", desc: "Work from home if possible to avoid exposure." });
        } else if (aqi > 100) {
            recs.push({ icon: Shield, title: "Wear Mask", desc: "Air is unhealthy for sensitive groups. Use a mask." });
            recs.push({ icon: Clock, title: "Avoid Peak Hours", desc: "Outdoor air is best between 1 PM - 4 PM." });
        } else {
            recs.push({ icon: Shield, title: "Safe Outdoors", desc: "Air quality is good. Enjoy your time outside!" });
            recs.push({ icon: Wind, title: "Normal Ventilation", desc: "It's safe to open windows for cross-ventilation." });
        }

        // 2. CONDITION-SPECIFIC OVERLAYS
        if (condition === 'asthma') {
            recs.push({ icon: Pill, title: "Rescue Inhaler", desc: "Keep it handy. High pollution triggers asthma." });
        } else if (condition === 'allergies') {
            recs.push({ icon: Wind, title: "Anti-Allergens", desc: "Pollutants might trigger sinus or hay fever." });
        }

        // 3. AGE-SPECIFIC RECS
        // 3. AGE-SPECIFIC RECS
        if (age === 'child') {
            if (aqi > 150) {
                recs.push({ icon: Baby, title: "No Outdoor Play", desc: "Keep children indoors. Air is too toxic." });
            } else {
                recs.push({ icon: Baby, title: "Limited Play", desc: "Children breathe faster; limit running outdoors." });
            }
        } else if (age === 'elderly') {
            if (aqi > 150) {
                recs.push({ icon: UserPlus, title: "Stay Inside", desc: " seniors are at high risk. Avoid all outdoor exposure." });
            } else {
                recs.push({ icon: UserPlus, title: "Avoid Smog", desc: "Avoid morning walks when smog is dense." });
            }
        } else {
            // Adult
            if (aqi > 150) {
                recs.push({ icon: PersonStanding, title: "Indoor Gym", desc: "Do not exercise outdoors. Pollution is hazardous." });
            } else {
                recs.push({ icon: PersonStanding, title: "Light Exercise", desc: "Stick to indoor or light outdoor exercise." });
            }
        }

        setItems(recs.slice(0, 4)); // Show top 4 relevant ones
    }, [condition, age, aqi]);

    return (
        <section>
            <h2 className="text-2xl font-bold text-slate-100 mb-6">Health Recommendations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <AnimatePresence mode='wait'>
                    {items.map((item, idx) => (
                        <RecommendationCard key={item.title + idx} {...item} delay={idx * 0.1} />
                    ))}
                </AnimatePresence>
            </div>
        </section>
    );
};

export default Recommendations;
