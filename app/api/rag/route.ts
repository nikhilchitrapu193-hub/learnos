import { NextResponse } from "next/server";

import axios from "axios";

import { extractPdfText } from "@/lib/pdfExtractor";

import { chunkText } from "@/lib/chunker";

import { storeChunks } from "@/lib/vectorStore";

import {
  clearHistory,
} from "@/lib/chatMemory";

export async function POST(req: Request) {
  try {
    // CLEAR OLD CHAT MEMORY
    clearHistory();

    const body = await req.json();

    const pdfUrl = body.pdfUrl;

    if (!pdfUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "No PDF URL",
        },
        { status: 400 }
      );
    }

    console.log("DOWNLOADING PDF...");

    // DOWNLOAD PDF
    const response = await fetch(pdfUrl);

    const arrayBuffer =
      await response.arrayBuffer();

    const buffer = Buffer.from(arrayBuffer);

    console.log("EXTRACTING TEXT...");

    // EXTRACT
    const extractedText =
      await extractPdfText(buffer);

    console.log(
      "TEXT LENGTH:",
      extractedText.length
    );

    // CHUNK
    const chunks = chunkText(
      extractedText,
      1000,
      200
    );

    console.log(
      "TOTAL CHUNKS:",
      chunks.length
    );

    // LIMIT FOR PERFORMANCE
    const limitedChunks =
      chunks.slice(0, 10);

    console.log(
      "CREATING EMBEDDINGS..."
    );

    // STORE
    await storeChunks(
      limitedChunks
    );

    console.log(
      "VECTOR STORE COMPLETE"
    );

    // QUICK SUMMARY
    const summaryText =
      limitedChunks
        .slice(0, 2)
        .join("\n\n");

    const ollamaResponse =
      await axios.post(
        "http://127.0.0.1:11434/api/generate",
        {
          model: "llama3.2:1b",

          prompt: `
Analyze this educational material.

CONTENT:
${summaryText}

Generate:

1. Subject
2. Difficulty
3. Important Topics
4. Learning Roadmap

Short but complete response.
`,

          stream: false,

          options: {
            temperature: 0.2,
            num_predict: 250,
          },
        },
        {
          timeout: 300000,
        }
      );

    return NextResponse.json({
      success: true,
      chunks: limitedChunks.length,
      analysis:
        ollamaResponse.data.response,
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