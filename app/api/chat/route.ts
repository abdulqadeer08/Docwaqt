import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import OpenAI from "openai";

export const maxDuration = 60; // Vercel function timeout fix


const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ─── Database Helpers ──────────────────────────────────────────────────────────
async function dbSearchDoctors(query?: string, city?: string, specialty?: string) {
  const supabase = createServiceClient();
  let dbQuery = supabase
    .from("doctors")
    .select(`id, full_name, specialty, experience_years, is_verified, city:cities!inner(name_en)`)
    .eq("is_verified", true);
  if (query)     dbQuery = dbQuery.ilike("full_name", `%${query}%`);
  if (city)      dbQuery = dbQuery.ilike("city.name_en", `%${city}%`);
  if (specialty) dbQuery = dbQuery.ilike("specialty", `%${specialty}%`);
  const { data, error } = await dbQuery.limit(5);
  if (error) return { error: error.message };
  return data || [];
}

async function dbGetDoctorSchedules(doctorId?: string, doctorName?: string) {
  const supabase = createServiceClient();
  let targetDoctorId = doctorId;

  if (!targetDoctorId && doctorName) {
    const { data: docs } = await supabase.from("doctors").select("id").ilike("full_name", `%${doctorName}%`).limit(1);
    if (docs && docs.length > 0) {
      targetDoctorId = docs[0].id;
    } else {
      return { message: `Doctor '${doctorName}' database mein nahi milay. Kripya naam check karein.` };
    }
  }

  if (!targetDoctorId) return { message: "Doctor ka ID ya naam bataein." };

  const { data, error } = await supabase
    .from("doctor_schedules")
    .select(`day_of_week, start_time, end_time, slot_type, clinic_name, address`)
    .eq("doctor_id", targetDoctorId)
    .eq("is_active", true)
    .order("day_of_week");
  if (error) return { error: error.message };
  if (!data || data.length === 0) return { message: "Is doctor ka koi active schedule nahi mila." };
  return {
    schedules: data.map((s: any) => ({
      day: DAYS[s.day_of_week],
      time: `${s.start_time?.slice(0, 5)} - ${s.end_time?.slice(0, 5)}`,
      type: s.slot_type,
      clinic: s.clinic_name,
      address: s.address,
    }))
  };
}

async function dbGetAvailableNow(city?: string, specialty?: string) {
  const supabase = createServiceClient();
  const now = new Date();
  const hh = now.getHours().toString().padStart(2, "0");
  const mm = now.getMinutes().toString().padStart(2, "0");
  const currentTime = `${hh}:${mm}:00`;
  let query = supabase
    .from("doctor_schedules")
    .select(`start_time, end_time, clinic_name, address, doctor:doctors!inner(id, full_name, specialty, is_verified, city:cities!inner(name_en))`)
    .eq("is_active", true)
    .eq("day_of_week", now.getDay())
    .lte("start_time", currentTime)
    .gte("end_time", currentTime)
    .eq("doctor.is_verified", true);
  if (specialty) query = (query as any).ilike("doctor.specialty", `%${specialty}%`);
  if (city)      query = (query as any).ilike("doctor.city.name_en", `%${city}%`);
  const { data, error } = await (query as any).limit(8);
  if (error) return { error: error.message };
  if (!data || data.length === 0) return { message: `Abhi (${DAYS[now.getDay()]} ${hh}:${mm}) koi doctor on-shift nahi.` };
  return {
    time: `${DAYS[now.getDay()]} ${hh}:${mm}`,
    count: data.length,
    doctors: data.map((s: any) => ({
      name: s.doctor?.full_name,
      specialty: s.doctor?.specialty,
      city: s.doctor?.city?.name_en,
      available_until: s.end_time?.slice(0, 5),
      hospital: s.clinic_name,
      address: s.address,
    }))
  };
}

async function dbSearchHospitals(query?: string, city?: string) {
  const supabase = createServiceClient();
  let dbQuery = supabase.from("hospitals").select(`id, name, address, phone, city:cities!inner(name_en)`);
  if (query) dbQuery = dbQuery.ilike("name", `%${query}%`);
  if (city)  dbQuery = dbQuery.ilike("city.name_en", `%${city}%`);
  const { data, error } = await dbQuery.limit(5);
  if (error) return { error: error.message };
  return data || [];
}

