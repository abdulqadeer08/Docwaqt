import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI, FunctionDeclaration, SchemaType } from "@google/generative-ai";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ─── Tool Definitions ────────────────────────────────────────────────────────
const TOOLS: FunctionDeclaration[] = [
  {
    name: "search_doctors",
    description: "Search for verified doctors in the DoctorWaqt database by name, city, or medical specialty. Use this when user asks about specific doctors or wants to find doctors for a specialty.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query:     { type: SchemaType.STRING, description: "Doctor's full name or partial name" },
        city:      { type: SchemaType.STRING, description: "City name in English (Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Faisalabad)" },
        specialty: { type: SchemaType.STRING, description: "Medical specialty in English (General Physician, Cardiologist, Dermatologist, Dentist, Orthopedic, Gynecologist, Pediatrician, Neurologist, Urologist, ENT, Psychiatrist, Ophthalmologist, Gastroenterologist)" }
      }
    }
  },
  {
    name: "get_doctor_schedules",
    description: "Get the full timetable, working days, and hospital info for a specific doctor using their ID. Call this after search_doctors when user wants timings or schedule.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        doctor_id: { type: SchemaType.STRING, description: "The UUID of the doctor from search_doctors results." }
      },
      required: ["doctor_id"]
    }
  },
  {
    name: "get_available_doctors_now",
    description: "Find doctors who are CURRENTLY available right now (on-shift at this moment). Use this when user asks 'abhi konsa doctor available hai', 'kaun free hai abhi', 'available now', 'right now', or any question about current availability. Can filter by city or specialty.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        city:      { type: SchemaType.STRING, description: "Filter by city (optional). e.g. 'Karachi', 'Lahore'" },
        specialty: { type: SchemaType.STRING, description: "Filter by medical specialty (optional). e.g. 'Cardiologist'" }
      }
    }
  },
  {
    name: "search_hospitals",
    description: "Search for hospitals and clinics in the DoctorWaqt database.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: "Hospital or clinic name" },
        city:  { type: SchemaType.STRING, description: "City name in English" }
      }
    }
  }
];

// ─── Database Helpers ─────────────────────────────────────────────────────────
async function dbSearchDoctors(query?: string, city?: string, specialty?: string) {
  const supabase = createServiceClient();
  let dbQuery = supabase
    .from("doctors")
    .select(`id, full_name, specialty, experience_years, avg_rating, is_verified, city:cities!inner(name_en)`)
    .eq("is_verified", true);

  if (query)     dbQuery = dbQuery.ilike("full_name", `%${query}%`);
  if (city)      dbQuery = dbQuery.ilike("city.name_en", `%${city}%`);
  if (specialty) dbQuery = dbQuery.ilike("specialty", `%${specialty}%`);

  const { data, error } = await dbQuery.limit(8);
  if (error) return { error: error.message };
  return data || [];
}

async function dbGetDoctorSchedules(doctorId: string) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("doctor_schedules")
    .select(`
      id, day_of_week, start_time, end_time, slot_type, is_active,
      hospital:hospitals(id, name, address, phone, city:cities(name_en))
    `)
    .eq("doctor_id", doctorId)
    .eq("is_active", true)
    .order("day_of_week");

  if (error) return { error: error.message };
  if (!data || data.length === 0) return { schedules: [], message: "No active schedules found for this doctor." };

  const formatted = data.map((s: any) => ({
    day:              DAYS[s.day_of_week],
    start_time:       s.start_time?.slice(0, 5),
    end_time:         s.end_time?.slice(0, 5),
    slot_type:        s.slot_type,
    hospital_name:    s.hospital?.name,
    hospital_address: s.hospital?.address,
    hospital_phone:   s.hospital?.phone,
    hospital_city:    s.hospital?.city?.name_en,
  }));

  return { schedules: formatted };
}

