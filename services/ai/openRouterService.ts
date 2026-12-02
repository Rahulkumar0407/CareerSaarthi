/**
 * OpenRouter AI Service
 * Calls the same-origin Next.js API proxy (/api/ai/generate) instead of
 * OpenRouter directly, so the OpenRouter API key never ships to the browser.
 */

import { api } from "@/api/client";

export type AIFeatureType = "chat" | "resume" | "linkedin" | "explorer" | "interview";

export async function generateAIResponse(
  prompt: string,
  systemPrompt = "",
  featureType: AIFeatureType = "chat",
): Promise<string> {
  try {
    const { content } = await api.post<{ content: string }>("/api/ai/generate", {
      prompt,
      systemPrompt,
      featureType,
    });
    return content;
  } catch (error) {
    console.error(
      `[OpenRouter Service] Failed to generate response for ${featureType}:`,
      error,
    );
    throw error;
  }
}