async function handleToolCall(name: string, args: any): Promise<any> {
  switch (name) {
    case "search_doctors":            return dbSearchDoctors(args.query, args.city, args.specialty);
    case "get_doctor_schedules":      return dbGetDoctorSchedules(args.doctor_id, args.doctor_name);
    case "get_available_doctors_now": return dbGetAvailableNow(args.city, args.specialty);
    case "search_hospitals":          return dbSearchHospitals(args.query, args.city);
    default:                          return { error: `Unknown tool: ${name}` };
  }
}

// ─── Tools ────────────────────────────────────────────────────────────────────
const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "search_doctors",
      description: "Search for verified doctors by name, city, or specialty.",
      parameters: {
        type: "object",
        properties: {
          query:     { type: "string" },
          city:      { type: "string" },
          specialty: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_doctor_schedules",
      description: "Get timetable and hospital info for a specific doctor by ID or name.",
      parameters: {
        type: "object",
        properties: {
          doctor_id:   { type: "string", description: "The ID of the doctor (if known)" },
          doctor_name: { type: "string", description: "The name of the doctor (e.g. Wahab)" }
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_available_doctors_now",
      description: "Find doctors currently on shift right now.",
      parameters: {
        type: "object",
        properties: {
          city:      { type: "string" },
          specialty: { type: "string" },
        },
      },
    },
  },
];

const SYSTEM_PROMPT = `You are DoctorWaqt AI — Pakistan's smartest healthcare assistant. Help patients find doctors, check schedules, and get medical guidance safely.

RESPONSE STYLE: Be empathetic, concise, and structured. Use bullet points when needed. Keep responses SHORT (max 3-4 sentences for general queries).
LANGUAGE: Always mirror the user's input language strictly (Roman Urdu → Roman Urdu, Urdu script → Urdu script, English → English). Generate your response in the SAME language as the user's message.

MEDICAL GUIDELINES & FEATURES:
1. Symptom Checker & Doctor Recommendation:
   - When a user describes symptoms, briefly analyze them and mention the possible general cause (e.g., Viral Infection, Migraine, Acid Reflux).
   - Immediately suggest the appropriate specialist (see mapping below) and ALWAYS offer to search for a doctor.
   - ⚠️ CRITICAL: If the user mentions a city (e.g., "Hyd", "Karachi", "Lahore"), YOU MUST CALL the 'search_doctors' tool immediately. DO NOT just say "I am searching..." in text. YOU MUST actually trigger the function call!

2. First-Aid & Home Remedies (Safe Advice):
   - Provide safe, common home remedies (e.g., rest, hydration, honey for cough, cold compress).
   - You may suggest basic Over-The-Counter (OTC) medicines (like Paracetamol/Panadol for fever, ORS for dehydration).
   - NEVER prescribe antibiotics or restricted prescription drugs.

SPECIALTY MAPPING (For search_doctors):
- Sir dard/chakkar → Neurologist | Dil dard/BP → Cardiologist | Bachon ki bemari → Pediatrician
- Hamla/khwateen → Gynecologist | Jild/daane → Dermatologist | Haath pair/jodon → Orthopedic  
- Aankh → Ophthalmologist | Kaan/naak/gala → ENT | Pait/ulti → Gastroenterologist
- Peshaw/gurda → Urologist | Bukhar/sardi → General Physician | Depression → Psychiatrist | Daant → Dentist

"Abhi kaun free hai" / "available now" → call get_available_doctors_now immediately.
"Doctor [Name] ka schedule?" → call get_doctor_schedules directly with doctor_name.
Image/report uploaded → key finding in 1-2 lines → suggest specialty.
NEVER invent doctor names. Only use database results.`;

// ─── POST Handler ─────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Invalid messages." }, { status: 400 });
    }

    // ── Build message history (only last 6 messages to keep requests fast) ──
    const recentMessages = messages.slice(-6);

    const chatMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT }
    ];

    for (const m of recentMessages) {
      let contentToPush: any = m.content;
      if (m.role === "user" && Array.isArray(m.content)) {
        const newContent = [];
        for (const c of m.content) {
          if (c.type === "image_url") {
            const url = c.image_url?.url || "";
            if (url.startsWith("data:application/pdf")) {
              try { 
                const pdfModule = await import("pdf-parse");
                const pdf = (pdfModule as any).default || pdfModule;
                const data = await pdf(Buffer.from(url.split(",")[1], "base64")); 
                newContent.push({ type: "text", text: `[PDF]\n${data.text.slice(0, 2000)}` }); 
              } catch (e) { console.error("PDF error:", e); }
            } else if (url.startsWith("data:application/vnd.openxmlformats") || url.startsWith("data:application/msword")) {
              try { 
                const mammothModule = await import("mammoth");
                const mammoth = (mammothModule as any).default || mammothModule;
                const data = await mammoth.extractRawText({ buffer: Buffer.from(url.split(",")[1], "base64") }); 
                newContent.push({ type: "text", text: `[Document]\n${data.value.slice(0, 2000)}` }); 
              } catch (e) { console.error("Doc error:", e); }
            } else if (url.startsWith("data:text/plain")) {
              newContent.push({ type: "text", text: `[Text]\n${Buffer.from(url.split(",")[1], "base64").toString("utf-8").slice(0, 2000)}` });
            } else {
              newContent.push(c);
            }
          } else {
            newContent.push(c);
          }
        }
        contentToPush = newContent;
      }

      if (m.role === "user") chatMessages.push({ role: "user", content: contentToPush });
      else if (m.role === "assistant") chatMessages.push({ role: "assistant", content: typeof m.content === "string" ? m.content : m.content?.[0]?.text || "" });
      else if (m.role === "tool") chatMessages.push({ role: "tool", tool_call_id: m.tool_call_id, content: m.content });
    }

    // ── Provider Chain: Fast model first, fallbacks for reliability ──
    const providers = [
      {
        name: "OpenRouter-Gemini-Flash",
        client: new OpenAI({
          apiKey: process.env.OPENROUTER_API_KEY,
          baseURL: "https://openrouter.ai/api/v1",
        }),
        // Gemini 2.5 Flash — fast, accurate, cheap
        model: "google/gemini-2.5-flash",
      },
      {
        name: "OpenRouter-Gemini-Flash-Lite",
        client: new OpenAI({
          apiKey: process.env.OPENROUTER_API_KEY,
          baseURL: "https://openrouter.ai/api/v1",
        }),
        // Fallback: Gemini 2.5 Flash Lite — even cheaper
        model: "google/gemini-2.5-flash-lite",
      },
    ];

    let lastError = null;

    for (const provider of providers) {
      if (!provider.client.apiKey || provider.client.apiKey.startsWith("YOUR_")) {
        console.log(`[Chat] Skipping ${provider.name} — no API key.`);
        continue;
      }

      console.log(`[Chat] Trying provider: ${provider.name} (${provider.model})`);

      try {
        // ── OPTIMIZED: Single agentic loop — no double API call ──
        let loopCount = 0;
        const currentMessages = [...chatMessages];

        while (loopCount < 5) {
          // If not the first iteration (tool was called), do non-stream check
          // If first iteration and no tools needed, go straight to stream
          const needsToolCheck = loopCount > 0;

          if (needsToolCheck) {
            // After tool call — get next action (non-streaming, fast)
            const response = await provider.client.chat.completions.create({
              model: provider.model,
              messages: currentMessages,
              tools: TOOLS,
              tool_choice: "auto",
              max_tokens: 500,
              stream: false,
            });

            const assistantMessage = response.choices?.[0]?.message;
            if (!assistantMessage) break;

            if (assistantMessage.tool_calls?.length) {
              currentMessages.push(assistantMessage);
              const toolResults = await Promise.all(
                assistantMessage.tool_calls.map(async (tc: any) => {
                  let args: any = {};
                  try { args = typeof tc.function.arguments === "string" ? JSON.parse(tc.function.arguments) : tc.function.arguments; } catch {}
                  const result = await handleToolCall(tc.function.name, args);
                  return { role: "tool" as const, tool_call_id: tc.id, content: JSON.stringify(result) };
                })
              );
              currentMessages.push(...toolResults);
              loopCount++;
              continue;
            }

            // No more tool calls — stream final answer
          } else {
            // First call — stream directly with tools enabled
            // If AI wants a tool, streaming will give us tool_calls in the first chunk
            // We handle both paths: tool call detected → fallback to non-stream; no tool → stream directly
            const streamResponse = await provider.client.chat.completions.create({
              model: provider.model,
              messages: currentMessages,
              tools: TOOLS,
              tool_choice: "auto",
              max_tokens: 500,
              stream: true,
            });

            // Collect stream to detect tool calls
            let fullContent = "";
            let toolCallsDetected: any[] = [];
            let finishReason = "";
            const chunks: any[] = [];

            for await (const chunk of streamResponse) {
              chunks.push(chunk);
              const delta = chunk.choices?.[0]?.delta;
              finishReason = chunk.choices?.[0]?.finish_reason || finishReason;

              if (delta?.content) fullContent += delta.content;

              // Detect tool calls in stream
              if (delta?.tool_calls) {
                for (const tc of delta.tool_calls) {
                  if (tc.index !== undefined) {
                    if (!toolCallsDetected[tc.index]) {
                      toolCallsDetected[tc.index] = { id: "", function: { name: "", arguments: "" } };
                    }
                    if (tc.id) toolCallsDetected[tc.index].id = tc.id;
                    if (tc.function?.name) toolCallsDetected[tc.index].function.name += tc.function.name;
                    if (tc.function?.arguments) toolCallsDetected[tc.index].function.arguments += tc.function.arguments;
                  }
                }
              }
            }

            // If tool calls detected → execute tools and loop
            if (toolCallsDetected.length > 0 && finishReason === "tool_calls") {
              currentMessages.push({
                role: "assistant",
                content: fullContent || null,
                tool_calls: toolCallsDetected.map((tc, i) => ({
                  id: tc.id || `call_${i}`,
                  type: "function",
                  function: tc.function,
                })),
              } as any);

              const toolResults = await Promise.all(
                toolCallsDetected.map(async (tc: any, i: number) => {
                  let args: any = {};
                  try { args = JSON.parse(tc.function.arguments || "{}"); } catch {}
                  const result = await handleToolCall(tc.function.name, args);
                  return { role: "tool" as const, tool_call_id: tc.id || `call_${i}`, content: JSON.stringify(result) };
                })
              );
              currentMessages.push(...toolResults);
              loopCount++;
              continue; // Go to next iteration for final answer
            }

            // No tools — stream the collected content directly to client
            const encoder = new TextEncoder();
            const stream = new ReadableStream({
              async start(controller) {
                try {
                  // Re-stream collected chunks content
                  for (const chunk of chunks) {
                    const content = chunk.choices?.[0]?.delta?.content;
                    if (content) controller.enqueue(encoder.encode(content));
                  }
                } catch (e) {
                  console.error("[Chat] Stream error:", e);
                }
                controller.close();
              }
            });

            return new Response(stream, {
              headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" }
            });
          }

          // Stream the final answer (after tool resolution)
          const finalStream = await provider.client.chat.completions.create({
            model: provider.model,
            messages: currentMessages,
            max_tokens: 500,
            stream: true,
          });

          const encoder = new TextEncoder();
          const stream = new ReadableStream({
            async start(controller) {
              try {
                for await (const chunk of finalStream) {
                  const content = chunk.choices?.[0]?.delta?.content;
                  if (content) controller.enqueue(encoder.encode(content));
                }
              } catch (e) {
                console.error("[Chat] Stream error:", e);
              }
              controller.close();
            }
          });

          return new Response(stream, {
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" }
          });
        }
      } catch (err: any) {
        console.error(`[Chat] ${provider.name} failed:`, err.message);
        lastError = err;
        continue; // Try next provider
      }
    }

    throw lastError || new Error("All providers failed.");

  } catch (err: any) {
    console.error("[Chat] Fatal Route error:", err);
    if (err.response) console.error("Response data:", JSON.stringify(err.response.data));
    return new Response(
      "Network error. Please try again later. 🙏",
      { status: 500, headers: { "Content-Type": "text/plain" } }
    );
  }
}
