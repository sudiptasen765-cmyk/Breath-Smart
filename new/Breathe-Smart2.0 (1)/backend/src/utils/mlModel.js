const { MultivariateLinearRegression } = require('ml-regression');

class AQIPredictor {
    constructor() {
        this.model = null;
        this.isTrained = false;
    }

    train(trainingData) {
        // X = Inputs [HourOfDay, CurrentAQI, PM2.5]
        // Y = Outputs [NextHourAQI]
        const X = trainingData.map(d => [d.hour, d.aqi, d.pm25]);
        const Y = trainingData.map(d => [d.nextAqi]);

        this.model = new MultivariateLinearRegression(X, Y);
        this.isTrained = true;
        console.log('🤖 ML Model Trained successfully');
    }

    predict(hour, currentAqi, pm25) {
        if (!this.isTrained) {
            throw new Error('Model not trained yet');
        }
        const prediction = this.model.predict([hour, currentAqi, pm25]);
        return prediction[0]; // Returns raw AQI prediction
    }
}

module.exports = new AQIPredictor();
