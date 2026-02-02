
import { GoogleGenAI, Type } from "@google/genai";

// Fix: Strictly follow initialization guidelines for GoogleGenAI
const getAI = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const analyzeColorFromImage = async (base64Image: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: "Identify the top 3 most dominant and distinct colors in this image. For each color, provide a descriptive name, its hex code, and its RGB values. Return a JSON array of objects." }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            hex: { type: Type.STRING },
            name: { type: Type.STRING },
            rgb: { type: Type.STRING }
          },
          // Fix: Use propertyOrdering as specified in guidelines
          propertyOrdering: ["hex", "name", "rgb"]
        }
      }
    }
  });

  // Fix: Use the .text property directly and trim whitespace as per guidelines
  const jsonStr = response.text?.trim() || '[]';
  return JSON.parse(jsonStr);
};

export const visualizeColorInSpace = async (colorName: string, hex: string, spaceType: string) => {
  const ai = getAI();
  const prompt = `A professional, architectural photograph of a high-end ${spaceType} where the main walls are painted in a beautiful ${colorName} color (Hex code: ${hex}). The space features elegant, modern furniture, soft natural lighting from large windows, and sophisticated interior design. The vibe is premium and aspirational.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "3:4"
      }
    }
  });

  // Fix: Safely iterate through candidates and parts to find the generated image
  if (response.candidates && response.candidates[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  return null;
};

export const editImagePrompt = async (base64Image: string, prompt: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/png' } },
        { text: prompt }
      ]
    }
  });

  // Fix: Safely iterate through parts to extract the edited image
  if (response.candidates && response.candidates[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  return null;
};
