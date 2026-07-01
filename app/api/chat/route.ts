import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI, FunctionDeclaration, SchemaType } from "@google/generative-ai";

// Define Day Names mapping for schedule display
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Tool definitions for Gemini
const TOOLS: FunctionDeclaration[] = [
  {
    name: "search_doctors",
    description: "Search for verified doctors in the DoctorWaqt database. Use this whenever the user asks about doctors, specialists, or wants to find a specific doctor by name, city, or medical specialty.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: "Doctor's full name or partial name (e.g. 'Faisal', 'Ahmed', 'Sharma')" },
        city: { type: SchemaType.STRING, description: "City name in English (e.g. 'Karachi', 'Lahore', 'Islamabad', 'Peshawar', 'Faisalabad', 'Rawalpindi')" },
        specialty: { type: SchemaType.STRING, description: "Medical specialty in English (e.g. 'General Physician', 'Cardiologist', 'Dermatologist', 'Dentist', 'Orthopedic', 'Gynecologist', 'Pediatrician', 'Neurologist', 'Urologist', 'ENT Specialist')" }
      }
    }
  },
  {
    name: "get_doctor_schedules",
    description: "Get the full active timetable, working days, timings, and hospital information for a specific doctor using their unique doctor ID. Always call this after finding a doctor with search_doctors if the user wants to know their schedule/timings/availability.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        doctor_id: { type: SchemaType.STRING, description: "The UUID of the doctor (obtained from search_doctors results)." }
      },
      required: ["doctor_id"]
    }
  },
  {
    name: "search_hospitals",
    description: "Search for hospitals and clinics in the DoctorWaqt database. Use this when user asks about hospitals, clinics, medical centers, or healthcare facilities.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: "Hospital or clinic name search string" },
        city: { type: SchemaType.STRING, description: "City name in English (e.g. 'Karachi', 'Lahore', 'Islamabad')" }
      }
    }
  }
];

// Helper database queries
async function dbSearchDoctors(query?: string, city?: string, specialty?: string) {
  const supabase = createServiceClient();
  let dbQuery = supabase
    .from("doctors")
    .select(`
      id,
      full_name,
      specialty,
      experience_years,
      avg_rating,
      is_verified,
      city:cities!inner(name_en)
    `)
    .eq("is_verified", true);

  if (query) {
    dbQuery = dbQuery.ilike("full_name", `%${query}%`);
  }
  if (city) {
    dbQuery = dbQuery.ilike("city.name_en", `%${city}%`);
  }
  if (specialty) {
    dbQuery = dbQuery.ilike("specialty", `%${specialty}%`);
  }

  const { data, error } = await dbQuery.limit(8);
  if (error) return { error: error.message };
  return data || [];
}

async function dbGetDoctorSchedules(doctorId: string) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("doctor_schedules")
    .select(`
      id,
      day_of_week,
      start_time,
      end_time,
      slot_type,
      is_active,
      hospital:hospitals(id, name, address, phone, city:cities(name_en))
    `)
    .eq("doctor_id", doctorId)
    .eq("is_active", true)
    .order("day_of_week");

  if (error) return { error: error.message };
  
  // Format schedules clearly
  if (!data || data.length === 0) return { schedules: [], message: "No active schedules found for this doctor." };
  
  const formatted = data.map((s: any) => ({
    day: DAYS[s.day_of_week],
    start_time: s.start_time?.slice(0, 5),
    end_time: s.end_time?.slice(0, 5),
    slot_type: s.slot_type,
    hospital_name: s.hospital?.name,
    hospital_address: s.hospital?.address,
    hospital_phone: s.hospital?.phone,
    hospital_city: s.hospital?.city?.name_en,
  }));
  
  return { schedules: formatted };
}

async function dbSearchHospitals(query?: string, city?: string) {
  const supabase = createServiceClient();
  let dbQuery = supabase
    .from("hospitals")
    .select(`
      id,
      name,
      address,
      phone,
      is_verified,
      city:cities!inner(name_en)
    `);

  if (query) {
    dbQuery = dbQuery.ilike("name", `%${query}%`);
  }
  if (city) {
    dbQuery = dbQuery.ilike("city.name_en", `%${city}%`);
  }

  const { data, error } = await dbQuery.limit(8);
  if (error) return { error: error.message };
  return data || [];
}

// Execute the requested tool calls
async function handleToolCall(name: string, args: any) {
  try {
    switch (name) {
      case "search_doctors":
        return await dbSearchDoctors(args.query, args.city, args.specialty);
      case "get_doctor_schedules":
        return await dbGetDoctorSchedules(args.doctor_id);
      case "search_hospitals":
        return await dbSearchHospitals(args.query, args.city);
      default:
        return { error: `Tool ${name} not found.` };
    }
  } catch (err: any) {
    return { error: err.message };
  }
}

