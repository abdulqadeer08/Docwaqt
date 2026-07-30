import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { base64Audio, mimeType } = await req.json();
    
    if (!base64Audio) {
      return NextResponse.json({ error: "No audio provided" }, { status: 400 });
    }
    
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not configured" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const result = await model.generateContent([
      "Please transcribe the following audio speech accurately. Auto-detect the spoken language (Urdu, Roman Urdu, or English). Transcribe Roman Urdu as Roman Urdu, Urdu script as Urdu, and English as English. Do not add any conversational commentary, notes, or translations. Output ONLY the raw transcribed text.",
      {
        inlineData: {
          data: base64Audio,
          mimeType: mimeType || "audio/webm"
        }
      }
    ]);
    
    const response = await result.response;
    const text = response.text()?.trim() || "";
    
    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("Transcription error:", error);
    return NextResponse.json({ error: error.message || "Failed to transcribe" }, { status: 500 });
  }
}
