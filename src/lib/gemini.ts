import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeSentiment(news: any[]) {
  const headlines = news.map(n => n.title).join("\n");
  const prompt = `Analyze the typical market sentiment for Amazon.com, Inc. (AMZN) based on these recent headlines. 
  Return a JSON object with:
  - score: a number from -1 (extremely bearish) to 1 (extremely bullish)
  - summary: a 1-sentence summary of the prevailing theme
  - keyPoints: array of 3 strings highlighting the most impactful news.
  
  Headlines:
  ${headlines}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Sentiment analysis failed:", error);
    return { score: 0, summary: "Analysis unavailable", keyPoints: [] };
  }
}

export async function generatePriceForecast(historicalData: any[]) {
  const dataString = historicalData.slice(-30).map(d => `${d.date}: ${d.close}`).join("\n");
  const prompt = `Act as a senior quantitative analyst for Amazon. Given the following historical closing prices for AMZN over the last 30 trading days:
  ${dataString}
  
  Predict the next 14 days of price action. 
  Return a JSON object with an array 'forecast' containing objects with 'date' and 'predictedPrice'. 
  Also include a 'confidence' score (0 to 1) and 'rationale' (short explanation).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Forecasting failed:", error);
    return { forecast: [], confidence: 0, rationale: "Forecast unavailable" };
  }
}
