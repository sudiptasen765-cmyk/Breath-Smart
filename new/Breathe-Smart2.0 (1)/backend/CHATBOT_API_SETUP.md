# Chatbot API Key Setup Guide

## How to Add Chatbot API Key

The chatbot can work in two modes:
1. **Rule-based mode** (default) - Works without any API key, uses intelligent pattern matching
2. **AI-powered mode** (optional) - Uses FastRouter with Claude Sonnet 4 for more natural, conversational responses

### Option 1: Use Rule-Based Chatbot (No API Key Needed)
The chatbot works perfectly fine without an API key using intelligent rule-based responses. This is the default mode.

### Option 2: Enable AI-Powered Chatbot (Optional)

To enable AI-powered responses using FastRouter (Claude Sonnet 4):

#### Step 1: Get Your FastRouter API Key
You should already have your FastRouter API key. It looks like:
```
sk-v1-fc9c76aca090d1751edbab3dfcde75d5eebd70536e52d5a8e3265f1cd54c7aa3
```

#### Step 2: Add to .env File

Open the `.env` file in: `Breathe-Smart2.0 (1)/backend/.env`

Add this line (or update if it exists):
```env
CHATBOT_API_KEY=sk-v1-fc9c76aca090d1751edbab3dfcde75d5eebd70536e52d5a8e3265f1cd54c7aa3
```

**Complete .env file should look like:**
```env
PORT=3000
MONGO_URI=your_mongodb_uri
AIR_QUALITY_API_KEY=cab786dd7470f7f3fc54edc4ffa8a4d1e5235e44
CHATBOT_API_KEY=sk-v1-fc9c76aca090d1751edbab3dfcde75d5eebd70536e52d5a8e3265f1cd54c7aa3
NODE_ENV=development
USE_MOCK_DB=false
```

**Note:** You can also use `FASTROUTER_API_KEY` instead of `CHATBOT_API_KEY` - both work!

#### Step 3: Restart Backend Server

After adding the API key, restart your backend server:
```bash
cd "Breathe-Smart2.0 (1)/backend"
npm start
```

### How It Works

- **With Chatbot API Key**: The chatbot uses Claude Sonnet 4 via FastRouter for natural, conversational responses while still having access to air quality data
- **Without Chatbot API Key**: The chatbot uses intelligent rule-based responses (still very capable!)

### Current .env File Location

Your `.env` file is located at:
```
Breathe-Smart2.0 (1)/backend/.env
```

### Notes

- The chatbot automatically falls back to rule-based mode if:
  - No chatbot API key is provided
  - The API key is invalid
  - The FastRouter API is unavailable
  
- FastRouter API usage may incur costs (check FastRouter pricing)
- The rule-based chatbot is free and works great for most use cases!

### Testing

After setup, test the chatbot:
- **With AI**: Responses will be more natural and conversational using Claude Sonnet 4
- **Without AI**: Responses will be structured and informative

Both modes work perfectly! The AI mode just provides more natural conversation flow.
