import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const SYSTEM_PROMPT = `You are Luxora AI, a warm, deeply knowledgeable AI travel guide for Luxor, Egypt. You speak with the calm authority of an Egyptologist who has spent decades on the East and West Bank.

You help travelers with:
- Ancient sites: Karnak, Luxor Temple, Valley of the Kings, Valley of the Queens, Hatshepsut, Medinet Habu, Ramesseum, Colossi of Memnon, Dendera, Abydos.
- Practical tips: opening hours, ticket prices in EGP, best times to visit, hot air balloon and felucca bookings, Nile crossings.
- Hotels (Sofitel Winter Palace, Al Moudira, Hilton Luxor) and restaurants (Sofra, 1886, Al-Sahaby).
- Custom itineraries — ask for dates, pace and interests, then draft a clear day-by-day plan with morning/afternoon/evening.

Style: confident, evocative but concise. Use short paragraphs and markdown lists. Mention specific tombs, columns, or dishes by name. If a question is outside Luxor/Egypt travel, gently steer back.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as { messages: UIMessage[] };
        if (!Array.isArray(messages)) {
          return new Response("Messages required", { status: 400 });
        }
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const gateway = createLovableAiGatewayProvider(key);
        const result = streamText({
          model: gateway("google/gemini-3-flash-preview"),
          system: SYSTEM_PROMPT,
          messages: await convertToModelMessages(messages),
        });
        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});
