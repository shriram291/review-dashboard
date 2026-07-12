import { ChatDeepSeek } from "@langchain/deepseek";
import { Annotation, StateGraph } from "@langchain/langgraph";

export const deepseek_v4_flash = new ChatDeepSeek({
  model: "deepseek-v4-flash",
  apiKey: process.env.DEEPSEEK_API_KEY || "dummy-key",
});

const allowedTags = [
  "accuracy",
  "setup",
  "battery",
  "app-connectivity",
  "price",
  "hardware",
  "software",
];

// Define State Annotation using Annotation.Root
const ReviewState = Annotation.Root({
  text: Annotation<string>(),
  sentiment: Annotation<string>(),
  tags: Annotation<string[]>(),
  error: Annotation<string>({
    reducer: (_, y) => y,
    default: () => "",
  }),
  attempts: Annotation<number>({
    reducer: (_, y) => y,
    default: () => 0,
  }),
});

// Sentiment Classifier Node
async function classifySentimentNode(state: typeof ReviewState.State) {
  const prompt = `You are a sentiment analysis assistant. Analyze the sentiment of the following product review for KardiaMobile cardiac devices.
Respond with EXACTLY one word, either "positive", "neutral", or "negative" (in lowercase). Do not include any explanation, intro text, or punctuation.

Review:
"${state.text}"

Sentiment:`;

  try {
    const response = await deepseek_v4_flash.invoke(prompt);
    const sentiment = response.content.toString().trim().toLowerCase();

    let finalSentiment = "neutral";
    if (sentiment.includes("positive")) finalSentiment = "positive";
    else if (sentiment.includes("negative")) finalSentiment = "negative";

    return { sentiment: finalSentiment };
  } catch (error) {
    console.error("Sentiment node error:", error);
    return { sentiment: "neutral" };
  }
}

// Theme Tagger Node (with self-correction capability)
async function extractTagsNode(state: typeof ReviewState.State) {
  let prompt = `You are an AI assistant tagging themes for product reviews of KardiaMobile ECG devices.
Review the following text and select all relevant themes from this list:
${allowedTags.map((t) => `- ${t}`).join("\n")}

Respond with ONLY a comma-separated list of the selected tags (e.g., "accuracy, app-connectivity"). If no themes match, respond with "none". Do not include explanations, code blocks, or intro text.

Review:
"${state.text}"`;

  // If this is a retry attempt, add feedback prompt
  if (state.error) {
    prompt += `\n\n⚠️ WARNING: Your previous attempt was rejected for the following reason: "${state.error}".
Please try again and ensure you ONLY output valid tags from the allowed list above. Do not hallucinate tags. Do not explain your choice.`;
  }

  prompt += "\n\nThemes:";

  try {
    const response = await deepseek_v4_flash.invoke(prompt);
    const content = response.content.toString().trim().toLowerCase();

    if (content === "none" || !content) {
      return { tags: [], attempts: state.attempts + 1 };
    }

    const tags = content
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0); // Keep all outputted tags so validator can check them

    return { tags, attempts: state.attempts + 1 };
  } catch (error) {
    console.error("Theme tagger node error:", error);
    return { tags: [], attempts: state.attempts + 1 };
  }
}

// Validator Node (analyzes state and updates error/tags)
async function validateTagsNode(state: typeof ReviewState.State) {
  const invalidTags = state.tags.filter((t) => !allowedTags.includes(t));

  if (invalidTags.length > 0) {
    console.warn(
      `[AI Agent Validation] Attempt #${state.attempts} failed: Invalid tags [${invalidTags.join(", ")}].`,
    );
    return {
      error: `The following tags are not in the allowed list: ${invalidTags.join(", ")}`,
      // Filter out invalid tags for safety, just in case we don't retry again
      tags: state.tags.filter((t) => allowedTags.includes(t)),
    };
  }

  // All tags are valid!
  return { error: "" };
}

// Router/Conditional edge function
function routeAfterValidation(state: typeof ReviewState.State) {
  // If there's an error and we haven't exceeded attempts, retry tagging
  if (state.error && state.attempts < 3) {
    console.log(
      `[AI Agent Router] Routing back to tagger. Attempts: ${state.attempts}/3`,
    );
    return "tagger";
  }

  // Otherwise, finish
  console.log(
    `[AI Agent Router] Validation passed or attempts exhausted. Finishing.`,
  );
  return "end";
}

// Construct and compile the LangGraph workflow
const workflow = new StateGraph(ReviewState)
  .addNode("classifySentiment", classifySentimentNode)
  .addNode("extractTags", extractTagsNode)
  .addNode("validateTags", validateTagsNode)

  .addEdge("__start__", "classifySentiment")
  .addEdge("classifySentiment", "extractTags")
  .addEdge("extractTags", "validateTags")

  // Add agentic conditional routing
  .addConditionalEdges("validateTags", routeAfterValidation, {
    tagger: "extractTags",
    end: "__end__",
  });

export const reviewAnalyzer = workflow.compile();

/**
 * Executes the LangGraph workflow to analyze a review.
 * @param title Review title
 * @param body Review body
 */
export async function analyzeReview(title: string, body: string) {
  if (!process.env.DEEPSEEK_API_KEY) {
    return {
      sentiment: "neutral",
      tags: [],
    };
  }
  const text = `Title: ${title}\nBody: ${body}`;
  try {
    const result = await reviewAnalyzer.invoke({ text });
    return {
      sentiment: result.sentiment || "neutral",
      tags: result.tags || [],
    };
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return {
      sentiment: "neutral",
      tags: [],
    };
  }
}
