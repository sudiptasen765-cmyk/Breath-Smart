import React, { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Heart,
  Leaf,
  Baby,
  UserCheck,
  UserPlus,
  Activity,
  Timer,
  XCircle,
} from "lucide-react";

/* ---------------- CONSTANTS ---------------- */

const activities = ["walking", "cycling", "running", "workout"];
const goalOptions = [3, 5, 15];

/* ----------- UI HELPERS ----------- */

const safetyColor = {
  safe: "bg-emerald-500",
  caution: "bg-yellow-500",
  avoid: "bg-red-500",
  unknown: "bg-zinc-500",
};

const safetyWidth = {
  safe: "w-1/3",
  caution: "w-2/3",
  avoid: "w-full",
  unknown: "w-1/4",
};

const cardStyles = {
  safe: "bg-emerald-900/20 border-emerald-800",
  caution: "bg-yellow-900/20 border-yellow-800",
  avoid: "bg-red-900/20 border-red-800",
  unknown: "bg-zinc-900 border-zinc-800",
};

const actionColor = {
  safe: "bg-emerald-600 hover:bg-emerald-700",
  caution: "bg-yellow-600 hover:bg-yellow-700",
  avoid: "bg-red-600 hover:bg-red-700",
  unknown: "bg-zinc-600 hover:bg-zinc-700",
};

const actionText = {
  safe: "Enjoy Activity",
  caution: "View Breathing Guide",
  avoid: "Lung Relief Guide",
  unknown: "Complete Profile",
};

/* ---------------- COMPONENT ---------------- */

