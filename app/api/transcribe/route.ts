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
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const result = await model.generateContent([
      "Please transcribe the following audio exactly as spoken. If it's Roman Urdu, transcribe as Roman Urdu. If it's Urdu, transcribe as Urdu. Do not add any extra conversational text or translation. Just return the pure transcribed text.",
      {
        inlineData: {
          data: base64Audio,
          mimeType: mimeType || "audio/webm"
        }
      }
    ]);
    
    const response = await result.response;
    const text = response.text();
    
    return NextResponse.json({ text: text.trim() });
  } catch (error: any) {
    console.error("Transcription error:", error);
    return NextResponse.json({ error: error.message || "Failed to transcribe" }, { status: 500 });
  }
}
