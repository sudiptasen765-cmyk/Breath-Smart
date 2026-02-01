# API Key Setup Guide

## How to Set Up the Air Quality API Key

### Step 1: Get Your API Key

1. Visit [WAQI (World Air Quality Index) API](https://aqicn.org/api/)
2. Sign up for a free account
3. Get your API token from the dashboard

### Step 2: Create .env File

Create a `.env` file in the `backend` directory (same level as `package.json`) with the following content:

```env
AIR_QUALITY_API_KEY=your_actual_api_key_here
PORT=3000
NODE_ENV=development
```

### Step 3: Replace the API Key

Replace `your_actual_api_key_here` with your actual API key from WAQI.

**Example:**
```env
AIR_QUALITY_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
PORT=3000
NODE_ENV=development
```

### Step 4: Verify Setup

1. Make sure the `.env` file is in: `Breathe-Smart2.0 (1)/backend/.env`
2. Restart your backend server
3. The chatbot will now use real air quality data

### Note

- The chatbot will work without an API key (using mock data), but for real-time data, you need the API key
- Never commit your `.env` file to version control
- The `.env` file should already be in `.gitignore`

### Testing

After setting up, test the chatbot by asking:
- "What's the current AQI?"
- "What's the air quality in Pune?"

If you see real data, the API key is working correctly!
