# AmzPulse: Financial Intelligence Suite

**AmzPulse** is a high-frequency financial intelligence terminal designed specifically for monitoring and forecasting the market performance of Amazon (NASDAQ:AMZN). It bridges the gap between raw quantitative data and qualitative market sentiment using modern AI models.

## 🎯 Project Aim
The primary objective of AmzPulse is to provide a "unified neural interface" for investors. Instead of manually correlating news headlines with price charts, the platform automates this by:
1.  **Synthesizing Real-Time Data**: Aggregating live stock ticks, fundamentals, and global news streams.
2.  **Neural Forecasting**: Using Large Language Models (LLMs) to predict price movements based on complex pattern recognition that standard technical analysis often misses.
3.  **Sentiment Quantification**: Converting "market chatter" into actionable numerical scores.

## 🏗 Pipeline & Workflow

The application follows a specialized full-stack pipeline:

1.  **Data Extraction Layer**: The backend (`server.ts`) utilizes the `yahoo-finance2` engine to poll the NASDAQ Global Select Market for current price sequence data and historical candles.
2.  **API Gateway**: An Express server acts as a proxy, handling caching and structuring the raw financial data for frontend consumption.
3.  **Intelligence Layer (Gemini AI)**: 
    *   **Sentiment Engine**: Analyzes real-world news items to identify catalysts (bullish/bearish signals).
    *   **Prophet Model (LSTM Simulation)**: Processes the last 6 months of historical data to generate a 14-day price projection with associated confidence intervals.
4.  **Visualization Layer**: React components utilize `recharts` for spectral analysis (Area Charts) and `motion` for fluid state transitions, ensuring a responsive "terminal-like" experience.

## 🛠 Tech Stack

-   **Frontend**: React 18, Vite, TypeScript.
-   **Styling**: Tailwind CSS (Amazon Brand Palette: #FF9900, #232F3E).
-   **Animations**: Motion (framer-motion).
-   **Backend**: Node.js, Express.
-   **Data Provider**: Yahoo Finance API (`yahoo-finance2`).
-   **AI Engine**: Google Gemini Pro (via `@google/genai`).
-   **Charts**: Recharts.
-   **Icons**: Lucide React.

## 📈 Forecasting & Impact

### What is it forecasting?
AmzPulse forecasts the **Closing Price** of AMZN for a sliding 14-day window. Unlike traditional linear regressions, it considers:
-   **Market Volatility**: The relationship between trading volume and price delta.
-   **Qualitative Shifting**: How sentiment scores from AWS-specific news or logistics updates impact the likely valuation trajectory.

### Accuracy & Logic
The system uses the **Zero-Shot Pattern Recognition** capabilities of Gemini to identify support and resistance levels from numerical sequences. It provides a "Confidence Delta" (expressed in percentage) to help users understand the reliability of the current neural convergence.

### Market Impact
By automating the "Sentiment + Sequence" analysis, AmzPulse effectively reduces the cognitive load on analysts, allowing for faster decision-making in high-volatility environments. It turns fragmented data points into a cohesive narrative.

---
*Developed for Google AI Studio Build.*
