import { GoogleGenAI } from "@google/genai";
import { Tick, Strategy } from "../types";

// Initialize the API client
// In a real app, ensure VITE_GEMINI_API_KEY is set.
// Here we assume the environment provides it.
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });

export const analyzeMarketSentiment = async (ticks: Tick[], symbol: string): Promise<string> => {
  try {
    if (!import.meta.env.VITE_GEMINI_API_KEY) return "API Key missing for AI analysis.";

    // Sample the last 20 ticks to avoid token limits and reduce latency
    const recentTicks = ticks.slice(-20);
    const dataStr = recentTicks.map(t => `Time:${t.timestamp}, Price:${t.price}, Qty:${t.quantity}`).join('\n');

    const prompt = `
      Act as a High-Frequency Trading analyst. 
      Analyze the following recent tick data for ${symbol}.
      Identify any micro-trends, liquidity gaps, or potential volatility spikes.
      Keep the response concise (under 50 words) and actionable.
      
      Data:
      ${dataStr}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to analyze market data at this time.";
  }
};

export const optimizeStrategyCode = async (strategyName: string, codeSnippet: string): Promise<string> => {
  try {
    if (!import.meta.env.VITE_GEMINI_API_KEY) return "API Key missing.";

    const prompt = `
      You are an expert Low-Latency C++/Rust engineer for HFT systems.
      Review the following strategy code snippet for '${strategyName}'.
      Suggest optimizations for CPU cache locality, branch prediction, or memory safety.
      
      Code:
      \`\`\`
      ${codeSnippet}
      \`\`\`
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // Flash is suitable for code reasoning
      contents: prompt,
    });

    return response.text || "No optimization suggestions found.";
  } catch (error) {
    console.error("Gemini Code Analysis Error:", error);
    return "Error analyzing code.";
  }
};

export const generateStrategy = async (promptText: string, language: 'Python' | 'Rust'): Promise<string> => {
    try {
      if (!import.meta.env.VITE_GEMINI_API_KEY) return "API Key missing.";

      const systemPrompt = `
        You are an expert High-Frequency Trading System Architect.
        Generate a production-ready ${language} strategy based on the user's description.
        Include comments explaining the logic.
        Focus on low latency and safety.
        Return ONLY the code block, no markdown formatting like \`\`\`.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemPrompt}\n\nUser Request: ${promptText}`,
      });

      let code = response.text || "// No code generated.";

      // Cleanup markdown if present
      code = code.replace(/```(python|rust|cpp)?/g, '').replace(/```/g, '');

      return code.trim();
    } catch (error) {
      console.error("Gemini Strategy Generation Error:", error);
      return `// Error generating strategy: ${error}`;
    }
  };

export interface VoiceCommand {
    action: 'BUY' | 'SELL' | 'CANCEL' | 'STATUS' | 'UNKNOWN';
    symbol?: string;
    quantity?: number;
    description: string;
}

export const parseVoiceCommand = async (transcript: string): Promise<VoiceCommand> => {
    try {
        if (!import.meta.env.VITE_GEMINI_API_KEY) return { action: 'UNKNOWN', description: "API Key missing." };

        const prompt = `
            You are a trading voice assistant. Parse the following voice command into a structured JSON object.
            Command: "${transcript}"

            Return ONLY a JSON object with these fields:
            - action: "BUY", "SELL", "CANCEL", "STATUS", or "UNKNOWN"
            - symbol: The trading pair (e.g., BTCUSDT, ETHUSDT). Default to "BTCUSDT" if implied.
            - quantity: The amount (number). If not specified, null.
            - description: A short confirmation message.

            Example:
            {"action": "BUY", "symbol": "BTCUSDT", "quantity": 100, "description": "Buying 100 BTCUSDT"}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const text = response.text || "{}";
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr) as VoiceCommand;

    } catch (error) {
        console.error("Gemini Voice Parse Error:", error);
        return { action: 'UNKNOWN', description: "Failed to process voice command." };
    }
};