const SensitivityProfile = ({
  condition,
  setCondition,
  age,
  setAge,
  liveAQI,
}) => {
  const [activity, setActivity] = useState("walking");
  const [selectedMinutes, setSelectedMinutes] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [isBreathing, setIsBreathing] = useState(false); // ✅ NEW

  const numericAQI = Number(liveAQI);

  const conditions = [
    { id: "normal", label: "Normal", icon: UserCheck },
    { id: "asthma", label: "Asthma", icon: Heart },
    { id: "allergies", label: "Allergies", icon: Leaf },
  ];

  const ageGroups = [
    { id: "child", label: "Child", icon: Baby },
    { id: "adult", label: "Adult", icon: User },
    { id: "elderly", label: "Elderly", icon: UserPlus },
  ];

  /* ---------------- CORE LOGIC ---------------- */

  const activitySafety = useMemo(() => {
    if (numericAQI == null || Number.isNaN(numericAQI)) {
      return "unknown";
    }

    // AQI-FIRST APPROACH: Air quality is the primary factor
    // AQI > 150 = Unhealthy, > 100 = Unhealthy for Sensitive Groups

    const activityRisk = {
      walking: 1,
      cycling: 2,
      workout: 3,
      running: 4,
    };

    const activityLevel = activityRisk[activity] ?? 1;

    // Calculate user sensitivity multiplier
    let sensitivityMultiplier = 1.0;
    if (age === "child") sensitivityMultiplier += 0.3;
    if (age === "elderly") sensitivityMultiplier += 0.4;
    if (condition === "asthma") sensitivityMultiplier += 0.5;
    if (condition === "allergies") sensitivityMultiplier += 0.3;

    // AVOID: Dangerous conditions
    // For high-intensity activities (running/workout) at AQI > 150
    if (numericAQI >= 150 && activityLevel >= 3) return "avoid";

    // For any activity at very high AQI
    if (numericAQI >= 200) return "avoid";

    // For sensitive groups at moderate-high AQI
    if (numericAQI >= 120 && sensitivityMultiplier >= 1.5) return "avoid";

    // CAUTION: Risky conditions
    // For high-intensity at moderate AQI
    if (numericAQI >= 100 && activityLevel >= 3) return "caution";

    // For moderate activity at high AQI
    if (numericAQI >= 150 && activityLevel >= 2) return "caution";

    // For sensitive groups at moderate AQI
    if (numericAQI >= 100 && sensitivityMultiplier >= 1.5) return "caution";

    // For any activity at moderately high AQI
    if (numericAQI >= 120) return "caution";

    // SAFE: Only when AQI is actually good
    return "safe";
  }, [numericAQI, age, condition, activity]);

  const activityMessage = useMemo(() => {
    if (!Number.isFinite(numericAQI)) return "Select your profile to get advice.";

    if (activitySafety === "avoid") {
      return `Avoid ${activity}. Your age, health condition, and current AQI together create high lung stress. Prefer indoor breathing.`;
    }

    if (activitySafety === "caution") {
      return `${activity} is okay only briefly. Stay away from traffic and reduce intensity.`;
    }

    return `${activity} is safe today. You can comfortably proceed outdoors.`;
  }, [activitySafety, activity, numericAQI]);

  const breathingMode = useMemo(() => {
    if (condition === "asthma") return "Slow diaphragmatic breathing";
    if (condition === "allergies") return "Nasal breathing (Pranayama)";
    return "Calm box breathing";
  }, [condition]);

  const healthMessage = useMemo(() => {
    if (activitySafety === "avoid")
      return "Your sensitivity profile indicates HIGH RISK today.";
    if (activitySafety === "caution")
      return "Your profile suggests MODERATE RISK.";
    if (activitySafety === "safe")
      return "Your profile suggests LOW RISK.";
    return "Complete your profile to see risk level.";
  }, [activitySafety]);

  /* ---------------- TIMER WITH STOP BUTTON FIX ---------------- */

  useEffect(() => {
    if (!selectedMinutes) return;

    let seconds = selectedMinutes * 60;
    setTimeLeft(seconds);
    setIsBreathing(true); // ✅ start state

    const timer = setInterval(() => {
      seconds -= 1;
      setTimeLeft(seconds);

      if (seconds <= 0) {
        clearInterval(timer);
        setSelectedMinutes(null);
        setTimeLeft(null);
        setIsBreathing(false); // ✅ auto stop
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedMinutes]);

  const stopBreathing = () => {
    setSelectedMinutes(null);
    setTimeLeft(null);
    setIsBreathing(false);
  };

  /* ---------------- RENDER ---------------- */

  return (
    <section className="space-y-6">

      <motion.h2 className="text-3xl font-bold text-white">
        Sensitivity Profile
      </motion.h2>

      <p className="text-zinc-400 text-sm">
        Your choices directly change safety, risk level, and breathing guidance.
      </p>

      {/* INPUT UI */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Health Condition */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-zinc-400">Health Condition</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {conditions.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => setCondition(item.id)}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-3 ${condition === item.id
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-900 text-zinc-400"
                  }`}
              >
                <item.icon className="w-6 h-6" />
                {item.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Age Group */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-zinc-400">Age Group</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ageGroups.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => setAge(item.id)}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-3 ${age === item.id
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-900 text-zinc-400"
                  }`}
              >
                <item.icon className="w-6 h-6" />
                {item.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Activity */}
      <div className="space-y-2">
        <h4 className="text-sm text-zinc-500 flex items-center gap-2">
          <Activity className="w-4 h-4" /> Activity Type
        </h4>

        <div className="flex gap-3 flex-wrap">
          {activities.map((a) => (
            <button
              key={a}
              onClick={() => setActivity(a)}
              className={`px-4 py-2 rounded-full ${activity === a
                ? "bg-blue-600 text-white"
                : "bg-zinc-900 text-zinc-400"
                }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* SAFETY BAR */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Activity Safety</span>
          <span className="font-bold">
            {activitySafety.toUpperCase()}
          </span>
        </div>

        <div className="w-full h-2 bg-zinc-800 rounded-full">
          <motion.div
            className={`h-full ${safetyColor[activitySafety]}`}
            animate={{ width: safetyWidth[activitySafety] }}
          />
        </div>
      </div>

      {/* SMART RECOMMENDATION CARD */}
      <motion.div
        className={`relative overflow-hidden p-6 rounded-3xl border-2 ${cardStyles[activitySafety]}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Decorative gradient blob */}
        <div className={`absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-20 ${activitySafety === "safe" ? "bg-emerald-500" :
          activitySafety === "caution" ? "bg-yellow-500" : "bg-red-500"
          }`} />

        {/* Header */}
        <div className="relative flex justify-between items-start mb-4">
          <div>
            <h4 className="text-white font-bold text-xl">Smart Recommendation</h4>
            <p className="text-zinc-400 text-sm mt-1">Based on your profile & live AQI</p>
          </div>

          <span
            className={`text-xs font-bold px-3 py-1.5 rounded-full ${activitySafety === "safe"
              ? "bg-emerald-500/30 text-emerald-300 border border-emerald-500/50"
              : activitySafety === "caution"
                ? "bg-yellow-500/30 text-yellow-300 border border-yellow-500/50"
                : "bg-red-500/30 text-red-300 border border-red-500/50"
              }`}
          >
            {activitySafety.toUpperCase()}
          </span>
        </div>

        {/* Main Message */}
        <div className="relative bg-black/30 rounded-2xl p-4 mb-4">
          <p className="text-zinc-100 text-base leading-relaxed">{activityMessage}</p>
        </div>

        {/* Info Grid */}
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div className="bg-black/20 rounded-xl p-3 border border-zinc-700/50">
            <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Breathing Mode</div>
            <div className="text-white font-semibold">{breathingMode}</div>
          </div>

          <div className="bg-black/20 rounded-xl p-3 border border-zinc-700/50">
            <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Risk Level</div>
            <div className={`font-semibold ${activitySafety === "safe" ? "text-emerald-400" :
              activitySafety === "caution" ? "text-yellow-400" : "text-red-400"
              }`}>
              {healthMessage.replace("Your sensitivity profile indicates ", "").replace("Your profile suggests ", "")}
            </div>
          </div>
        </div>

        {/* Action Button - Right Aligned & Compact */}
        <div className="flex justify-end mt-4">
          <button
            onClick={() => {
              if (activitySafety === "avoid") {
                setSelectedMinutes(5);
              } else if (activitySafety === "caution") {
                setSelectedMinutes(3);
              } else {
                const msg = `✅ Great! You can safely do ${activity} outdoors. Stay hydrated and enjoy!`;
                alert(msg);
              }
            }}
            className={`px-6 py-2.5 rounded-xl text-white font-bold text-sm transition-all ${actionColor[activitySafety]} shadow-lg hover:shadow-xl transform hover:scale-[1.02]`}
          >
            {actionText[activitySafety]}
          </button>
        </div>
      </motion.div>


      {/* Breathing Timer */}
      <div className="flex items-center gap-3">
        <Timer className="w-4 h-4" />
        Start breathing:

        {goalOptions.map((m) => (
          <button
            key={m}
            onClick={() => setSelectedMinutes(m)}
            className="px-3 py-1 text-xs bg-zinc-800 rounded-lg"
          >
            {m} min
          </button>
        ))}

        {isBreathing && (
          <button
            onClick={stopBreathing}
            className="flex items-center gap-1 px-3 py-1 text-xs bg-red-600 text-white rounded-lg"
          >
            <XCircle className="w-4 h-4" />
            Stop
          </button>
        )}
      </div>

      {timeLeft !== null && (
        <div className="text-white font-medium bg-zinc-900 p-3 rounded-xl inline-block">
          ⏳ Time left: {Math.floor(timeLeft / 60)}:
          {(timeLeft % 60).toString().padStart(2, "0")}
        </div>
      )}
    </section>
  );
};

export default SensitivityProfile;
