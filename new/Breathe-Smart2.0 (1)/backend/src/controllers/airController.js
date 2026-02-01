const airQualityService = require('../services/airQualityService');
const predictionService = require('../services/predictionService');

exports.getAirQuality = async (req, res) => {
    try {
        const { city } = req.params;
        if (!city) return res.status(400).json({ error: 'City is required' });

        const data = await airQualityService.getAirQuality(city);
        const trend = await airQualityService.getTrend(city);

        res.json({
            city: data.city,
            aqi: data.aqi,
            particles: {
                pm25: data.pm25,
                pm10: data.pm10
            },
            trend: trend,
            timestamp: data.timestamp
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getForecast = async (req, res) => {
    try {
        const { city } = req.params;
        // Get current state to base prediction on
        const currentData = await airQualityService.getAirQuality(city);

        const forecast = predictionService.getForecast(currentData);
        res.json({ city, forecast });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
