import { GoogleGenerativeAI } from "@google/generative-ai";

import Groq from "groq-sdk";

// =========================
// GEMINI
// =========================

const genAI =
  new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY!
  );

// =========================
// GROQ
// =========================

const groq = new Groq({
  apiKey:
    process.env.GROQ_API_KEY!,
});

// =========================
// MAIN AI ROUTER
// =========================

export async function generateAIResponse(
  prompt: string
) {
  // ==================================================
  // 1. GEMINI PRIMARY
  // ==================================================

  try {
    console.log(
      "USING GEMINI..."
    );

    const model =
      genAI.getGenerativeModel(
        {
          model:
            "gemini-2.0-flash",
        }
      );

    const result =
      await model.generateContent(
        prompt
      );

    const response =
      result.response.text();

    // SAFETY CHECK

    if (
      response &&
      response.trim() !== ""
    ) {
      console.log(
        "GEMINI SUCCESS"
      );

      return {
        provider:
          "Gemini",

        text: response,
      };
    }

    throw new Error(
      "Empty Gemini response"
    );
  } catch (geminiError: any) {
    console.log(
      "GEMINI FAILED"
    );

    console.log(
      geminiError?.message ||
        geminiError
    );
  }

  // ==================================================
  // 2. GROQ FALLBACK
  // ==================================================

  try {
    console.log(
      "USING GROQ..."
    );

    const completion =
      await groq.chat.completions.create(
        {
          model:
            "llama-3.3-70b-versatile",

          messages: [
            {
              role:
                "system",

              content: `
You are LearnOS.

You are an elite adaptive AI tutor.

Your responsibilities:
- teach clearly
- teach step-by-step
- adapt to learner understanding
- identify weak areas
- help students pass exams
- continue previous lessons naturally
- avoid hallucinations
- explain concepts simply
- behave like a persistent tutor

Always use:
- headings
- bullet points
- structured formatting
- examples when useful
- exam-focused explanations
`,
            },

            {
              role:
                "user",

              content:
                prompt,
            },
          ],

          temperature:
            0.2,

          max_tokens:
            2000,
        }
      );

    const response =
      completion
        ?.choices?.[0]
        ?.message
        ?.content;

    // SAFETY CHECK

    if (
      response &&
      response.trim() !== ""
    ) {
      console.log(
        "GROQ SUCCESS"
      );

      return {
        provider:
          "Groq",

        text: response,
      };
    }

    throw new Error(
      "Empty Groq response"
    );
  } catch (groqError: any) {
    console.log(
      "GROQ FAILED"
    );

    console.log(
      groqError?.message ||
        groqError
    );
  }

  // ==================================================
  // 3. OLLAMA FINAL FALLBACK
  // ==================================================

  try {
    console.log(
      "USING OLLAMA..."
    );

    const response =
      await fetch(
        "http://127.0.0.1:11434/api/generate",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            model:
              "phi4-mini",

            prompt,

            stream: false,

            options: {
              temperature:
                0.2,

              num_predict:
                1500,
            },
          }),
        }
      );

    // RESPONSE CHECK

    if (!response.ok) {
      throw new Error(
        `Ollama HTTP Error: ${response.status}`
      );
    }

    const data =
      await response.json();

    const ollamaText =
      data?.response;

    // SAFETY CHECK

    if (
      ollamaText &&
      ollamaText.trim() !==
        ""
    ) {
      console.log(
        "OLLAMA SUCCESS"
      );

      return {
        provider:
          "Ollama",

        text: ollamaText,
      };
    }

    throw new Error(
      "Empty Ollama response"
    );
  } catch (ollamaError: any) {
    console.log(
      "OLLAMA FAILED"
    );

    console.log(
      ollamaError?.message ||
        ollamaError
    );
  }

  // ==================================================
  // COMPLETE FAILURE
  // ==================================================

  console.log(
    "ALL AI PROVIDERS FAILED"
  );

  return {
    provider:
      "None",

    text: `
# AI Providers Unavailable

All AI providers failed.

Possible reasons:
- Gemini quota exceeded
- Groq API issue
- Ollama not running

Recommended actions:
1. Check API keys
2. Check internet connection
3. Run: ollama serve
4. Restart Next.js server
`,
  };
}