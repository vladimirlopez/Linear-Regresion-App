import { GoogleGenAI } from "@google/genai";
import { Point, RegressionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMathExplanation = async (points: Point[], result: RegressionResult): Promise<string> => {
  try {
    const prompt = `
      I am running a linear regression simulation.
      Data points: ${JSON.stringify(points.map(p => `(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`))}.
      Result: Slope (m) = ${result.slope.toFixed(3)}, Y-Intercept (b) = ${result.intercept.toFixed(3)}, R² = ${result.rSquared.toFixed(3)}.
      
      Please explain briefly (2-3 sentences) what this specific slope means in plain English (e.g., "For every 1 unit increase in X...").
      Then, provide a brief comment on the strength of the fit based on the R² value.
      Keep it educational and encouraging.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Unable to generate explanation.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI explanation currently unavailable.";
  }
};

export const generateGameScenario = async (): Promise<any> => {
  try {
    const prompt = `
      Generate a fun, realistic scenario for a linear regression game.
      Return ONLY a valid JSON object with these fields:
      - title (string): Short title (e.g., "Ice Cream vs. Temperature")
      - xLabel (string): Label for X axis
      - yLabel (string): Label for Y axis
      - description (string): A one-sentence context.
      
      Do not include markdown code blocks. Just the JSON string.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text.trim().replace(/```json/g, '').replace(/```/g, '');
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      title: "Random Data",
      xLabel: "Variable X",
      yLabel: "Variable Y",
      description: "Find the line of best fit for this dataset."
    };
  }
};
