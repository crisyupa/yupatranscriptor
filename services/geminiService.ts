import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const MODEL_NAME = 'gemini-2.5-flash';

// Helper to get the client instance safely at runtime
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Transcribes audio or video file using Gemini
 */
export const transcribeMedia = async (
  base64Data: string,
  mimeType: string,
  onChunk: (text: string) => void
): Promise<void> => {
  
  try {
    const ai = getAiClient();
    
    const responseStream = await ai.models.generateContentStream({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            { 
              text: "Please provide a highly accurate, verbatim transcription of the audio in this file. Identify different speakers if possible (e.g., 'Speaker 1:', 'Speaker 2:'). Format the output cleanly with paragraphs. Do not add any introductory or concluding remarks, just the transcription." 
            }
          ]
        }
      ],
      config: {
        temperature: 0.3,
      }
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Gemini Transcription Error:", error);
    throw error;
  }
};

/**
 * Extracts text from an image (OCR)
 */
export const extractTextFromImage = async (
  base64Data: string,
  mimeType: string
): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            {
              text: "Act as a powerful OCR engine. Extract ALL text visible in this image verbatim. Preserve the original layout/structure where possible. If there is no text, say 'No text detected'. Do not add markdown code blocks or explanations, just the raw extracted text."
            }
          ]
        }
      ]
    });

    return response.text || "No text detected.";
  } catch (error) {
    console.error("Gemini OCR Error:", error);
    throw new Error("Failed to extract text from image.");
  }
};

/**
 * Corrects spelling and grammar strictly
 */
export const correctSpelling = async (text: string): Promise<string> => {
  if (!text.trim()) return "";
  
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            { text: `Act as a professional proofreader. Strictly correct the spelling, grammar, punctuation, and accentuation (tildes) of the following text. 
            
            Rules:
            1. Fix all missing or incorrect accents (tildes).
            2. Correct all punctuation errors (commas, periods, semicolons, question marks).
            3. Fix any orthography errors.
            4. Maintain the original tone and language.
            5. Do NOT output explanations or conversational filler, only the corrected text.

            Input Text:
            ${text}` }
          ]
        }
      ]
    });

    return response.text || text;
  } catch (error) {
    console.error("Gemini Spellcheck Error:", error);
    throw new Error("Failed to correct text.");
  }
};

/**
 * Formats text to APA 7th edition style
 */
export const formatToAPA = async (text: string): Promise<string> => {
  if (!text.trim()) return "";
  
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            { text: `Act as an academic editor expert in APA Style (7th Edition).
            Analyze and rewrite the following text:
            1. If it is a paragraph, improve the academic tone (clarity, conciseness, unbiased language, third person).
            2. If it contains citations, ensure they follow the (Author, Year) format.
            3. If it looks like a list of references, format them strictly according to APA 7 rules (punctuation, italics, order).
            4. Do NOT output markdown code blocks. Output ONLY the raw revised text.

            Input Text:
            ${text}` }
          ]
        }
      ]
    });

    return response.text || text;
  } catch (error) {
    console.error("Gemini APA Error:", error);
    throw new Error("Failed to format to APA style.");
  }
};

/**
 * Sends a chat message with history
 */
export const sendChatMessage = async (history: Message[]): Promise<string> => {
  try {
    const ai = getAiClient();
    
    // Map internal Message format to Gemini Content format
    const contents = history.map(msg => ({
      role: msg.role,
      parts: [
        ...(msg.attachments?.map(att => ({
          inlineData: {
            mimeType: att.mimeType,
            data: att.data
          }
        })) || []),
        { text: msg.text }
      ]
    }));

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contents
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw new Error("Failed to process chat message.");
  }
};
