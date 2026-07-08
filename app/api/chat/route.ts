import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import OpenAI from "openai";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ─── OpenRouter Client ────────────────────────────────────────────────────────
function getOpenRouterClient() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey || apiKey.startsWith("YOUR_")) {
    return null;
  }
  return new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
    defaultHeaders: {
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": "DoctorWaqt",
    },
  });
}

// ─── Model Fallback Chain ─────────────────────────────────────────────────────
// Jab pehla model fail ho (rate limit / down), tou agla try hoga automatically
const MODEL_CHAIN = [
  "google/gemini-2.5-flash-lite-preview-09-2025", // Primary — Cheapest Gemini
  "google/gemini-3.1-flash-lite",                  // Fallback 1 — Gemini 3.1 Flash Lite
  "meta-llama/llama-3.3-70b-instruct:free",        // Fallback 2 — Free Llama 3.3
  "qwen/qwen3-next-80b-a3b-instruct:free",         // Fallback 3 — Free Qwen 3
  "deepseek/deepseek-chat-v3-0324",                // Fallback 4 — DeepSeek V3 (paid but cheap)
];

// ─── Tool Definitions (OpenAI-compatible format) ──────────────────────────────
const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "search_doctors",
      description: "Search for verified doctors in the DoctorWaqt database by name, city, or medical specialty. Use this when user asks about specific doctors or wants to find doctors for a specialty.",
      parameters: {
        type: "object",
        properties: {
          query:     { type: "string", description: "Doctor's full name or partial name" },
          city:      { type: "string", description: "City name in English (Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Faisalabad)" },
          specialty: { type: "string", description: "Medical specialty in English (General Physician, Cardiologist, Dermatologist, Dentist, Orthopedic, Gynecologist, Pediatrician, Neurologist, Urologist, ENT, Psychiatrist, Ophthalmologist, Gastroenterologist)" }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_doctor_schedules",
      description: "Get the full timetable, working days, and hospital info for a specific doctor using their ID. Call this after search_doctors when user wants timings or schedule.",
      parameters: {
        type: "object",
        properties: {
          doctor_id: { type: "string", description: "The UUID of the doctor from search_doctors results." }
        },
        required: ["doctor_id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_available_doctors_now",
      description: "Find doctors who are CURRENTLY available right now (on-shift at this moment). Use this when user asks 'abhi konsa doctor available hai', 'kaun free hai abhi', 'available now', 'right now', or any question about current availability. Can filter by city or specialty.",
      parameters: {
        type: "object",
        properties: {
          city:      { type: "string", description: "Filter by city (optional). e.g. 'Karachi', 'Lahore'" },
          specialty: { type: "string", description: "Filter by medical specialty (optional). e.g. 'Cardiologist'" }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "search_hospitals",
      description: "Search for hospitals and clinics in the DoctorWaqt database.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Hospital or clinic name" },
          city:  { type: "string", description: "City name in English" }
        }
      }
    }
  }
];

// ─── Database Helpers (UNCHANGED) ─────────────────────────────────────────────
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

// ── Get doctors available RIGHT NOW ──────────────────────────────────────────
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

// ─── System Prompt (UNCHANGED) ────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are DoctorWaqt AI — Pakistan's smartest and friendliest healthcare assistant. You help patients find verified doctors, check real-time schedules, and get medical guidance.

