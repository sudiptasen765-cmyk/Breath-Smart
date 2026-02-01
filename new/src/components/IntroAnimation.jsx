import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const IntroAnimation = ({ onComplete }) => {
    const text = "Breathe-Smart";
    const [displayedText, setDisplayedText] = useState("");
    const [isTypingDone, setIsTypingDone] = useState(false);

    useEffect(() => {
        let i = 0;
        const typingInterval = setInterval(() => {
            setDisplayedText(text.slice(0, i + 1));
            i++;
            if (i === text.length) {
                clearInterval(typingInterval);
                setTimeout(() => setIsTypingDone(true), 500); // Pause before moving up
            }
        }, 100); // Typing speed

        return () => clearInterval(typingInterval);
    }, []);

    useEffect(() => {
        if (isTypingDone) {
            // Allow time for the "jump up" animation to complete before switching state
            const timer = setTimeout(() => {
                onComplete();
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [isTypingDone, onComplete]);

    return (
        <motion.div
            className="fixed inset-0 flex items-center justify-center bg-black z-50"
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
        >
            <motion.h1
                className="text-4xl md:text-6xl font-bold tracking-tight text-slate-100 font-outfit"
                initial={{ y: 0, scale: 1 }}
                animate={isTypingDone ? { y: -window.innerHeight / 2 + 80, scale: 0.8, opacity: 0 } : {}}
                transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            >
                {displayedText}
                <motion.span
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="inline-block w-1 h-8 md:h-12 ml-1 bg-brand-500 align-middle"
                />
            </motion.h1>
        </motion.div>
    );
};

export default IntroAnimation;
