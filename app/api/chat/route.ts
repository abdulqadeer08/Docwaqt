import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import OpenAI from "openai";
import pdf from "pdf-parse";
import mammoth from "mammoth";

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
const MODEL_CHAIN = [
  "google/gemini-2.5-flash-lite-preview-09-2025", 
  "google/gemini-3.1-flash-lite",                  
  "meta-llama/llama-3.3-70b-instruct:free",        
  "qwen/qwen3-next-80b-a3b-instruct:free",         
  "deepseek/deepseek-chat-v3-0324",                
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

async function dbGetAvailableNow(city?: string, specialty?: string) {
  const supabase = createServiceClient();

  const now         = new Date();
  const currentDay  = now.getDay(); 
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

══ IMAGE & LAB REPORT READING (AI VISION) ══
If the user uploads an image of a lab report, prescription, or a symptom (like a skin condition):
1. Extract and explain the key findings in simple language.
2. If any values are abnormal (e.g. high sugar, low hemoglobin), gently point them out.
3. Suggest the relevant medical specialty to consult (e.g., "Aapko Endocrinologist ko dikhana chahiye").
4. ALWAYS add a strong disclaimer specifically for images: "⚠️ Yeh sirf AI ka andaza hai. Barae meharbani kisi doctor ko zaroor check karwayen."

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
      let contentToPush: any = m.content;

      if (m.role === "user" && Array.isArray(m.content)) {
        const newContent = [];
        for (const c of m.content) {
          if (c.type === "image_url") {
            const url = c.image_url?.url || "";
            if (url.startsWith("data:application/pdf")) {
               const base64Data = url.split(",")[1];
               const buffer = Buffer.from(base64Data, 'base64');
               try {
                 const data = await pdf(buffer);
                 newContent.push({ type: "text", text: `[Attached PDF Document]\n${data.text}` });
               } catch(e) {
                 newContent.push({ type: "text", text: `[Error reading PDF]` });
               }
            } else if (url.startsWith("data:application/vnd.openxmlformats") || url.startsWith("data:application/msword")) {
               const base64Data = url.split(",")[1];
               const buffer = Buffer.from(base64Data, 'base64');
               try {
                 const data = await mammoth.extractRawText({ buffer });
                 newContent.push({ type: "text", text: `[Attached Word Document]\n${data.value}` });
               } catch(e) {
                 newContent.push({ type: "text", text: `[Error reading Document]` });
               }
            } else if (url.startsWith("data:text/plain")) {
               const base64Data = url.split(",")[1];
               const text = Buffer.from(base64Data, 'base64').toString('utf-8');
               newContent.push({ type: "text", text: `[Attached Text File]\n${text}` });
            } else {
               newContent.push(c);
            }
          } else {
            newContent.push(c);
          }
        }
        contentToPush = newContent;
      }

      if (m.role === "user") {
        chatMessages.push({ role: "user", content: contentToPush });
      } else if (m.role === "assistant") {
        // Assistant responses from our backend are text
        const textStr = Array.isArray(m.content) 
          ? m.content.find((c: any) => c.type === 'text')?.text || "" 
          : String(m.content || "");
        chatMessages.push({ role: "assistant", content: textStr });
      } else if (m.role === "tool") {
        chatMessages.push({ role: "tool", tool_call_id: m.tool_call_id, content: m.content });
      }
    }

    // Ensure last message is from user
    const lastMsg = chatMessages[chatMessages.length - 1];
    if (lastMsg?.role !== "user") {
      return NextResponse.json({ error: "Empty or invalid message." }, { status: 400 });
    }

    let lastError: any = null;

    // ── Model Fallback Loop ──────────────────────────────────────────────────
    for (const modelName of MODEL_CHAIN) {
      try {
        const attemptMessages = [...chatMessages];

        let loopCount = 0;
        let finalStream: ReadableStream | null = null;

        while (loopCount < 6) {
          // Attempt streaming first to see if it's text or tools
          const responseStream = (await client.chat.completions.create({
            model: modelName,
            messages: attemptMessages,
            tools: TOOLS,
            tool_choice: "auto",
            stream: true,
          })) as unknown as AsyncIterable<any>;

          const iterator = responseStream[Symbol.asyncIterator]();
          const firstChunk = await iterator.next();

          if (firstChunk.done) {
            break;
          }

          const delta = firstChunk.value.choices?.[0]?.delta;

          // If it wants to call tools, we make a non-streaming call to parse JSON cleanly
          if (delta?.tool_calls) {
            const response = await client.chat.completions.create({
              model: modelName,
              messages: attemptMessages,
              tools: TOOLS,
              tool_choice: "auto",
              stream: false,
            });

            const choice = response.choices?.[0];
            if (!choice) break;

            const assistantMessage = choice.message;

            if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
              attemptMessages.push(assistantMessage);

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

              attemptMessages.push(...toolResults);
              loopCount++;
            } else {
              break; // Fallback text?
            }
          } else {
            // It's a text response! Stream it.
            finalStream = new ReadableStream({
              async start(controller) {
                if (delta?.content) {
                  controller.enqueue(new TextEncoder().encode(delta.content));
                }
                try {
                  while (true) {
                    const nextChunk = await iterator.next();
                    if (nextChunk.done) break;
                    
                    const content = nextChunk.value.choices?.[0]?.delta?.content;
                    if (content) {
                      controller.enqueue(new TextEncoder().encode(content));
                    }
                  }
                } catch (e) {
                  console.error("Stream reading error", e);
                }
                controller.close();
              }
            });
            break; // Break the tool loop
          }
        }

        if (finalStream) {
          console.log(`[Chat] ✅ Model used: ${modelName} (Streaming)`);
          return new Response(finalStream, {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "no-cache",
            },
          });
        } else {
          return NextResponse.json({
            role: "assistant",
            content: [{ type: "text", text: "Jawab generate karne mein masla hua. Dobara koshish karein." }]
          });
        }

      } catch (modelError: any) {
        const status = modelError?.status || modelError?.response?.status;
        console.warn(`[Chat] ❌ Model ${modelName} failed (${status}):`, modelError?.message);
        lastError = modelError;

        if ([429, 503, 502, 404, 400].includes(status)) {
          continue; 
        }

        throw modelError;
      }
    }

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
