# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.




BreatheSmart
Problem Statement - Urban air quality changes hourly, but people—especially children, elderly, and those with respiratory conditions—lack personalized, real-time guidance on how air pollution affects their daily activities.

Users & Context
-Urban residents in polluted cities
-Children, elderly individuals, and people with asthma or allergies
-Fitness enthusiasts and outdoor commuters
-Anyone needing quick, actionable air-quality guidance
-Used in daily decision-making: outdoor activity, exercise intensity, and breathing health.

Solution Overview
-BreatheSmart is a full-stack, ML-powered air-quality assistant that combines:
-Live AQI anchored to real sensor data
-Hourly ML forecasts trained on historical pollution trends
-Sensitivity profiling (age, health condition, activity type)
-Context-aware recommendations (safe / caution / avoid)
-Guided breathing & health timers
-Built-in chatbot to answer user questions safely and clearly
-The first graph point reflects live AQI, and future points are model-predicted, ensuring transparency and trust.

Setup & Run

Backend
cd backend
npm install
npm run dev

Frontend
cd frontend
npm install
npm run dev


Ensure .env contains: VITE_API_URL=http://localhost:3000/api

Models & Data

Data Sources
-Government & public AQI datasets (hourly PM2.5, PM10)
-Historical pollution data (2024–2025)
-Real-time AQI APIs

ML Models
-Time-series regression model for short-term AQI forecasting
-Trained on 8,000+ hourly datapoints
-Predicts near-future AQI while anchoring to live values

Licensing
-All datasets used are publicly available or used under fair research use.

Evaluation & Guardrails
-Live AQI always overrides forecast at the current hour
-Sensitivity logic combines age + health + activity intensity
-No medical diagnosis or prescriptions are generated

Chatbot responses are constrained to:
-Air-quality education
-Preventive guidance
-Safe breathing practices
-Bias & hallucination mitigations:

Rule-based safety thresholds

-Explicit fallback states (safe / caution / avoid)
-No speculative health claims
-Known Limitations & Risks
-AQI forecasts are short-term, not long-range predictions
-Indoor air quality is not directly measured
-Sensitivity scoring is heuristic-based, not clinical
-API downtime may temporarily trigger fallback data

Team

Vaibhav Gaikwad

-Frontend logic
-UI/UX design
-ML forecasting

📧 Contact: 
Gmail:vaibhavgaikwadat2006@gmail.com
LinkedIn:https://www.linkedin.com/in/vaibhav-gaikwad-7989b435b/
GitHub:https://github.com/VaibhavGaikwad6
Mobile No.:7620349556

Sudipta Sen
-Backend architecture & APIs
-Data processing & integration
-Model training

📧 Contact: 
Gmail:sudiptasen876@gmail.com
LinkedIn:https://www.linkedin.com/in/sudipta-sen-a909312a6/
GitHub:https://github.com/sudiptasen765-cmyk
Mobile No.: 9315133928


Impact
-BreatheSmart turns raw AQI numbers into human-centered decisions, helping users protect their lungs, plan safer activities, and build healthier daily habits.