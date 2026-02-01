const riskEngine = require('../services/riskEngine');
const airQualityService = require('../services/airQualityService');

exports.getRiskSummary = async (req, res) => {
    try {
        const { userId, city } = req.query;
        if (!userId || !city) return res.status(400).json({ error: 'UserId and City are required' });

        const airData = await airQualityService.getAirQuality(city);
        const trend = await airQualityService.getTrend(city);

        const riskProfile = await riskEngine.calculateRiskForUser(userId, airData, trend);

        res.json({
            city: airData.city,
            timestamp: airData.timestamp,
            aqi: airData.aqi,
            trend: trend,
            ...riskProfile
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.simulateRisk = (req, res) => {
    try {
        const { aqi, trend, ageGroup, healthCondition, activityType, maskType, location, indoorSolution } = req.body;

        // Basic validation
        if (!aqi || !ageGroup) return res.status(400).json({ error: 'AQI and AgeGroup are required' });

        const result = riskEngine.simulateRisk(
            aqi, trend || 'Stable', ageGroup, healthCondition || 'Normal', activityType, maskType || 'None', location, indoorSolution
        );

        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
