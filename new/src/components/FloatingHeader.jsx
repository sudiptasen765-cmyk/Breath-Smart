import React from 'react';
import { motion } from 'framer-motion';

const FloatingHeader = () => {
    return (
        <motion.header
            className="fixed top-8 inset-x-0 z-40 flex justify-center pointer-events-none"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8, type: "spring" }}
        >
            <nav className="pointer-events-auto bg-zinc-900/80 backdrop-blur-md border border-zinc-800 shadow-2xl shadow-black/50 rounded-full px-12 py-3">
                <div className="flex flex-col items-center">
                    <div className="font-bold text-xl text-white tracking-tight whitespace-nowrap">
                        Breathe-Smart
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5 whitespace-nowrap">
                        powered by YuktiX
                    </div>
                </div>
            </nav>
        </motion.header>
    );
};

export default FloatingHeader;
