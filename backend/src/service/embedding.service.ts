
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Gemini free tier: keep requests below 100 per minute.
const MIN_REQUEST_INTERVAL = 650;

let lastRequestTime = 0;

const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const waitForRateLimit = async (): Promise<void> => {
  const elapsed = Date.now() - lastRequestTime;
  const remaining = MIN_REQUEST_INTERVAL - elapsed;

  if (remaining > 0) {
    await sleep(remaining);
  }

  lastRequestTime = Date.now();
};

const getRetryDelay = (error: unknown): number => {
  const message =
    error instanceof Error ? error.message : String(error);

  // Extract Gemini's suggested retry duration.
  const match = message.match(/retry in ([\d.]+)s/i);

  if (match) {
    return Math.ceil(Number(match[1]) * 1000) + 1000;
  }

  // Fallback exponential backoff.
  return 40000;
};

const isRateLimitError = (error: unknown): boolean => {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error
  ) {
    return (error as { status?: number }).status === 429;
  }

  return String(error).includes("429");
};

export const generateEmbedding = async (
  text: string
): Promise<number[]> => {
  const maxRetries = 5;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await waitForRateLimit();

      const response = await ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: text,
        config: {
          outputDimensionality: 1536,
        },
      });

      const embedding = response.embeddings?.[0]?.values;

      if (!embedding) {
        throw new Error("Failed to generate embedding");
      }

      return embedding;
    } catch (error) {
      if (!isRateLimitError(error) || attempt === maxRetries) {
        throw error;
      }

      const delay = getRetryDelay(error);

      console.log(
        `Gemini rate limit reached. Retrying in ${Math.ceil(
          delay / 1000
        )} seconds... (Attempt ${attempt + 1}/${maxRetries})`
      );

      await sleep(delay);
    }
  }

  throw new Error("Embedding generation failed after retries");
};
