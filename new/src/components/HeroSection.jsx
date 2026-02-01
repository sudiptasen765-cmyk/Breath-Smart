import React from 'react';
import { motion } from 'framer-motion';
import { Wind, MapPin } from 'lucide-react';

const HeroSection = ({ data, loading }) => {
    if (loading || !data) return <div className="animate-pulse h-64 bg-zinc-900/50 rounded-3xl border border-zinc-800" />;

    const getStatusColor = (status) => {
        const s = status?.toLowerCase() || '';
        if (s.includes('good')) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
        if (s.includes('moderate')) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
        if (s.includes('sensitive')) return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
        if (s.includes('unhealthy')) return 'text-red-400 bg-red-500/10 border-red-500/30';
        if (s.includes('hazardous')) return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
        return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/30';
    };

    return (
        <motion.div
            className="bg-zinc-900/70 backdrop-blur-sm p-8 rounded-3xl shadow-2xl border border-zinc-800 flex flex-col justify-between relative overflow-hidden group"
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300 }}
        >
            {/* Background Blob for aesthetics */}
            <div className="absolute -top-20 -right-20 w-60 h-60 bg-blue-600/10 rounded-full blur-3xl group-hover:bg-blue-600/20 transition-colors" />

            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-2 text-zinc-400 font-medium">
                    <MapPin className="w-5 h-5 text-blue-500" />
                    {data.city}
                </div>
                <div className="flex flex-col items-end">
                    <div className={`px-4 py-1 rounded-full text-sm font-semibold border ${getStatusColor(data.status)}`}>
                        {data.status}
                    </div>
                    {data.timestamp && (
                        <span className="text-[10px] text-zinc-500 mt-1 opacity-70">
                            {data.isLive !== false ? '• Live' : '• Offline (Cached)'} • {new Date(data.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                        </span>
                    )}
                </div>
            </div>

            <div className="mt-8 relative z-10">
                <div className="text-zinc-500 text-sm font-medium uppercase tracking-wider mb-1">Air Quality Index</div>
                <div className="flex items-baseline gap-4">
                    <motion.span
                        className="text-8xl font-bold text-white tracking-tighter"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        {data.aqi}
                    </motion.span>
                    <div className="flex flex-col text-sm text-zinc-400">
                        <div className="flex items-center gap-1"><Wind className="w-4 h-4 text-zinc-500" /> PM2.5: {data.pm25}</div>
                        <div className="flex items-center gap-1"><Wind className="w-4 h-4 text-emerald-500" /> PM10: {data.pm10}</div>
                    </div>
                </div>
            </div>

            <div className="mt-6 text-zinc-400 text-sm leading-relaxed relative z-10">
                The pollution trend is currently <span className={`font-semibold ${data.trend === 'rising' ? 'text-red-400' : data.trend === 'falling' ? 'text-emerald-400' : 'text-blue-400'}`}>{data.trend}</span>.
            </div>
        </motion.div>
    );
};

export default HeroSection;
