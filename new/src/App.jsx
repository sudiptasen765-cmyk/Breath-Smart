import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import IntroAnimation from './components/IntroAnimation';
import FloatingHeader from './components/FloatingHeader';
import DashboardRow from './components/DashboardRow';
import SensitivityProfile from './components/SensitivityProfile';
import RiskMeter from './components/RiskMeter';
import WhyCard from './components/WhyCard';
import Recommendations from './components/Recommendations';
import IndoorTips from './components/IndoorTips';
import Simulator from './components/Simulator';
import AssistantAvatar from './components/AssistantAvatar';
import ChatSection from './components/ChatSection';
import useAirQuality from './hooks/useAirQuality';

function App() {
  const [showMain, setShowMain] = useState(false);
  const [condition, setCondition] = useState('normal');
  const [age, setAge] = useState('adult');
  const [indoorSolution, setIndoorSolution] = useState(null);

  const { data: airData, loading: airLoading } = useAirQuality();

  // Prevent auto-scroll to chatbot on page load
  React.useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);
    
    // Remove any hash from URL that might cause scrolling
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  return (
    <div className="min-h-screen bg-black text-slate-100 selection:bg-brand-500/30 selection:text-brand-200 overflow-x-hidden relative">
      {/* Fog Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-[1] opacity-60"
        style={{ pointerEvents: 'none' }}
      >
        <source src="/fog.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Dark overlay for better text readability */}
      <div className="fixed inset-0 bg-black/30 z-[2]" style={{ pointerEvents: 'none' }}></div>

      <AnimatePresence mode="wait">
        {!showMain && (
          <div className="relative z-[3]">
            <IntroAnimation onComplete={() => setShowMain(true)} />
          </div>
        )}
      </AnimatePresence>

      {showMain && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative z-[3]"
        >
          <FloatingHeader />
          <AssistantAvatar />
          <main className="pt-32 pb-20 px-4 max-w-7xl mx-auto space-y-12 md:space-y-24">
            <DashboardRow data={airData} loading={airLoading} />

            <div className="space-y-8">
              <SensitivityProfile
                condition={condition}
                setCondition={setCondition}
                age={age}
                setAge={setAge}
                liveAQI={airData?.aqi || 0}
              />
              <RiskMeter
                condition={condition}
                age={age}
                aqi={airData?.aqi || 0}
              />
            </div>

            <div className="max-w-3xl mx-auto">
              <WhyCard />
            </div>

            <Recommendations
              condition={condition}
              age={age}
              aqi={airData?.aqi || 0}
            />
            <IndoorTips setIndoorSolution={setIndoorSolution} />
            <Simulator
              aqi={airData?.aqi || 0}
              condition={condition}
              age={age}
              indoorSolution={indoorSolution}
            />

              <ChatSection />

            <footer className="text-center text-slate-600 py-12 text-sm">
              Breathe-Smart MVP • Created with ❤️ for Health
            </footer>
          </main>
        </motion.div>
      )}
    </div>
  );
}

export default App;
