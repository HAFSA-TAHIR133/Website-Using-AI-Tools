import { GoogleGenAI, Type } from "@google/genai";
import { DRAMAS, type Drama } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getRecommendations(viewedIds: string[]): Promise<Drama[]> {
  if (viewedIds.length === 0) {
    // Return some popular ones if no history
    return DRAMAS.slice(0, 4);
  }

  const viewedDramas = DRAMAS.filter(d => viewedIds.includes(d.id));
  const otherDramas = DRAMAS.filter(d => !viewedIds.includes(d.id));

  const prompt = `
    Based on the following Korean dramas the user has watched:
    ${viewedDramas.map(d => `- ${d.title} (Genres: ${d.genres.join(", ")})`).join("\n")}

    Recommend the best 4 dramas from this available list that they haven't seen yet:
    ${otherDramas.map(d => `- ${d.id}: ${d.title} (Genres: ${d.genres.join(", ")})`).join("\n")}

    Return only the IDs of the recommended dramas.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const recommendedIds = JSON.parse(response.text || "[]") as string[];
    const recommendations = DRAMAS.filter(d => recommendedIds.includes(d.id));

    // Fallback if AI fails or returns weird IDs
    if (recommendations.length === 0) {
      return otherDramas.slice(0, 4);
    }

    return recommendations;
  } catch (error) {
    console.error("Failed to get recommendations:", error);
    return otherDramas.slice(0, 4);
  }
}
