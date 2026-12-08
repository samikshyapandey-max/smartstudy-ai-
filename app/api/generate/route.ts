import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import PDFParser from "pdf2json";
import { StudyPack } from "@/types/study";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function extractTextFromPdf(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser(null, true);

    pdfParser.on("pdfParser_dataError", (errData: Error | { parserError: Error }) => {
      const message = errData instanceof Error ? errData.message : errData.parserError.message;
      reject(new Error(message));
    });

    pdfParser.on("pdfParser_dataReady", () => {
      const rawText = pdfParser.getRawTextContent();
      resolve(rawText);
    });

    pdfParser.parseBuffer(buffer);
  });
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Server missing GEMINI_API_KEY in environment variables." },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No PDF file uploaded." }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Please upload a valid PDF file." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const extractedText = await extractTextFromPdf(buffer);
    const cleanedText = extractedText.replace(/\s+/g, " ").trim();

    if (cleanedText.length < 50) {
      return NextResponse.json(
        {
          error:
            "Could not extract enough readable text from this PDF. Make sure it is not a scanned image-only PDF.",
        },
        { status: 400 }
      );
    }

    const truncatedText = cleanedText.slice(0, 28000);

    const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
      contents: `Analyze the following lecture notes or study material and generate a complete study pack containing:
1. A concise topic title.
2. 6 clear, high-yield summary bullet points covering key definitions, mechanisms, and takeaways.
3. 8 active-recall flashcards (concise question/prompt on front, clear explanation on back).
4. 6 challenging multiple-choice quiz questions with 4 options each, the 0-based index of the correct option, and a brief explanation of why that answer is correct.

Study Material:
${truncatedText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                },
                required: ["front", "back"],
              },
            },
            quiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ["question", "options", "correctIndex", "explanation"],
              },
            },
          },
          required: ["title", "summary", "flashcards", "quiz"],
        },
      },
    });

    if (!response.text) {
      throw new Error("Empty response from Gemini API.");
    }

    const studyPack: StudyPack = JSON.parse(response.text);
    return NextResponse.json(studyPack);
  } catch (error) {
    console.error("SmartStudy API Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate study pack." },
      { status: 500 }
    );
  }
}