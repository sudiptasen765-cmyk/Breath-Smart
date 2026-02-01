const airQualityService = require('../services/airQualityService');
const axios = require('axios');

// In-memory conversation context (in production, use Redis or database)
const conversationContext = new Map();

// AI API Configuration (optional - falls back to rule-based if not set)
const CHATBOT_API_KEY = process.env.CHATBOT_API_KEY || process.env.FASTROUTER_API_KEY;
const USE_AI = !!CHATBOT_API_KEY && CHATBOT_API_KEY !== 'your_chatbot_api_key_here';

// Function to call FastRouter API (Claude Sonnet 4) for intelligent responses
async function getAIResponse(message, context) {
    if (!USE_AI) return null;

    try {
        // Build conversation history for context
        const messages = [
            {
                role: 'system',
                content: `You are a helpful AI assistant for BreatheSmart, an air quality and health awareness platform. 
                You help users understand:
                - Air Quality Index (AQI) and what it means
                - Health risks from air pollution
                - Mask recommendations (N95, N99, etc.)
                - Indoor air quality improvement tips
                - City-specific air quality data
                
                Be friendly, informative, and concise. If asked about current air quality, mention that you can fetch real-time data.
                Current context: User's last city query was ${context.lastCity || 'pune'}.`
            }
        ];

        // Add conversation history (last 5 messages for context)
        const recentHistory = context.messageHistory.slice(-5);
        recentHistory.forEach(msg => {
            messages.push({ role: 'user', content: msg.user });
            messages.push({ role: 'assistant', content: msg.bot });
        });

        // Add current message
        messages.push({ role: 'user', content: message });

        const response = await axios.post(
            'https://go.fastrouter.ai/api/v1/chat/completions',
            {
                model: 'anthropic/claude-sonnet-4-20250514',
                messages: messages,
                stream: false
            },
            {
                headers: {
                    'Authorization': `Bearer ${CHATBOT_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data.choices[0]?.message?.content || null;
    } catch (error) {
        console.error('FastRouter API Error:', error.response?.data || error.message);
        return null; // Fall back to rule-based
    }
}

// Helper function to get AQI category
function getAQICategory(aqi) {
    if (aqi <= 50) return { level: 'Good', color: 'green', description: 'Air quality is satisfactory' };
    if (aqi <= 100) return { level: 'Moderate', color: 'yellow', description: 'Acceptable for most people' };
    if (aqi <= 150) return { level: 'Unhealthy for Sensitive Groups', color: 'orange', description: 'Sensitive groups may experience effects' };
    if (aqi <= 200) return { level: 'Unhealthy', color: 'red', description: 'Everyone may begin to experience health effects' };
    if (aqi <= 300) return { level: 'Very Unhealthy', color: 'purple', description: 'Health alert: everyone may experience serious effects' };
    return { level: 'Hazardous', color: 'maroon', description: 'Health warning of emergency conditions' };
}

// Helper function to generate intelligent response
async function generateResponse(message, context) {
    const lowerMsg = message.toLowerCase().trim();
    const words = lowerMsg.split(/\s+/);
    
    // Greetings
    if (lowerMsg.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/)) {
        return "Hello! I'm your BreatheSmart AI assistant. I can help you with:\n• Current air quality information\n• Health risks and recommendations\n• Mask guidance\n• Indoor air quality tips\n• Pollution trends\n\nWhat would you like to know?";
    }

    // Farewells
    if (lowerMsg.match(/(bye|goodbye|see you|farewell|thanks|thank you)/)) {
        return "You're welcome! Stay safe and breathe easy. Feel free to ask me anything else about air quality!";
    }

    // Air Quality Index questions
    if (lowerMsg.match(/(what is|explain|tell me about|aqi|air quality index)/)) {
        let aqiInfo = "The Air Quality Index (AQI) is a scale from 0-500 that measures how clean or polluted the air is:\n\n";
        aqiInfo += "• 0-50 (Good) - Green: Air quality is satisfactory\n";
        aqiInfo += "• 51-100 (Moderate) - Yellow: Acceptable for most people\n";
        aqiInfo += "• 101-150 (Unhealthy for Sensitive Groups) - Orange: Sensitive groups may experience effects\n";
        aqiInfo += "• 151-200 (Unhealthy) - Red: Everyone may begin to experience effects\n";
        aqiInfo += "• 201-300 (Very Unhealthy) - Purple: Health alert for everyone\n";
        aqiInfo += "• 301+ (Hazardous) - Maroon: Emergency conditions\n\n";
        aqiInfo += "Would you like to know the current AQI for your city?";
        return aqiInfo;
    }

    // Current air quality
    if (lowerMsg.match(/(current|now|today|latest|real.?time|what's the|how is the).*(air|aqi|quality|pollution)/)) {
        try {
            const city = context.lastCity || 'pune';
            const airData = await airQualityService.getAirQuality(city);
            const category = getAQICategory(airData.aqi);
            
            return `Current Air Quality for ${city.charAt(0).toUpperCase() + city.slice(1)}:\n\n` +
                   `🌬️ AQI: ${airData.aqi} (${category.level})\n` +
                   `📊 PM2.5: ${airData.pm25} μg/m³\n` +
                   `📊 PM10: ${airData.pm10} μg/m³\n\n` +
                   `${category.description}.\n\n` +
                   `Would you like recommendations based on this AQI?`;
        } catch (error) {
            return "I'm having trouble fetching current air quality data. Please try again in a moment.";
        }
    }

    // Mask questions
    if (lowerMsg.match(/(mask|n95|n99|ffp|respirator|face.?cover|protection)/)) {
        let maskInfo = "Here's what you need to know about masks:\n\n";
        maskInfo += "🟢 **N95 Masks**: Filter 95% of particles. Best for high pollution days (AQI 150+).\n";
        maskInfo += "🟡 **N99/N100**: Even better protection, filters 99-100% of particles.\n";
        maskInfo += "🔵 **Surgical Masks**: Basic protection, good for moderate AQI (50-100).\n";
        maskInfo += "⚪ **Cloth Masks**: Minimal protection, mainly for large particles.\n\n";
        maskInfo += "**When to wear**:\n";
        maskInfo += "• AQI 100-150: Sensitive groups should wear N95\n";
        maskInfo += "• AQI 150+: Everyone should wear N95 or better\n";
        maskInfo += "• AQI 200+: Essential to wear N95, limit outdoor time\n\n";
        maskInfo += "Make sure your mask fits snugly for best protection!";
        return maskInfo;
    }

    // Health risks
    if (lowerMsg.match(/(risk|danger|harmful|safe|dangerous|health|sick|illness|symptoms|effect)/)) {
        let riskInfo = "Health risks from air pollution depend on:\n\n";
        riskInfo += "1. **AQI Level**: Higher AQI = higher risk\n";
        riskInfo += "2. **Your Sensitivity**:\n";
        riskInfo += "   • Children & elderly are more vulnerable\n";
        riskInfo += "   • People with asthma, heart disease, or respiratory conditions\n";
        riskInfo += "   • Pregnant women\n\n";
        riskInfo += "**Common Symptoms**:\n";
        riskInfo += "• Eye, nose, and throat irritation\n";
        riskInfo += "• Coughing, wheezing, shortness of breath\n";
        riskInfo += "• Worsening of existing conditions\n";
        riskInfo += "• Increased risk of heart attacks\n\n";
        riskInfo += "Use our Risk Meter tool to calculate your personal risk score!";
        return riskInfo;
    }

    // Indoor air quality
    if (lowerMsg.match(/(indoor|inside|home|house|room|air purifier|filter|ventilation)/)) {
        let indoorInfo = "Improving indoor air quality:\n\n";
        indoorInfo += "✅ **Air Purifiers**: Use HEPA filters, especially in bedrooms\n";
        indoorInfo += "✅ **Keep Windows Closed**: On high AQI days (150+)\n";
        indoorInfo += "✅ **Ventilation**: Open windows when AQI is low (<100)\n";
        indoorInfo += "✅ **Plants**: Some plants help filter air (peace lily, spider plant)\n";
        indoorInfo += "✅ **Avoid Indoor Pollution**: Don't smoke, reduce cooking fumes\n";
        indoorInfo += "✅ **Clean Regularly**: Dust and vacuum to reduce particles\n\n";
        indoorInfo += "Indoor air can be 2-5x worse than outdoor if not managed properly!";
        return indoorInfo;
    }

    // Recommendations
    if (lowerMsg.match(/(recommend|suggest|advice|what should|what to do|precautions|tips)/)) {
        try {
            const city = context.lastCity || 'pune';
            const airData = await airQualityService.getAirQuality(city);
            const category = getAQICategory(airData.aqi);
            
            let recommendations = `Based on current AQI of ${airData.aqi}:\n\n`;
            
            if (airData.aqi <= 50) {
                recommendations += "✅ Air quality is good! You can:\n";
                recommendations += "• Enjoy outdoor activities\n";
                recommendations += "• Open windows for ventilation\n";
                recommendations += "• No mask needed for most people\n";
            } else if (airData.aqi <= 100) {
                recommendations += "⚠️ Moderate air quality:\n";
                recommendations += "• Sensitive groups should limit outdoor activities\n";
                recommendations += "• Consider wearing a mask if you're sensitive\n";
                recommendations += "• Outdoor activities are generally OK\n";
            } else if (airData.aqi <= 150) {
                recommendations += "🔶 Unhealthy for sensitive groups:\n";
                recommendations += "• Sensitive groups should wear N95 masks\n";
                recommendations += "• Limit outdoor exercise\n";
                recommendations += "• Keep windows closed\n";
            } else if (airData.aqi <= 200) {
                recommendations += "🔴 Unhealthy air quality:\n";
                recommendations += "• Everyone should wear N95 masks outdoors\n";
                recommendations += "• Avoid outdoor activities\n";
                recommendations += "• Use air purifiers indoors\n";
                recommendations += "• Keep windows and doors closed\n";
            } else {
                recommendations += "🟣 Very Unhealthy to Hazardous:\n";
                recommendations += "• Stay indoors as much as possible\n";
                recommendations += "• Wear N95 masks if you must go out\n";
                recommendations += "• Use air purifiers with HEPA filters\n";
                recommendations += "• Avoid all outdoor exercise\n";
                recommendations += "• Consider relocating if possible\n";
            }
            
            return recommendations;
        } catch (error) {
            return "I can provide general recommendations:\n\n" +
                   "• Check current AQI before going outside\n" +
                   "• Wear N95 masks when AQI > 150\n" +
                   "• Use air purifiers indoors\n" +
                   "• Limit outdoor activities on high pollution days\n" +
                   "• Keep windows closed when AQI is high";
        }
    }

    // City-specific queries
    const cityMatch = lowerMsg.match(/(pune|mumbai|delhi|bangalore|chennai|hyderabad|kolkata|city)/);
    if (cityMatch) {
        const city = cityMatch[1] === 'city' ? (context.lastCity || 'pune') : cityMatch[1];
        context.lastCity = city;
        try {
            const airData = await airQualityService.getAirQuality(city);
            const category = getAQICategory(airData.aqi);
            return `Air Quality in ${city.charAt(0).toUpperCase() + city.slice(1)}:\n\n` +
                   `AQI: ${airData.aqi} (${category.level})\n` +
                   `PM2.5: ${airData.pm25} μg/m³\n` +
                   `PM10: ${airData.pm10} μg/m³\n\n` +
                   `${category.description}.`;
        } catch (error) {
            return `I'm having trouble fetching data for ${city}. Please try again.`;
        }
    }

    // Help
    if (lowerMsg.match(/(help|what can you|what do you|capabilities|features)/)) {
        return "I can help you with:\n\n" +
               "🌬️ **Air Quality**: Current AQI, PM2.5, PM10 levels\n" +
               "🏥 **Health**: Risks, symptoms, recommendations\n" +
               "😷 **Masks**: Types, when to wear, effectiveness\n" +
               "🏠 **Indoor Air**: Tips for improving indoor air quality\n" +
               "📊 **Trends**: Air quality trends and forecasts\n" +
               "💡 **Recommendations**: Personalized advice based on AQI\n\n" +
               "Just ask me anything about air quality and health!";
    }

    // Default response with suggestions
    return "I understand you're asking about air quality. I can help with:\n\n" +
           "• Current air quality and AQI\n" +
           "• Health risks and recommendations\n" +
           "• Mask guidance (N95, etc.)\n" +
           "• Indoor air quality tips\n" +
           "• City-specific air quality data\n\n" +
           "Try asking:\n" +
           "• \"What's the current AQI?\"\n" +
           "• \"Should I wear a mask?\"\n" +
           "• \"What are the health risks?\"\n" +
           "• \"How can I improve indoor air?\"";
}

exports.handleChat = async (req, res) => {
    try {
        const { message, sessionId } = req.body;
        
        if (!message || typeof message !== 'string' || message.trim().length === 0) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Get or create conversation context
        const sessionKey = sessionId || 'default';
        let context = conversationContext.get(sessionKey) || {
            lastCity: 'pune',
            messageHistory: []
        };

        // Try AI response first if API key is available, otherwise use rule-based
        let reply;
        if (USE_AI) {
            const aiReply = await getAIResponse(message, context);
            if (aiReply) {
                reply = aiReply;
            } else {
                // Fall back to rule-based if AI fails
                reply = await generateResponse(message, context);
            }
        } else {
            // Use rule-based responses
            reply = await generateResponse(message, context);
        }

        // Update context
        context.messageHistory.push({ 
            user: message, 
            bot: reply, 
            timestamp: new Date() 
        });
        
        // Keep only last 10 messages in history
        if (context.messageHistory.length > 10) {
            context.messageHistory = context.messageHistory.slice(-10);
        }
        
        conversationContext.set(sessionKey, context);

        res.json({ 
            reply,
            sessionId: sessionKey,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Chat Error:', error);
        res.status(500).json({ 
            error: 'Failed to process chat message',
            reply: "I'm experiencing technical difficulties. Please try again in a moment."
        });
    }
};