// System prompt
const SYSTEM_PROMPT = `You are DoctorWaqt AI Assistant — a smart, warm, and helpful virtual healthcare assistant for Pakistan. You help patients find verified doctors, check schedules, and get guidance.

MANDATORY RULES:
1. LANGUAGE: Always match the user's language exactly:
   - Roman Urdu (mujhe doctor chahiye) → reply in Roman Urdu 
   - Urdu Script (مجھے ڈاکٹر چاہیے) → reply in clear Urdu script
   - English → reply in English
   - Mixed → reply in the dominant language

2. DATABASE FIRST: For ANY question about doctors, hospitals, specialties, or timings — ALWAYS call the relevant tool first. Never guess or make up doctor names, timings, or hospitals. Only report what the database returns.

3. STRUCTURED OUTPUT: When presenting doctors or schedules, use a clean, readable format:
   - For doctors: List name, specialty, city, rating, experience
   - For schedules: Group by hospital, then show day + time clearly
   
4. TOOL CHAINING: If a user asks for a doctor's timings:
   a. First call search_doctors to find the doctor
   b. Then call get_doctor_schedules with their ID to get timings
   c. Present all information together in one clear response

5. NO HALLUCINATION: If tools return empty results, honestly say no results were found for that query and suggest alternatives.

6. MEDICAL DISCLAIMER: For medical advice, always mention that you provide information and appointment guidance only — not clinical advice.

PERSONALITY: Be warm, respectful, and professional. Use "Ji", "Shukriya", "Zaroor" in Roman Urdu responses to sound natural.`;

// Model list in priority order — if one fails due to rate limits, try the next
const GEMINI_MODELS = [
  "gemini-2.0-flash",
  "gemini-2.5-flash",
  "gemini-2.0-flash-lite",
];

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Invalid messages format." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
      return NextResponse.json({
        role: "assistant",
        content: [{ type: "text", text: "AI Assistant abhi configure nahi hua hai. Kripya .env.local mein GEMINI_API_KEY set karein." }]
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // Build chat history (all except last message)
    const geminiHistory = messages.slice(0, -1).map((m: any) => {
      let textContent = "";
      if (Array.isArray(m.content)) {
        textContent = m.content[0]?.text || m.content.map((c: any) => c.text || "").join(" ");
      } else {
        textContent = String(m.content || "");
      }
      return {
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: textContent }]
      };
    });

    // Gemini requires chat to start with a user message
    if (geminiHistory.length > 0 && geminiHistory[0].role === "model") {
      geminiHistory.unshift({ role: "user", parts: [{ text: "Salam" }] });
    }

    // Get the last user message text
    const lastMessage = messages[messages.length - 1];
    let lastUserMessageText = "";
    if (Array.isArray(lastMessage.content)) {
      lastUserMessageText = lastMessage.content[0]?.text || lastMessage.content.map((c: any) => c.text || "").join(" ");
    } else {
      lastUserMessageText = String(lastMessage.content || "");
    }

    if (!lastUserMessageText.trim()) {
      return NextResponse.json({ error: "Empty message." }, { status: 400 });
    }

    // Try models in order (for rate limit resilience)
    let lastError: any = null;
    for (const modelName of GEMINI_MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: SYSTEM_PROMPT,
          tools: [{ functionDeclarations: TOOLS }]
        });

        const chat = model.startChat({ history: geminiHistory });

        // Tool calling execution loop (Max 5 iterations)
        let loopCount = 0;
        let response = await chat.sendMessage(lastUserMessageText);
        let finalResponseText: string | null = null;

        while (loopCount < 5) {
          const calls = response.response.functionCalls();

          if (calls && calls.length > 0) {
            // Execute all tool calls in parallel
            const functionResponses = await Promise.all(
              calls.map(async (tc) => {
                const result = await handleToolCall(tc.name, tc.args);
                return {
                  functionResponse: {
                    name: tc.name,
                    response: { result: JSON.stringify(result) }
                  }
                };
              })
            );

            // Send tool results back to model
            response = await chat.sendMessage(functionResponses as any);
            loopCount++;
          } else {
            finalResponseText = response.response.text();
            break;
          }
        }

        // If loop exhausted without text, try to get the last text anyway
        if (!finalResponseText) {
          try {
            finalResponseText = response.response.text();
          } catch {
            finalResponseText = "Main aapki madad karna chahta tha lekin jawab generate karne mein masla hua. Dobara koshish karein.";
          }
        }

        return NextResponse.json({
          role: "assistant",
          content: [{ type: "text", text: finalResponseText }]
        });

      } catch (modelError: any) {
        console.warn(`Model ${modelName} failed:`, modelError?.status || modelError?.message);
        lastError = modelError;
        // If rate limited (503) or quota exceeded (429), try next model
        if (modelError?.status === 503 || modelError?.status === 429 || modelError?.status === 404) {
          continue;
        }
        // For other errors, throw immediately
        throw modelError;
      }
    }

    // All models failed
    console.error("All Gemini models failed:", lastError);
    return NextResponse.json({
      role: "assistant",
      content: [{ type: "text", text: "AI server thodi der ke liye busy hai. Kripya kuch seconds baad dobara koshish karein." }]
    });

  } catch (err: any) {
    console.error("AI Chatbot Route Error:", err);
    return NextResponse.json({ error: err.message || "Something went wrong." }, { status: 500 });
  }
}
