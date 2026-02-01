const mongoose = require('mongoose');

const AirQualitySchema = new mongoose.Schema({
    city: { type: String, required: true, index: true },
    aqi: { type: Number, required: true },
    pm25: { type: Number, required: true },
    pm10: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now, expires: 86400 }
});

module.exports = mongoose.model('AirQualityLog', AirQualitySchema);
