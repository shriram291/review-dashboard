# Self-Correcting AI Review Analyzer (LangGraph & DeepSeek)

This document details the architecture, configuration, and implementation of the AI classification layer used in the AliveCore Review Dashboard.

---

## 🤖 Overview
The review analyzer is implemented using **LangGraph JS** and **ChatDeepSeek** (`deepseek-v4-flash`). Instead of a simple one-shot LLM prompt, it runs as an agentic workflow with a **Self-Correction / Reflection Loop**.

You can view the source code in [`lib/reviewAnalyzer.ts`](../lib/reviewAnalyzer.ts).

---

## 🗺️ Agent Architecture (The Graph Flow)

The analyzer defines a structured state containing the review text, predicted sentiment, tag list, feedback errors, and retry attempts. It executes the following node-based workflow:

```mermaid
graph TD
    Start([Start]) --> SentimentNode[Classify Sentiment]
    SentimentNode --> TaggerNode[Extract Tags]
    TaggerNode --> ValidatorNode{Validate Tags}
    ValidatorNode -- Invalid / Hallucinated --> TaggerNode
    ValidatorNode -- Valid / Max Retries --> End([End])
```

### Nodes & Responsibilities:

1. **`classifySentimentNode` (LLM-based):**
   * Prompted to return exactly `positive`, `neutral`, or `negative`.
   * Standardizes any variations (e.g. converting `Positive.` or `positive sentiment` to a clean lowercase string).
2. **`extractTagsNode` (LLM-based):**
   * Scans the review and extracts themes from the allowed list: `accuracy`, `setup`, `battery`, `app-connectivity`, `price`, `hardware`, and `software`.
   * If a previous retry failed, it receives the validator's warning feedback (e.g., *"The tag 'connectivity' is invalid. Choose only from the allowed list."*) to correct its behavior.
3. **`validateTagsNode` (Code-based):**
   * Programmatically checks the output of the tagger node against the allowed tags.
   * If any invalid or hallucinated tags are found, it sets an error description in the graph state.
4. **`routeAfterValidation` (Conditional Router):**
   * Decides where to route next based on the state.
   * If there is a validation error and attempts are less than 3, it routes back to `extractTags` for a retry.
   * Otherwise, it proceeds to the end of the workflow.

---

## 🔑 API Key & Graceful Bypass

To activate this AI classification layer, you must provide your DeepSeek API key:

1. Copy `.env.example` to create your local `.env.local` file:
   ```bash
   cp .env.example .env.local
   ```
2. Add your key:
   ```env
   DEEPSEEK_API_KEY=your_deepseek_api_key_here
   ```

### Graceful Fallback Mode (No Key Setup):
If `DEEPSEEK_API_KEY` is not defined or empty in your environment, the analyzer's wrapper automatically bypasses LangGraph execution:
* It skips calling the LLM entirely.
* It returns a default `"neutral"` sentiment and an empty tag list (`[]`).
* It logs no errors, ensuring that the scraper, database ingestion, and UI continue to work seamlessly even without an API key.
