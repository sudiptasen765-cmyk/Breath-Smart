const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function runVerification() {
    console.log('Starting Verification...');

    try {
        // 1. Create User
        console.log('\n--- Test: Create User ---');
        const userRes = await axios.post(`${BASE_URL}/user/profile`, {
            userId: 'test_user_123',
            healthCondition: 'Asthma',
            ageGroup: 'Child'
        });
        console.log('User Response:', userRes.data);

        // 2. Get Air Quality (and prime cache)
        console.log('\n--- Test: Get Air Quality (Delhi) ---');
        const airRes = await axios.get(`${BASE_URL}/air-quality/Delhi`);
        console.log('Air Quality Response:', airRes.data);

        // 2b. Get Air Quality Again (Test Cache)
        console.log('\n--- Test: Get Air Quality (Delhi - Cached) ---');
        const airResCache = await axios.get(`${BASE_URL}/air-quality/Delhi`);
        console.log('Cached Response (should match above):', airResCache.data.timestamp === airRes.data.timestamp ? 'MATCH' : 'MISMATCH');

        // 3. Get Risk Summary
        console.log('\n--- Test: Get Risk Summary ---');
        const riskRes = await axios.get(`${BASE_URL}/risk/summary`, {
            params: { userId: 'test_user_123', city: 'Delhi' }
        });
        console.log('Risk Summary:', JSON.stringify(riskRes.data, null, 2));

        // 4. Simulate Risk
        console.log('\n--- Test: Simulate Risk ---');
        const simRes = await axios.post(`${BASE_URL}/simulate-risk`, {
            aqi: 200,
            trend: 'Rising',
            ageGroup: 'Elderly',
            healthCondition: 'Normal',
            maskType: 'N95'
        });
        console.log('Simulation Response:', simRes.data);

        console.log('\nVERIFICATION COMPLETE: All API calls succeeded.');

    } catch (error) {
        console.error('Verification Failed:', error.message);
        if (error.response) {
            console.error('Response Data:', error.response.data);
        }
    }
}

runVerification();
