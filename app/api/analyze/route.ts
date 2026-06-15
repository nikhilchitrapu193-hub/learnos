import { NextResponse } from "next/server";
import axios from "axios";

import { selectModel } from "@/lib/modelRouter";
import { requireUser } from "@/lib/auth";

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const body = await req.json();

    const pdfUrl = body.pdfUrl;

    if (!pdfUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "No PDF URL provided",
        },
        { status: 400 }
      );
    }

    // EXTRACT FILE NAME
    const fileName = pdfUrl.split("/").pop() || "";

    // SELECT BEST MODEL
    const selectedModel = selectModel(fileName);

    console.log("SELECTED MODEL:", selectedModel);

    const prompt = `
You are an expert AI learning architect.

Analyze this educational material:

${fileName}

Generate:

1. Subject
2. Difficulty
3. Key topics
4. Learning roadmap
5. Practice exercises
6. Questions for learner

Keep concise and useful.
`;

    const ollamaResponse = await axios.post(
      "http://127.0.0.1:11434/api/generate",
      {
        model: selectedModel,
        prompt,
        stream: false,
        options: {
          temperature: 0.4,
          num_predict: 300,
        },
      },
      {
        timeout: 120000,
      }
    );

    return NextResponse.json({
      success: true,
      modelUsed: selectedModel,
      analysis: ollamaResponse.data.response,
    });
  } catch (error: any) {
    console.log(error);

    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}