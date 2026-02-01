import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Snowflake, Fan, Blinds, Info } from "lucide-react";

const IndoorTips = ({ setIndoorSolution }) => {
    const [selected, setSelected] = useState(null);

    const products = [
        {
            name: "HEPA Purifier",
            icon: Fan,
            type: "Essential",
            desc: "Removes 99.97% of fine particles including PM2.5.",
            tip: "Best for homes near traffic or construction.",
            result: "Dust, pollen, and city pollution",
            steps: [
                "Place near window or door",
                "Keep doors closed",
                "Run for 6 hours on high AQI days",
            ],
        },
        {
            name: "Activated Carbon",
            icon: Snowflake,
            type: "Odor / Gas",
            desc: "Filters toxic gases, smoke, and strong odors.",
            tip: "Great if you smell pollution indoors.",
            result: "Smoke, VOCs, and vehicle fumes",
            steps: [
                "Use with a HEPA purifier",
                "Replace filter every 6 months",
                "Run during peak traffic hours",
            ],
        },
        {
            name: "Hybrid Filter",
            icon: Blinds,
            type: "All-Round",
            desc: "Combines HEPA + Carbon in one device.",
            tip: "Best single-device solution for cities like Pune.",
            result: "All pollution types",
            steps: [
                "Run continuously on bad AQI days",
                "Keep windows mostly closed",
                "Service every 6–8 months",
            ],
        },
    ];

    const handleSelect = (i) => {
        const newIndex = selected === i ? null : i;
        setSelected(newIndex);

        if (newIndex !== null) {
            setIndoorSolution(products[newIndex].name);
        } else {
            setIndoorSolution(null);
        }
    };

    return (
        <section className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Indoor Air Safety</h2>

            <p className="text-zinc-400 text-sm">
                Tap a card to select your indoor solution.
            </p>

            <div className="flex gap-6 overflow-x-auto pb-8 snap-x scrollbar-hide">
                {products.map((p, i) => (
                    <motion.div
                        key={i}
                        onClick={() => handleSelect(i)}
                        className={`min-w-[280px] p-6 rounded-3xl flex flex-col items-center text-center gap-4 
                        snap-center shrink-0 cursor-pointer backdrop-blur-md border transition-all ${selected === i
                                ? "bg-blue-900/20 border-blue-500"
                                : "bg-zinc-900/80 border-zinc-800"
                            }`}
                        whileHover={{ scale: 1.05 }}
                    >
                        <motion.div
                            className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center"
                            animate={{
                                rotate: selected === i ? 360 : 0,
                                scale: selected === i ? 1.1 : 1,
                            }}
                            transition={{ duration: 0.6 }}
                        >
                            <p.icon className="w-8 h-8 text-blue-400" />
                        </motion.div>

                        <span className="text-xs font-bold tracking-wider text-blue-300 uppercase 
                             bg-blue-500/10 px-2 py-1 rounded-full border border-blue-500/30">
                            {p.type}
                        </span>

                        <h3 className="text-lg font-bold text-white">{p.name}</h3>
                        <p className="text-sm text-zinc-400">{p.desc}</p>

                        <AnimatePresence>
                            {selected === i && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="w-full mt-2 space-y-2 overflow-hidden"
                                >
                                    <div className="text-sm text-zinc-300 flex items-start gap-2">
                                        <Info className="w-4 h-4 text-blue-400 mt-1" />
                                        <span>{p.tip}</span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </div>

            {selected !== null && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-emerald-900/20 border border-emerald-700 rounded-2xl text-white space-y-2"
                >
                    <h4 className="font-bold">
                        ✅ Your Indoor Setup: {products[selected].name}
                    </h4>

                    <p className="text-sm text-zinc-300">
                        Recommended for: <b>{products[selected].result}</b>
                    </p>

                    <div className="text-sm text-zinc-300">
                        <b>Next Steps:</b>
                        <ul className="list-disc ml-5 mt-1">
                            {products[selected].steps.map((s, idx) => (
                                <li key={idx}>{s}</li>
                            ))}
                        </ul>
                    </div>
                </motion.div>
            )}
        </section>
    );
};

export default IndoorTips;
