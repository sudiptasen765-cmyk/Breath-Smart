const mlModel = require('../utils/mlModel');
const fs = require('fs');
const path = require('path');
const csvPath2025 = path.join(__dirname, '../../pune_daily_aqi_2025.csv');
const csvPath2024 = path.join(__dirname, '../../2024_hourly_data.csv');

class PredictionService {
    constructor() {
        this.initializeModel();
    }

    initializeModel() {
        try {
            console.log('📂 Loading training data from 2025 CSV...');
            const trainingData = [];
            
            // Try to load 2025 CSV first (daily AQI format)
            if (fs.existsSync(csvPath2025)) {
                const csvData2025 = fs.readFileSync(csvPath2025, 'utf8');
                const lines2025 = csvData2025.split('\n').filter(l => l.trim());
                const headers2025 = lines2025[0].split(',').map(h => h.trim().toLowerCase());

                const dateIdx = headers2025.indexOf('date');
                const aqiIdx = headers2025.indexOf('aqi');

                if (dateIdx !== -1 && aqiIdx !== -1) {
                    const parsedRows2025 = [];

                    // Parse 2025 daily AQI data
                    for (let i = 1; i < lines2025.length; i++) {
                        const parts = lines2025[i].split(',');
                        if (parts.length < 3) continue;

                        const dateStr = parts[dateIdx].trim();
                        const aqi = parseFloat(parts[aqiIdx]);

                        if (!isNaN(aqi) && dateStr) {
                            // Extract day of year and hour from date (use noon as default hour for daily data)
                            const date = new Date(dateStr);
                            const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
                            const hour = 12; // Use noon as default for daily data
                            
                            // Estimate PM2.5 and PM10 from AQI (rough conversion)
                            // AQI typically correlates with PM2.5, PM10 is usually higher
                            const pm25 = aqi * 0.6; // Rough conversion factor
                            const pm10 = aqi * 0.8; // PM10 is typically higher than PM2.5

                            parsedRows2025.push({ hour, pm25, pm10, dayOfYear });
                        }
                    }

                    console.log(`✅ Parsed ${parsedRows2025.length} valid rows from 2025 CSV`);

                    // Create training pairs from consecutive days
                    for (let i = 0; i < parsedRows2025.length - 1; i++) {
                        const current = parsedRows2025[i];
                        const next = parsedRows2025[i + 1];

                        trainingData.push({
                            hour: current.hour,
                            pm25: current.pm25,
                            pm10: current.pm10,
                            nextPm25: next.pm25
                        });
                    }

                    console.log(`📊 Added ${parsedRows2025.length - 1} training pairs from 2025 data`);
                }
            }

            // Also try to load 2024 hourly data if available (for more training data)
            if (fs.existsSync(csvPath2024)) {
                console.log('📂 Also loading 2024 hourly data for additional training...');
                const csvData2024 = fs.readFileSync(csvPath2024, 'utf8');
                const lines2024 = csvData2024.split('\n').filter(l => l.trim());
                const headers2024 = lines2024[0].split(',').map(h => h.trim());

                const timeIdx = headers2024.indexOf('Time');
                const pm25Idx = headers2024.indexOf('PM2.5');
                const pm10Idx = headers2024.indexOf('PM10');

                if (timeIdx !== -1 && pm25Idx !== -1) {
                    const parsedRows2024 = [];

                    for (let i = 1; i < lines2024.length; i++) {
                        const parts = lines2024[i].split(',');
                        const timeStr = parts[timeIdx];
                        const hour = parseInt(timeStr.split(':')[0]);
                        const pm25 = parseFloat(parts[pm25Idx]);
                        const pm10 = parseFloat(parts[pm10Idx] || 0);

                        if (!isNaN(hour) && !isNaN(pm25)) {
                            parsedRows2024.push({ hour, pm25, pm10 });
                        }
                    }

                    console.log(`✅ Parsed ${parsedRows2024.length} valid rows from 2024 CSV`);

                    // Create training pairs from consecutive hours
                    for (let i = 0; i < parsedRows2024.length - 1; i++) {
                        const current = parsedRows2024[i];
                        const next = parsedRows2024[i + 1];

                        trainingData.push({
                            hour: current.hour,
                            pm25: current.pm25,
                            pm10: current.pm10,
                            nextPm25: next.pm25
                        });
                    }

                    console.log(`📊 Added ${parsedRows2024.length - 1} training pairs from 2024 data`);
                }
            }

            if (trainingData.length === 0) {
                console.error('❌ No training data found in CSV files');
                return;
            }

            console.log(`📊 Total training data points: ${trainingData.length}`);

            // Train: [Hour, PM2.5, PM10] -> [NextPM2.5]
            const mappedForML = trainingData.map(d => ({
                hour: d.hour,
                aqi: d.pm25, // Using PM2.5 as primary input 'aqi' slot
                pm25: d.pm10, // Using PM10 as secondary input 'pm25' slot
                nextAqi: d.nextPm25 // Predicting Next PM2.5
            }));

            mlModel.train(mappedForML);

        } catch (error) {
            console.error('❌ Error initializing ML model:', error);
        }
    }

    getForecast(currentCityData) {
        if (!currentCityData) {
            throw new Error('Invalid input data for prediction');
        }

        const forecast = [];
        // Start with current real values
        let currentPm25 = currentCityData.particles?.pm25 || currentCityData.aqi || 50;
        let currentPm10 = currentCityData.particles?.pm10 || currentPm25 * 1.2;
        let currentHour = new Date().getHours();

        // Predict next 8 hours
        for (let i = 1; i <= 8; i++) {
            const nextHour = (currentHour + i) % 24;

            // Predict Next PM2.5 using [NextHour, CurrentPM2.5, CurrentPM10]
            // Use nextHour for prediction, not currentHour
            const predictedPm25 = mlModel.predict(nextHour, currentPm25, currentPm10);

            // Prevent negative values or unrealistic dips
            const cleanPm25 = Math.max(5, predictedPm25);

            forecast.push({
                hour: this.formatHour(nextHour),
                aqi: Math.round(cleanPm25), // Displaying PM2.5 as the value
                condition: this.getCondition(cleanPm25)
            });

            // Update state for next step prediction (chaining)
            currentPm25 = cleanPm25;
            currentHour = nextHour;
        }

        return forecast;
    }

    formatHour(hour) {
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const h = hour % 12 || 12;
        return `${h} ${ampm}`;
    }

    getCondition(pm25) {
        // Approximate PM2.5 based condition
        if (pm25 <= 30) return 'Good';
        if (pm25 <= 60) return 'Moderate';
        if (pm25 <= 90) return 'Unhealthy for Sensitive';
        if (pm25 <= 120) return 'Unhealthy';
        if (pm25 <= 250) return 'Very Unhealthy';
        return 'Hazardous';
    }
}

module.exports = new PredictionService();
