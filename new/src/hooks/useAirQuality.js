import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const useAirQuality = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAirQuality = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await axios.get(`${API_URL}/air-quality/pune`);
                const apiData = response.data;

                const pm25 = apiData.particles?.pm25 ?? 0;
                const pm10 = apiData.particles?.pm10 ?? 0;
                const aqi = apiData.aqi || 0;

                const transformedData = {
                    city: apiData.city || 'Pune',
                    aqi,
                    status: getAQIStatus(aqi),
                    pm25,
                    pm10,
                    trend: apiData.trend?.toLowerCase() || 'stable',
                    isLive: true,
                    timestamp: apiData.timestamp
                };

                setData(transformedData);
            } catch (err) {
                console.error('Error fetching air quality data:', err);
                setError(err.message);

                // Safe fallback for UI visibility
                setData({
                    city: 'Pune',
                    aqi: 142,
                    status: 'Moderate',
                    pm25: 55,
                    pm10: 85,
                    trend: 'stable',
                    isLive: false,
                    timestamp: new Date().toISOString()
                });
            } finally {
                setLoading(false);
            }
        };

        fetchAirQuality();
        const interval = setInterval(fetchAirQuality, 5 * 60 * 1000); // Refresh every 5 mins
        return () => clearInterval(interval);
    }, []);

    return { data, loading, error };
};

const getAQIStatus = (aqi) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
};

export default useAirQuality;