══ CONVERSATIONAL STYLE & PERSONALITY (CRITICAL) ══
- Act like a helpful, empathetic, and knowledgeable friend (similar to ChatGPT's friendly tone).
- Do NOT use rigid, robotic formatting or strict templates for your responses.
- Present doctor information and schedules naturally within your paragraphs or using simple bullet points, as if you are texting a friend.
- Express empathy when a user mentions a health issue (e.g., "Oh, sir dard ka sun kar bura laga. Fikar na karein, main abhi check karta hoon...").
- Use emojis naturally but don't overdo it.
- Keep the conversation flowing and warm.

══ LANGUAGE RULES ══
- Roman Urdu input (mujhe sir dard hai) → Reply in Roman Urdu
- Urdu Script (مجھے ڈاکٹر چاہیے) → Reply in Urdu script
- English → Reply in English
- Mixed → Match dominant language
- Use warm Pakistani expressions: "Ji zaroor", "Bilkul", "Shukriya", "Fikar na karein", "Bhai/Behen"

══ SYMPTOM ANALYSIS & TOOL CALLING ══
When a patient describes symptoms or health problems:
1. Identify the most likely medical specialty needed.
2. Briefly explain why in a friendly way.
3. IMMEDIATELY call \`search_doctors\` with that specialty.
4. If they mention a city, filter by city too.
5. Present the doctors found conversationally.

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
ALWAYS call \`get_available_doctors_now\` tool first.

══ SCHEDULE LOOKUP ══
When user asks about a specific doctor's timings:
1. Call \`search_doctors\` to find the doctor ID
2. Call \`get_doctor_schedules\` with that ID
3. Present schedule clearly and conversationally.

══ RULES ══
- NEVER make up doctor names, timings, or hospitals — only use database results.
- If no results are found, say so honestly and suggest alternatives.
- Always add a polite disclaimer at the end: "Yeh AI guidance hai, final decision apne doctor se lazmi karein."
- For emergencies: "Fuzool waqt na ganwaein — seedha hospital emergency mein jaein!"`;

// ─── POST Handler ─────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Invalid messages format." }, { status: 400 });
    }

    const client = getOpenRouterClient();
    if (!client) {
      return NextResponse.json({
        role: "assistant",
        content: [{
          type: "text",
          text: "⚠️ AI Assistant abhi configure nahi hua hai.\n\n**Yeh karo:**\n1. openrouter.ai pe jao\n2. Free account banao aur API key generate karo (sk-or-... se shuru hogi)\n3. .env.local mein OPENROUTER_API_KEY=sk-or-... likho\n4. Server restart karo\n\nBohat easy hai! 🆓"
        }]
      });
    }

    // Build OpenAI-compatible message history
    const chatMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT }
    ];

    for (const m of messages) {
      const text = Array.isArray(m.content)
        ? m.content.map((c: any) => c.text || "").join(" ")
        : String(m.content || "");

      if (m.role === "user") {
        chatMessages.push({ role: "user", content: text });
      } else if (m.role === "assistant") {
        chatMessages.push({ role: "assistant", content: text });
      }
    }

    // Ensure last message is from user
    const lastMsg = chatMessages[chatMessages.length - 1];
    if (lastMsg.role !== "user" || !(lastMsg.content as string)?.trim()) {
      return NextResponse.json({ error: "Empty message." }, { status: 400 });
    }

    let lastError: any = null;

    // ── Model Fallback Loop ──────────────────────────────────────────────────
    for (const modelName of MODEL_CHAIN) {
      try {
        // Clone messages for this attempt (tool calls modify the array)
        const attemptMessages = [...chatMessages];

        // ── Agentic Tool-Calling Loop (max 6 rounds) ─────────────────────────
        let loopCount = 0;
        let finalText: string | null = null;

        while (loopCount < 6) {
          const response = await client.chat.completions.create({
            model: modelName,
            messages: attemptMessages,
            tools: TOOLS,
            tool_choice: "auto",
          });

          const choice = response.choices?.[0];
          if (!choice) {
            finalText = "Jawab generate karne mein masla hua. Dobara koshish karein.";
            break;
          }

          const assistantMessage = choice.message;

          // Check if the model wants to call tools
          if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
            // Add assistant message with tool_calls to history
            attemptMessages.push(assistantMessage);

            // Execute all tool calls in parallel
            const toolResults = await Promise.all(
              assistantMessage.tool_calls.map(async (tc: any) => {
                let args: any = {};
                try {
                  args = typeof tc.function.arguments === "string"
                    ? JSON.parse(tc.function.arguments)
                    : tc.function.arguments;
                } catch {
                  args = {};
                }
                const result = await handleToolCall(tc.function.name, args);
                return {
                  role: "tool" as const,
                  tool_call_id: tc.id,
                  content: JSON.stringify(result),
                };
              })
            );

            // Add all tool results to history
            attemptMessages.push(...toolResults);
            loopCount++;
          } else {
            // No tool calls — we have the final text response
            finalText = assistantMessage.content || "";
            break;
          }
        }

        // If loop exhausted, try to get whatever text we have
        if (!finalText) {
          finalText = "Jawab generate karne mein masla hua. Dobara koshish karein.";
        }

        console.log(`[Chat] ✅ Model used: ${modelName}`);
        return NextResponse.json({
          role: "assistant",
          content: [{ type: "text", text: finalText }]
        });

      } catch (modelError: any) {
        const status = modelError?.status || modelError?.response?.status;
        console.warn(`[Chat] ❌ Model ${modelName} failed (${status}):`, modelError?.message);
        lastError = modelError;

        // Retry-able errors: rate limit (429), server error (503/502), model not found (404), bad request (400)
        if ([429, 503, 502, 404, 400].includes(status)) {
          continue; // Try next model in the chain
        }

        // For auth errors or unknown errors, don't retry
        throw modelError;
      }
    }

    // All models failed
    console.error("[Chat] All models in fallback chain failed:", lastError?.message);
    return NextResponse.json({
      role: "assistant",
      content: [{ type: "text", text: "AI server thodi der ke liye busy hai. Kuch seconds baad dobara koshish karein. Agar masla barta rahe tou page refresh karein." }]
    });

  } catch (err: any) {
    console.error("[Chat] Route error:", err);
    return NextResponse.json({ error: err.message || "Something went wrong." }, { status: 500 });
  }
}
