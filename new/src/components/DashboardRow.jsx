import React from 'react';
import HeroSection from './HeroSection';
import PollutionTrend from './PollutionTrend';

const DashboardRow = ({ data, loading }) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            <HeroSection data={data} loading={loading} />
            <PollutionTrend
                liveAQI={data?.aqi}
                loading={loading}
            />
        </div>
    );
};

export default DashboardRow;
