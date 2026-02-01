const User = require('../models/User');

class RiskEngine {

    getTimeOfDayFactor() {
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 12) return 1.0; // Morning
        if (hour >= 12 && hour < 18) return 0.8; // Afternoon
        return 1.2; // Night
    }

    getTimeLabel() {
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 12) return 'Morning';
        if (hour >= 12 && hour < 18) return 'Afternoon';
        return 'Night';
    }

    calculateRiskScore(aqi, sensitivity, timeFactor) {
        return aqi * sensitivity * timeFactor;
    }

    classifyRisk(score) {
        if (score < 50) return 'Low';
        if (score < 100) return 'Medium';
        return 'High';
    }

    generateRecommendations(riskLevel, riskScore, aqi, healthCondition, trend) {
        const recs = {
            activity: 'Safe to go outside.',
            mask: 'No mask needed.',
            indoor: 'Ventilation is okay.',
            breathing: 'Deep breathing exercises recommended.',
            goal: 'Walk for 30 minutes.'
        };

        // Activity
        if (riskLevel === 'Medium') recs.activity = 'Caution with outdoor exercise.';
        if (riskLevel === 'High') recs.activity = 'Avoid outdoor strenuous activity.';

        // Mask
        if (aqi > 100) recs.mask = 'Cloth mask recommended.';
        if (aqi > 150) recs.mask = 'N95 mask highly recommended.';

        // Indoor
        if (riskLevel === 'Medium' || riskLevel === 'High') {
            recs.indoor = 'Keep windows closed. Use HEPA air purifier if available.';
        }

        // Breathing (Simplified mapping)
        if (healthCondition === 'Asthma') recs.breathing = 'Focus on slow, shallow breathing.';
        else recs.breathing = 'Practice Pranayama (Anulom Vilom).';

        // Daily Goal
        if (riskLevel === 'Low') recs.goal = 'Target: 30 min outdoor walk.';
        if (riskLevel === 'Medium') recs.goal = 'Target: 15 min light activity.';
        if (riskLevel === 'High') recs.goal = 'Target: Indoor stretching/yoga only.';

        return recs;
    }

    generateExplanation(riskLevel, aqi, pm25, trend, healthCondition, ageGroup) {
        let reasons = [];
        if (aqi > 100) reasons.push(`high AQI (${aqi})`);
        if (trend === 'Rising') reasons.push('rising pollution levels');
        if (healthCondition !== 'Normal') reasons.push(`${healthCondition.toLowerCase()} sensitivity`);
        if (ageGroup === 'Child' || ageGroup === 'Elderly') reasons.push(`vulnerability due to age (${ageGroup})`);

        if (reasons.length === 0) return 'Air quality is good.';
        return `Risk is ${riskLevel} due to ${reasons.join(' and ')}.`;
    }

    async calculateRiskForUser(userId, airData, trend) {
        const user = await User.findOne({ userId });
        if (!user) throw new Error('User not found');

        const sensitivity = user.getSensitivity();
        const timeFactor = this.getTimeOfDayFactor();
        let riskScore = this.calculateRiskScore(airData.aqi, sensitivity, timeFactor);
        
        // Cap risk score at 100
        riskScore = Math.min(riskScore, 100);
        
        const riskLevel = this.classifyRisk(riskScore);

        const recommendations = this.generateRecommendations(
            riskLevel, riskScore, airData.aqi, user.healthCondition, trend
        );

        const explanation = this.generateExplanation(
            riskLevel, airData.aqi, airData.pm25, trend, user.healthCondition, user.ageGroup
        );

        return {
            riskLevel,
            riskScore: Math.round(riskScore),
            timeOfDay: this.getTimeLabel(),
            recommendations,
            explanation,
            sensitivity: sensitivity.toFixed(2)
        };
    }

    // Stateless simulation
    simulateRisk(aqi, trend, ageGroup, healthCondition, activityType, maskType, location = 'Outdoor', indoorSolution = null) {
        // Sensitivity calculation
        const healthFactors = { 'normal': 1, 'asthma': 1.6, 'allergies': 1.3 };
        const ageFactors = { 'child': 1.4, 'adult': 1, 'elderly': 1.5 };

        const hFactor = healthFactors[healthCondition?.toLowerCase()] || 1;
        const aFactor = ageFactors[ageGroup?.toLowerCase()] || 1;
        const sensitivity = hFactor * aFactor;

        // Protection Factors
        let modifier = 1.0;

        // Mask effectiveness
        if (maskType === 'N95') modifier *= 0.1;
        if (maskType === 'Cloth') modifier *= 0.7;

        // Location & Indoor Solution effectiveness
        if (location === 'Indoor') {
            modifier *= 0.5; // Base indoor reduction
            if (indoorSolution) {
                if (indoorSolution.includes('HEPA')) modifier *= 0.2;
                if (indoorSolution.includes('Hybrid')) modifier *= 0.1;
                if (indoorSolution.includes('Carbon')) modifier *= 0.4;
            }
        }

        // Activity factor
        const activityFactors = { 'Running': 2.5, 'Walking': 1.5, 'Resting': 1.0 };
        const activityFactor = activityFactors[activityType] || 1.0;

        // Base risk calculation
        const timeFactor = this.getTimeOfDayFactor();
        let riskScore = (aqi / 3) * sensitivity * timeFactor * modifier * activityFactor;

        const riskLevel = this.classifyRisk(riskScore);

        let explanation = `Risk is ${riskLevel} for ${activityType} ${location.toLowerCase()}.`;
        if (maskType !== 'None') explanation += ` Protection from ${maskType} mask included.`;
        if (location === 'Indoor' && indoorSolution) explanation += ` Indoor setup (${indoorSolution}) provides high safety.`;

        return {
            riskLevel,
            riskScore: Math.min(Math.round(riskScore), 100),
            explanation,
            effectiveSensitivity: sensitivity.toFixed(2),
            factorsApplied: {
                sensitivity,
                protectionModifier: modifier.toFixed(2),
                activityFactor
            }
        };
    }
}

module.exports = new RiskEngine();
