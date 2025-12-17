import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MODELS, STICKER_PROMPT_PREFIX } from "../constants";

// Ensure API Key is present
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export const generateSticker = async (
  base64Image: string,
  mimeType: string,
  userPrompt: string
): Promise<string> => {
  try {
    const fullPrompt = `${STICKER_PROMPT_PREFIX} ${userPrompt}`;
    
    const response = await ai.models.generateContent({
      model: MODELS.STICKER_GEN,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: fullPrompt,
          },
        ],
      },
      // Using Image Generation config if needed, though default usually works for flash-image
      // We rely on the model interpreting the prompt to generate an image.
    });

    return extractImageFromResponse(response);
  } catch (error) {
    console.error("Error generating sticker:", error);
    throw error;
  }
};

export const editImage = async (
  base64Image: string,
  mimeType: string,
  editPrompt: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODELS.IMAGE_EDIT,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: editPrompt,
          },
        ],
      },
    });

    return extractImageFromResponse(response);
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};

export const sendChatMessage = async (
  message: string,
  history: { role: 'user' | 'model'; text: string }[]
): Promise<string> => {
  try {
    // gemini-3-pro-preview is best for complex text tasks/chat
    const chat = ai.chats.create({
      model: MODELS.CHAT,
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }],
      })),
      config: {
        systemInstruction: "You are Stickify, a helpful, creative, and enthusiastic AI assistant for a sticker making app. Help users come up with sticker ideas, describe art styles, or troubleshoot.",
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Error in chat:", error);
    throw error;
  }
};

// Helper to extract image data from the response parts
const extractImageFromResponse = (response: GenerateContentResponse): string => {
  const parts = response.candidates?.[0]?.content?.parts;
  if (!parts) {
    throw new Error("No content generated");
  }

  for (const part of parts) {
    if (part.inlineData && part.inlineData.data) {
      return part.inlineData.data;
    }
  }

  // Fallback: Check if there's text saying it couldn't generate, or throw
  const textPart = parts.find(p => p.text);
  if (textPart) {
     throw new Error(`Model returned text instead of image: ${textPart.text}`);
  }

  throw new Error("No image data found in response");
};