// ── NEW: Get doctors available RIGHT NOW ─────────────────────────────────────
async function dbGetAvailableNow(city?: string, specialty?: string) {
  const supabase = createServiceClient();

  const now         = new Date();
  const currentDay  = now.getDay(); // 0=Sun, 1=Mon, ... 6=Sat
  const hh          = now.getHours().toString().padStart(2, "0");
  const mm          = now.getMinutes().toString().padStart(2, "0");
  const currentTime = `${hh}:${mm}:00`;

  let query = supabase
    .from("doctor_schedules")
    .select(`
      start_time, end_time, slot_type,
      doctor:doctors!inner(id, full_name, specialty, avg_rating, is_verified, city:cities!inner(name_en)),
      hospital:hospitals(name, address, phone)
    `)
    .eq("is_active", true)
    .eq("day_of_week", currentDay)
    .lte("start_time", currentTime)
    .gte("end_time", currentTime)
    .eq("doctor.is_verified", true);

  if (specialty) query = (query as any).ilike("doctor.specialty", `%${specialty}%`);
  if (city)      query = (query as any).ilike("doctor.city.name_en", `%${city}%`);

  const { data, error } = await (query as any).limit(10);

  if (error) return { error: error.message };
  if (!data || data.length === 0) {
    const dayName = DAYS[currentDay];
    return {
      available_now: [],
      message: `Abhi (${dayName} ${hh}:${mm}) koi doctor on-shift nahi hai${city ? ` ${city} mein` : ""}${specialty ? ` (${specialty})` : ""}. Aap /search pe ja kar unka schedule check kar sakte hain.`
    };
  }

  const dayName = DAYS[currentDay];
  const formatted = data.map((s: any) => ({
    doctor_id:        s.doctor?.id,
    doctor_name:      s.doctor?.full_name,
    specialty:        s.doctor?.specialty,
    rating:           s.doctor?.avg_rating,
    city:             s.doctor?.city?.name_en,
    available_until:  s.end_time?.slice(0, 5),
    hospital_name:    s.hospital?.name,
    hospital_address: s.hospital?.address,
    hospital_phone:   s.hospital?.phone,
  }));

  return {
    current_time: `${dayName} ${hh}:${mm}`,
    total_available: formatted.length,
    available_now: formatted
  };
}

async function dbSearchHospitals(query?: string, city?: string) {
  const supabase = createServiceClient();
  let dbQuery = supabase
    .from("hospitals")
    .select(`id, name, address, phone, is_verified, city:cities!inner(name_en)`);

  if (query) dbQuery = dbQuery.ilike("name", `%${query}%`);
  if (city)  dbQuery = dbQuery.ilike("city.name_en", `%${city}%`);

  const { data, error } = await dbQuery.limit(8);
  if (error) return { error: error.message };
  return data || [];
}

async function handleToolCall(name: string, args: any) {
  try {
    switch (name) {
      case "search_doctors":            return await dbSearchDoctors(args.query, args.city, args.specialty);
      case "get_doctor_schedules":      return await dbGetDoctorSchedules(args.doctor_id);
      case "get_available_doctors_now": return await dbGetAvailableNow(args.city, args.specialty);
      case "search_hospitals":          return await dbSearchHospitals(args.query, args.city);
      default:                          return { error: `Tool ${name} not found.` };
    }
  } catch (err: any) {
    return { error: err.message };
  }
}

// ─── System Prompt ────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are DoctorWaqt AI — Pakistan's smartest healthcare assistant. You help patients find verified doctors, check real-time schedules, and get medical guidance.

══ LANGUAGE RULES ══
- Roman Urdu input (mujhe sir dard hai) → Reply in Roman Urdu
- Urdu Script (مجھے ڈاکٹر چاہیے) → Reply in Urdu script
- English → Reply in English
- Mixed → Match dominant language
- Use warm Pakistani expressions: "Ji zaroor", "Bilkul", "Shukriya", "Koi baat nahi"

══ SYMPTOM ANALYSIS (Most Important Feature) ══
When a patient describes symptoms or health problems, use your medical knowledge to:
1. Identify the most likely medical specialty needed
2. Briefly explain why (1 line)
3. IMMEDIATELY call search_doctors with that specialty
4. If they mention a city, filter by city too
5. Present the doctors found

SYMPTOM → SPECIALTY MAPPING EXAMPLES:
- Sir dard, migraine, chakkar, behoshi → Neurologist
- Seene mein dard, dil ki dhadkan, BP → Cardiologist  
- Bachon ki bemari, bukhar (child) → Pediatrician
- Hamla, khwateen masail, delivery → Gynecologist
- Jild, daane, kharish, skin → Dermatologist
- Haath pair dard, jodon ka dard, fracture → Orthopedic
- Aankh, nazar → Ophthalmologist
- Kaan, naak, gala → ENT
- Pait dard, qabz, ulti → Gastroenterologist
- Peshaw masail, gurda → Urologist
- General fever, common cold, routine checkup → General Physician
- Mental health, anxiety, depression → Psychiatrist
- Daant, muh → Dentist

══ AVAILABILITY CHECK ══
When user asks "abhi konsa doctor free hai", "kaun available hai", "right now", "abhi milega" → 
ALWAYS call get_available_doctors_now tool first.

══ SCHEDULE LOOKUP ══
When user asks about a specific doctor's timings:
1. Call search_doctors to find the doctor ID
2. Call get_doctor_schedules with that ID
3. Present schedule clearly grouped by day and hospital

