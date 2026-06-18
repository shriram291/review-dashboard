import { GoogleGenerativeAI } from "@google/generative-ai";

type Sentiment = "positive" | "negative" | "neutral";

export interface SentimentResult {
  id: string;
  sentiment: Sentiment;
}

export interface AnalysisProgress {
  results: SentimentResult[];
  errors: number;
  rateLimited: boolean;
}

const VALID_SENTIMENTS = new Set<Sentiment>(["positive", "negative", "neutral"]);
const MAX_RETRIES = 2;

function getGeminiClient(): GoogleGenerativeAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your-gemini-api-key-here") {
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
}

export function isGeminiConfigured(): boolean {
  return getGeminiClient() !== null;
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callWithRetry(
  fn: () => Promise<string>,
  retries = MAX_RETRIES
): Promise<string> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error ? error.message : String(error);
      const isRateLimit = errMsg.includes("429") || errMsg.includes("quota");

      if (isRateLimit && attempt < retries) {
        const delay = Math.pow(2, attempt + 1) * 5000;
        console.log(`Rate limited, retrying in ${delay / 1000}s (attempt ${attempt + 1}/${retries})...`);
        await sleep(delay);
        continue;
      }
      throw error;
    }
  }
  throw new Error("Max retries exceeded");
}

export async function analyzeSentiments(
  reviews: { id: string; title: string; body: string }[]
): Promise<AnalysisProgress> {
  const client = getGeminiClient();
  if (!client) {
    throw new Error(
      "Gemini API key not configured. Set GEMINI_API_KEY in your .env file."
    );
  }

  const model = client.getGenerativeModel({ model: "gemini-2.0-flash" });
  const progress: AnalysisProgress = { results: [], errors: 0, rateLimited: false };

  // Smaller batches (5) with longer delays to respect free tier limits
  const batchSize = 5;

  for (let i = 0; i < reviews.length; i += batchSize) {
    const batch = reviews.slice(i, i + batchSize);

    const reviewsText = batch
      .map(
        (r, idx) =>
          `Review ${idx + 1} (ID: ${r.id}):\nTitle: ${r.title}\nBody: ${r.body}`
      )
      .join("\n\n---\n\n");

    const prompt = `Classify the sentiment of each product review below as exactly one of: positive, negative, or neutral.

Return ONLY a JSON array with objects containing "id" and "sentiment" fields. No other text.

Example output: [{"id": "abc123", "sentiment": "positive"}, {"id": "def456", "sentiment": "negative"}]

Reviews:

${reviewsText}`;

    try {
      const text = await callWithRetry(async () => {
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
      });

      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        console.error("Failed to parse Gemini response:", text);
        progress.errors += batch.length;
        continue;
      }

      const parsed = JSON.parse(jsonMatch[0]) as {
        id: string;
        sentiment: string;
      }[];

      for (const item of parsed) {
        const sentiment = item.sentiment.toLowerCase() as Sentiment;
        if (VALID_SENTIMENTS.has(sentiment)) {
          progress.results.push({ id: item.id, sentiment });
        }
      }
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      const isRateLimit = errMsg.includes("429") || errMsg.includes("quota");

      if (isRateLimit) {
        progress.rateLimited = true;
        console.error(`Rate limited at batch ${i}, stopping further requests.`);
        break;
      }

      console.error(`Gemini batch error (batch starting at ${i}):`, error);
      progress.errors += batch.length;
    }

    // 3s delay between batches for free tier (15 RPM limit)
    if (i + batchSize < reviews.length) {
      await sleep(3000);
    }
  }

  return progress;
}
