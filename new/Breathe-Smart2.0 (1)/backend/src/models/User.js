const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true }, // Simple ID for MVP
    healthCondition: {
        type: String,
        enum: ['Normal', 'Asthma', 'Allergies'],
        default: 'Normal'
    },
    ageGroup: {
        type: String,
        enum: ['Child', 'Adult', 'Elderly'],
        required: true
    }
});

// Sensitivity Factors
// We define this as a standalone function to reuse in both Mongoose and Mock
function getSensitivity() {
    const healthFactors = { 'Normal': 1, 'Asthma': 1.5, 'Allergies': 1.2 };
    const ageFactors = { 'Child': 1.2, 'Adult': 1, 'Elderly': 1.3 };

    const hFactor = healthFactors[this.healthCondition] || 1;
    const aFactor = ageFactors[this.ageGroup] || 1;

    return hFactor * aFactor;
};

UserSchema.methods.getSensitivity = getSensitivity;

UserSchema.methods.getSensitivity = getSensitivity;

module.exports = mongoose.model('User', UserSchema);
