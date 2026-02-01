import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';

const WhyCard = () => {
    const [expanded, setExpanded] = useState(false);

    return (
        <motion.div
            className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6 shadow-2xl overflow-hidden"
            layout
        >
            <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpanded(!expanded)}
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-full text-blue-400">
                        <Info className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Why is risk high today?</h3>
                </div>
                <button className="text-zinc-500 hover:text-zinc-300 transition-colors">
                    {expanded ? <ChevronUp /> : <ChevronDown />}
                </button>
            </div>

            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-zinc-800"
                    >
                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-orange-400 mt-0.5" />
                                <p className="text-sm text-zinc-400">
                                    <span className="font-semibold text-white">PM2.5 Spike:</span> Industrial emissions combined with low wind speed have trapped pollutants.
                                </p>
                            </div>
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
                                <p className="text-sm text-zinc-400">
                                    <span className="font-semibold text-white">Temperature Inversion:</span> Cold morning air is keeping pollution close to the ground.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default WhyCard;
