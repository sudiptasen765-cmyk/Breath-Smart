import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";

const AssistantAvatar = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show avatar after 1-2 viewport heights of scrolling
      const scrollThreshold = window.innerHeight * 1.5; // 1.5 viewport heights
      setHasScrolled(window.scrollY > scrollThreshold);
    };

    // Check initial scroll position
    handleScroll();

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleChatClick = () => {
    const chatSection = document.getElementById('chatbot-section');
    if (chatSection) {
      chatSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed bottom-0 right-0 z-50 pointer-events-none overflow-visible"
          initial={{ x: "120%" }}
          animate={{ x: hasScrolled ? "0%" : "120%" }}
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 14,
            mass: 1.1,
          }}
        >
          <div className="relative pointer-events-auto flex flex-col items-end">
            
            {/* Chat Bubble / Button - Connected to Avatar */}
             <AnimatePresence>
               {hasScrolled && (
                 <motion.div
                   className="absolute top-1/3 left-6 transform -translate-y-1/2 z-50"
                   initial={{ opacity: 0, scale: 0 }}
                   animate={{ opacity: 1, scale: 1 }}
                   transition={{
                     type: "spring",
                     stiffness: 260,
                     damping: 12, // Bouncier pop
                     delay: 0.4   // Delayed to pop in AFTER the avatar arrives
                   }}
                 >
                  <div className="relative group">
                    <button
                      className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold 
                                 py-3 px-5 rounded-2xl rounded-tr-none shadow-xl flex items-center gap-2 
                                 transition-all transform hover:scale-105 active:scale-95 whitespace-nowrap 
                                 border border-white/20"
                      onClick={handleChatClick}
                    >
                      <MessageCircle className="w-5 h-5" />
                      Chat with me
                    </button>

                    {/* CLOSE BUTTON */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsVisible(false);
                      }}
                      className="absolute -top-3 -left-3 bg-red-500 text-white 
                                 hover:bg-red-600 rounded-full p-1 shadow-md 
                                 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* AVATAR — GLUED TO RIGHT EDGE */}
            <img
              src="/assistant.png"
              alt="AI Assistant"
              className="w-72 md:w-96 h-auto object-contain drop-shadow-2xl cursor-pointer"
              style={{
                transform: "translateX(28%)", // <-- STRONGER CROP TO REMOVE SPACE
              }}
              onClick={handleChatClick}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AssistantAvatar;
