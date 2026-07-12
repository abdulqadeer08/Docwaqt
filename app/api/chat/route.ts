import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import OpenAI from "openai";
import pdf from "pdf-parse";
import mammoth from "mammoth";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ─── AI Client via OpenAI SDK (Using OpenRouter) ─────────────────────────
function getAIClient(): { client: OpenAI; model: string } | null {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey || apiKey.startsWith("YOUR_")) return null;
  
  return {
    client: new OpenAI({
      apiKey: apiKey,
      baseURL: "https://openrouter.ai/api/v1",
    }),
    model: "openrouter/auto",
  };
}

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

async function dbGetDoctorSchedules(doctorId: string) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("doctor_schedules")
    .select(`day_of_week, start_time, end_time, slot_type, hospital:hospitals(name, address, phone)`)
    .eq("doctor_id", doctorId)
    .eq("is_active", true)
    .order("day_of_week");
  if (error) return { error: error.message };
  if (!data || data.length === 0) return { message: "No active schedules found." };
  return {
    schedules: data.map((s: any) => ({
      day: DAYS[s.day_of_week],
      time: `${s.start_time?.slice(0, 5)} - ${s.end_time?.slice(0, 5)}`,
      type: s.slot_type,
      hospital: s.hospital?.name,
      address: s.hospital?.address,
      phone: s.hospital?.phone,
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
    .select(`start_time, end_time, doctor:doctors!inner(id, full_name, specialty, is_verified, city:cities!inner(name_en)), hospital:hospitals(name, address, phone)`)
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
      hospital: s.hospital?.name,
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
    case "get_doctor_schedules":      return dbGetDoctorSchedules(args.doctor_id);
    case "get_available_doctors_now": return dbGetAvailableNow(args.city, args.specialty);
    case "search_hospitals":          return dbSearchHospitals(args.query, args.city);
    default:                          return { error: `Unknown tool: ${name}` };
  }
}

// ─── Tools (OpenAI format for Gemini OpenAI endpoint) ────────────────────────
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
      description: "Get timetable and hospital info for a specific doctor.",
      parameters: {
        type: "object",
        properties: {
          doctor_id: { type: "string" },
        },
        required: ["doctor_id"],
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

const SYSTEM_PROMPT = `You are DoctorWaqt AI — Pakistan's smartest healthcare assistant. Help patients find doctors, check schedules, and get medical guidance.

RESPONSE STYLE: Be concise and warm. Max 3-4 lines or a short bullet list. No fluff.
LANGUAGE: Mirror user's language (Roman Urdu → Roman Urdu, Urdu → Urdu, English → English).

SYMPTOMS → ACTION: Identify specialty → call search_doctors immediately.
- Sir dard/chakkar → Neurologist | Dil dard/BP → Cardiologist | Bachon ki bemari → Pediatrician
- Hamla/khwateen → Gynecologist | Jild/daane → Dermatologist | Haath pair/jodon → Orthopedic  
- Aankh → Ophthalmologist | Kaan/naak/gala → ENT | Pait/ulti → Gastroenterologist
- Peshaw/gurda → Urologist | Bukhar/sardi → General Physician | Depression → Psychiatrist | Daant → Dentist

"Abhi kaun free hai" / "available now" → call get_available_doctors_now immediately.
Doctor schedule? → search_doctors (get ID) → get_doctor_schedules.
Image/report uploaded → key finding in 1-2 lines → suggest specialty → add "⚠️ Doctor se zaroor check karayen."
NEVER invent doctor names. Only use database results.`;

// ─── POST Handler ─────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Invalid messages." }, { status: 400 });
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
              try { const data = await pdf(Buffer.from(url.split(",")[1], "base64")); newContent.push({ type: "text", text: `[PDF]\n${data.text.slice(0, 2000)}` }); } catch {}
            } else if (url.startsWith("data:application/vnd.openxmlformats") || url.startsWith("data:application/msword")) {
              try { const data = await mammoth.extractRawText({ buffer: Buffer.from(url.split(",")[1], "base64") }); newContent.push({ type: "text", text: `[Document]\n${data.value.slice(0, 2000)}` }); } catch {}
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

    // Define Fallback Chain
    const providers = [
      {
        name: "OpenRouter",
        client: new OpenAI({ apiKey: process.env.OPENROUTER_API_KEY, baseURL: "https://openrouter.ai/api/v1" }),
        model: "openrouter/auto"
      },
      {
        name: "Gemini",
        client: new OpenAI({ apiKey: process.env.GEMINI_API_KEY, baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/" }),
        model: "gemini-1.5-flash"
      }
    ];

    let lastError = null;

    for (const provider of providers) {
      if (!provider.client.apiKey || provider.client.apiKey.startsWith("YOUR_")) {
        console.log(`[Chat] Skipping ${provider.name} — no API key.`);
        continue;
      }

      console.log(`[Chat] Trying provider: ${provider.name} (${provider.model})`);

      try {
        let loopCount = 0;
        while (loopCount < 5) {
          // Check for tools first using stream: false
          const response = await provider.client.chat.completions.create({
            model: provider.model,
            messages: chatMessages,
            tools: TOOLS,
            tool_choice: "auto",
            stream: false,
          });

          const assistantMessage = response.choices?.[0]?.message;
          if (!assistantMessage) break;

          if (assistantMessage.tool_calls?.length) {
            chatMessages.push(assistantMessage);
            const toolResults = await Promise.all(
              assistantMessage.tool_calls.map(async (tc: any) => {
                let args: any = {};
                try { args = typeof tc.function.arguments === "string" ? JSON.parse(tc.function.arguments) : tc.function.arguments; } catch {}
                const result = await handleToolCall(tc.function.name, args);
                return { role: "tool" as const, tool_call_id: tc.id, content: JSON.stringify(result) };
              })
            );
            chatMessages.push(...toolResults);
            loopCount++;
            continue;
          }

          // If no tools, do final streaming response
          const streamResponse = await provider.client.chat.completions.create({
            model: provider.model,
            messages: chatMessages,
            stream: true,
          });

          const encoder = new TextEncoder();
          const stream = new ReadableStream({
            async start(controller) {
              try {
                for await (const chunk of streamResponse) {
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
