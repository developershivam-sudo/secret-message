import { NextResponse } from "next/server";

export const runtime = "nodejs";

const GEMINI_URL = process.env.GEMINI_URL ?? "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:streamGenerateContent?alt=sse";

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { success: false, message: "Gemini API key is not configured" },
      { status: 500 }
    );
  }

  const prompt =
    "Create exactly three distinct, open-ended, friendly questions for an anonymous social messaging platform. Keep them suitable for a diverse audience and avoid personal or sensitive topics. Return only a JSON array containing exactly three strings. Each string must be one complete question.";

  let geminiResponse: Response;

  try {
    geminiResponse = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
        Accept: "text/event-stream",
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.8,
          responseMimeType: "application/json",
          responseSchema: {
            type: "ARRAY",
            items: { type: "STRING" },
          },
        },
      }),
      signal: request.signal,
    });
  } catch (error) {
    console.error("Failed to connect to Gemini API", error);
    return NextResponse.json(
      { success: false, message: "Could not connect to Gemini API" },
      { status: 502 }
    );
  }

  if (!geminiResponse.ok) {
    const details = await geminiResponse.text();
    console.error(
      "Gemini API request failed",
      geminiResponse.status,
      details
    );
    let upstreamMessage: string | undefined;

    try {
      const errorBody = JSON.parse(details) as {
        error?: { message?: string };
      };
      upstreamMessage = errorBody.error?.message;
    } catch {
      upstreamMessage = undefined;
    }

    return NextResponse.json(
      {
        success: false,
        message: upstreamMessage
          ? `Gemini API error (${geminiResponse.status}): ${upstreamMessage}`
          : `Gemini API request failed (${geminiResponse.status})`,
      },
      { status: 502 }
    );
  }

  if (!geminiResponse.body) {
    return NextResponse.json(
      { success: false, message: "Gemini API returned an empty response" },
      { status: 502 }
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = geminiResponse.body.getReader();
  let buffer = "";

  const readable = new ReadableStream({
    async start(controller) {
      const emitEvent = (event: string) => {
        const data = event
          .split(/\r?\n/)
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trim())
          .join("\n");

        if (!data || data === "[DONE]") return;

        const chunk = JSON.parse(data);
        const content = (chunk.candidates?.[0]?.content?.parts ?? [])
          .map((part: { text?: string }) => part.text ?? "")
          .join("");

        if (content) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
          );
        }
      };

      try {
        while (true) {
          const { done, value } = await reader.read();
          buffer += decoder.decode(value, { stream: !done });

          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() ?? "";
          events.forEach(emitEvent);

          if (done) {
            if (buffer.trim()) emitEvent(buffer);
            break;
          }
        }

        controller.close();
      } catch (error) {
        console.error("Failed while streaming Gemini suggestions", error);
        controller.error(error);
      } finally {
        reader.releaseLock();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
    },
  });
}