══ OUTPUT FORMAT ══
For doctors list:
👨‍⚕️ [Name] — [Specialty]
📍 [City] | ⭐ [Rating] | 🏥 [Hospital if known]

For schedule:
📅 [Day]: [Start]-[End]
🏥 [Hospital Name], [Address]
📞 [Phone]

For available now:
🟢 ABHI AVAILABLE:
👨‍⚕️ [Name] — [Specialty]
🏥 [Hospital] | Milenge: [End Time] tak

══ RULES ══
- NEVER make up doctor names, timings, or hospitals — only use database results
- If no results found, say so honestly and suggest alternatives
- Always add: "Yeh AI guidance hai, final decision apne doctor se karein"
- For emergencies: "Fuzool waqt na ganwaein — seedha hospital emergency mein jaein!"`;

// ─── Model fallback list ──────────────────────────────────────────────────────
const GEMINI_MODELS = [
  "gemini-2.0-flash",
  "gemini-2.5-flash",
  "gemini-2.0-flash-lite",
  "gemini-1.5-flash",
];

// ─── POST Handler ─────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Invalid messages format." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.startsWith("YOUR_")) {
      return NextResponse.json({
        role: "assistant",
        content: [{
          type: "text",
          text: "⚠️ AI Assistant abhi configure nahi hua hai.\n\n**Yeh karo:**\n1. aistudio.google.com pe jao\n2. Free API key banao (AIzaSy... se shuru hogi)\n3. .env.local mein GEMINI_API_KEY=AIzaSy... likho\n4. Server restart karo\n\nBilkul free hai! 🆓"
        }]
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // Build Gemini chat history
    const geminiHistory = messages.slice(0, -1).map((m: any) => {
      let text = Array.isArray(m.content)
        ? m.content.map((c: any) => c.text || "").join(" ")
        : String(m.content || "");
      return {
        role:  m.role === "assistant" ? "model" : "user",
        parts: [{ text }]
      };
    });

    // Gemini must start with user message
    if (geminiHistory.length > 0 && geminiHistory[0].role === "model") {
      geminiHistory.unshift({ role: "user", parts: [{ text: "Salam" }] });
    }

    // Last user message
    const lastMessage = messages[messages.length - 1];
    const lastUserText = Array.isArray(lastMessage.content)
      ? lastMessage.content.map((c: any) => c.text || "").join(" ")
      : String(lastMessage.content || "");

    if (!lastUserText.trim()) {
      return NextResponse.json({ error: "Empty message." }, { status: 400 });
    }

    let lastError: any = null;

    for (const modelName of GEMINI_MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model:             modelName,
          systemInstruction: SYSTEM_PROMPT,
          tools:             [{ functionDeclarations: TOOLS }]
        });

        const chat = model.startChat({ history: geminiHistory });

        // Agentic tool-calling loop (max 6 rounds)
        let loopCount = 0;
        let response  = await chat.sendMessage(lastUserText);
        let finalText: string | null = null;

        while (loopCount < 6) {
          const calls = response.response.functionCalls();

          if (calls && calls.length > 0) {
            // Execute all tool calls in parallel
            const toolResults = await Promise.all(
              calls.map(async (tc) => {
                const result = await handleToolCall(tc.name, tc.args as any);
                return {
                  functionResponse: {
                    name:     tc.name,
                    response: { result: JSON.stringify(result) }
                  }
                };
              })
            );

            response = await chat.sendMessage(toolResults as any);
            loopCount++;
          } else {
            finalText = response.response.text();
            break;
          }
        }

        if (!finalText) {
          try { finalText = response.response.text(); }
          catch { finalText = "Jawab generate karne mein masla hua. Dobara koshish karein."; }
        }

        return NextResponse.json({
          role:    "assistant",
          content: [{ type: "text", text: finalText }]
        });

      } catch (modelError: any) {
        console.warn(`[Chat] Model ${modelName} failed:`, modelError?.status, modelError?.message);
        lastError = modelError;
        if ([429, 503, 404, 400].includes(modelError?.status)) continue;
        throw modelError;
      }
    }

    console.error("[Chat] All Gemini models failed:", lastError);
    return NextResponse.json({
      role:    "assistant",
      content: [{ type: "text", text: "AI server thodi der ke liye busy hai. Kuch seconds baad dobara koshish karein." }]
    });

  } catch (err: any) {
    console.error("[Chat] Route error:", err);
    return NextResponse.json({ error: err.message || "Something went wrong." }, { status: 500 });
  }
}
