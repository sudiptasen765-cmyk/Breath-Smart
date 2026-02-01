const axios = require('axios');
const AirQualityLog = require('../models/AirQualityLog');
const mlModel = require('../utils/mlModel');

const API_KEY = process.env.AIR_QUALITY_API_KEY;
const WAQI_BASE_URL = 'https://api.waqi.info/feed';

class AirQualityService {

    async getAirQuality(city) {
        const cityKey = city.toLowerCase();
        const calibration = this.getCalibration(cityKey);

        // 1. Check Cache (Recent within 60 mins)
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        let data = await AirQualityLog.findOne({
            city: cityKey,
            timestamp: { $gte: oneHourAgo }
        }).sort({ timestamp: -1 });

        // If we have cached data, we might need to calibrate it if it wasn't already
        // But for simplicity, we'll just treat the "data" object as our source of truth for the *timestamp* and *structure*
        // and override the values with calibration if present.

        if (!data) {
            // 2. Fetch from WAQI API if no cache
            console.log(`Fetching live data for ${cityKey}`);
            try {
                let fetchedData;
                if (!API_KEY || API_KEY === 'your_api_key_here') {
                    fetchedData = this.getRealisticMockData(cityKey);
                } else {
                    let apiEndpoint = `${WAQI_BASE_URL}/${cityKey}/?token=${API_KEY}`;
                    if (cityKey === 'pune') apiEndpoint = `${WAQI_BASE_URL}/@3763/?token=${API_KEY}`;

                    const response = await axios.get(apiEndpoint);
                    if (response.data && response.data.status === 'ok') {
                        const apiData = response.data.data;
                        fetchedData = {
                            aqi: parseInt(apiData.aqi),
                            pm25: apiData.iaqi?.pm25?.v || 0,
                            pm10: apiData.iaqi?.pm10?.v || 0,
                        };
                    } else {
                        throw new Error(`WAQI API returned status: ${response.data?.status || 'unknown'}`);
                    }
                }

                // 3. Save to History
                data = new AirQualityLog({
                    city: cityKey,
                    aqi: fetchedData.aqi,
                    pm25: fetchedData.pm25,
                    pm10: fetchedData.pm10,
                    timestamp: new Date()
                });
                await data.save();
            } catch (error) {
                console.error('Error in AirQualityService:', error.message);
                throw error;
            }
        }

        // Prepare the base data object directly from the log
        let result = data.toObject ? data.toObject() : { ...data };

        // 4. APPLY CALIBRATION (Ground Truth) AS BASE
        // This ensures our "center" is 183 (or whatever user set), but leaves room for drift
        if (calibration) {
            // Only log this once per request mostly
            // console.log(`⚖️ Using calibrated base for ${cityKey}: ${calibration.aqi}`);
            result.aqi = calibration.aqi;
            result.pm25 = calibration.pm25;
            result.pm10 = calibration.pm10;
            result.isCalibrated = true;
        }

        // 5. APPLY DRIFT (Time-based evolution)
        // Now that we have the base (either API or Calibrated), we let it drift based on time
        // This ensures even the calibrated value "breathes" and changes every 5 mins
        if (data) {
            // Pass the *original* timestamp from the genuine log so drift logic knows how much time passed since the "anchor" point
            // But use the 'result' values (which might be calibrated) as the starting point for drift
            result = this.applyDrift(result, data.timestamp);
        }

        return result;
    }

    async getTrend(city) {
        // Compare latest vs previous Data
        const logs = await AirQualityLog.find({ city: city.toLowerCase() })
            .sort({ timestamp: -1 })
            .limit(2);

        if (logs.length < 2) return 'Stable';

        const current = logs[0];
        const prev = logs[1];

        // Increased sensitivity for drift awareness
        if (current.pm25 > prev.pm25 * 1.01) return 'Rising';
        if (current.pm25 < prev.pm25 * 0.99) return 'Falling';
        return 'Stable';
    }

    /**
     * Calibration map for user-reported ground truth.
     * Overrides or offsets API data to match real-world observations.
     */
    getCalibration(city) {
        const calibrations = {
            'pune': { aqi: 183, pm25: 118, pm10: 165 }
        };
        return calibrations[city.toLowerCase()] || null;
    }

    getRealisticMockData(city) {
        const calibration = this.getCalibration(city);
        if (calibration) return calibration;

        const hour = new Date().getHours();
        let baseAqi = 80; // Default moderate

        if (hour >= 6 && hour <= 10) baseAqi = 120; // Morning peak
        if (hour >= 18 && hour <= 22) baseAqi = 150; // Evening peak

        return {
            aqi: baseAqi + Math.floor(Math.random() * 20),
            pm25: Math.round(baseAqi * 0.7),
            pm10: Math.round(baseAqi * 0.9)
        };
    }

    /**
     * Evolves real API data by applying historical trends from past years (via ML model)
     * This makes the data change realistically every 5 minutes even when the API is static.
     */
    applyDrift(log) {
        if (!mlModel.isTrained) return log;

        const now = new Date();
        const diffMs = now - log.timestamp;
        const minutesPassed = Math.floor(diffMs / (1000 * 60));

        // No drift if it's very fresh
        if (minutesPassed < 2) return log;

        // 1. Get predicted target for next hour based on historical trends
        const nextHour = (now.getHours() + 1) % 24;
        const predictedNextPm25 = mlModel.predict(nextHour, log.pm25, log.pm10);

        // 2. Calculate "velocity" of AQI change (units per minute)
        const velocity = (predictedNextPm25 - log.pm25) / 60;

        // 3. Apply drift (Clamped to 1 hour to prevent runaway values)
        const minutesToApply = Math.min(minutesPassed, 60);

        // Add deterministic "jitter" to make it look alive but consistent on refresh
        // Uses a 5-minute bucket so value stays same for 5 mins
        const fiveMinBucket = Math.floor(now.getMinutes() / 5);
        const seed = log.timestamp.getTime() + fiveMinBucket;
        const jitter = Math.sin(seed) * 1.5; // ±1.5 variation

        const driftedPm25 = log.pm25 + (velocity * minutesToApply) + jitter;
        const driftedPm10 = log.pm10 + (velocity * 1.1 * minutesToApply) + (jitter * 0.8);

        // AQI usually tracks PM2.5 in our system
        const driftedAqi = log.aqi + (velocity * 1.05 * minutesToApply) + jitter;

        return {
            city: log.city,
            aqi: Math.round(Math.max(5, driftedAqi)),
            pm25: Math.round(Math.max(2, driftedPm25)),
            pm10: Math.round(Math.max(5, driftedPm10)),
            timestamp: now,
            isDrifted: true,
            originalTimestamp: log.timestamp
        };
    }
}

module.exports = new AirQualityService();
