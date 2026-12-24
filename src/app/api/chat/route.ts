import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from 'ai';
import { z } from 'zod';
import { verifyHumanRequest } from '@/lib/bot-guard';
import { getAtlasTree } from '@/lib/dal/atlas';
import { getEfforts, getPrices, getTripDetail, getTrips } from '@/lib/dal/trips';
import {
  buildLocalConciergeReply,
  matchAtlasDestinations,
  matchCatalogTrips,
} from '@/lib/ai/catalog-concierge';

const ChatRequestSchema = z.object({
  messages: z.array(z.custom<UIMessage>()).min(1).max(24),
  surface: z.enum(['search', 'explore', 'group']).optional(),
});

function extractTextFromUIMessage(msg: UIMessage | undefined): string {
  if (!msg) return '';
  if (Array.isArray(msg.parts)) {
    return msg.parts
      .filter((p): p is { type: 'text'; text: string } => p.type === 'text' && typeof p.text === 'string')
      .map((p) => p.text)
      .join(' ')
      .trim();
  }
  return '';
}

export async function POST(req: Request) {
  const botCheck = await verifyHumanRequest();
  if (!botCheck.allowed) {
    return Response.json({ error: botCheck.reason ?? 'Access denied' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid chat payload' }, { status: 400 });
  }

  const { messages, surface = 'search' } = parsed.data;
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
  const promptText = extractTextFromUIMessage(lastUserMsg).slice(0, 600);
  if (!promptText) {
    return Response.json({ error: 'Please type a travel question first.' }, { status: 400 });
  }

  const [trips, prices, efforts, atlas] = await Promise.all([
    getTrips(),
    getPrices(),
    getEfforts(),
    getAtlasTree(),
  ]);

  const hasGatewayCreds = Boolean(
    process.env.AI_GATEWAY_API_KEY ||
      (process.env.VERCEL === '1' && process.env.VERCEL_OIDC_TOKEN)
  );

  if (hasGatewayCreds) {
    try {
      const modelMessages = await convertToModelMessages(messages);
      const result = streamText({
        model: 'google/gemini-2.5-flash',
        system: [
          'You are the Camino Volunteer & Group Travel Concierge.',
          `Current screen context: ${surface}.`,
          'Only recommend trips and Atlas destinations returned by your tools.',
          'Always include exact trip paths like /trips/turtle or Atlas explore links like /explore?level=places&cont=middleeast&country=ps&city=jrs when suggesting a destination.',
          'Keep answers concise, helpful, and grounded in real database facts.',
        ].join(' '),
        messages: modelMessages,
        stopWhen: stepCountIs(4),
        timeout: { totalMs: 60_000, chunkMs: 15_000 },
        tools: {
          searchTrips: tool({
            description: 'Search Camino active volunteer and adventure trips by query, category, budget (EUR), or effort.',
            inputSchema: z.object({
              query: z.string().optional(),
              category: z.enum(['all', 'volunteer', 'adventure', 'family', 'seniors']).optional(),
              maxPriceEur: z.number().optional(),
              effort: z.enum(['Any', 'Easy', 'Moderate', 'Challenging']).optional(),
            }),
            execute: async (input) => matchCatalogTrips(trips, prices, efforts, input),
          }),
          searchDestinations: tool({
            description: 'Search cities and countries across Camino’s 195-country World Atlas.',
            inputSchema: z.object({
              query: z.string().min(2),
            }),
            execute: async ({ query }) => matchAtlasDestinations(atlas, query, 6),
          }),
          getTripItinerary: tool({
            description: 'Fetch full description and itinerary highlights for a specific trip id.',
            inputSchema: z.object({
              tripId: z.string(),
            }),
            execute: async ({ tripId }) => getTripDetail(tripId),
          }),
        },
      });

      const stream = createUIMessageStream({
        execute: async ({ writer }) => {
          const reader = result.toUIMessageStream().getReader();
          let emittedText = false;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value.type === 'text-delta') emittedText = true;
            // A timeout arrives as 'abort' rather than 'error'.
            if ((value.type === 'error' || value.type === 'abort') && !emittedText) {
              const fallbackId = `camino-fb-${Date.now()}`;
              const fallbackText = buildLocalConciergeReply(
                promptText,
                trips,
                prices,
                efforts,
                atlas
              );
              writer.write({ type: 'text-start', id: fallbackId });
              writer.write({ type: 'text-delta', id: fallbackId, delta: fallbackText });
              writer.write({ type: 'text-end', id: fallbackId });
              return;
            }
            writer.write(value);
          }
        },
      });

      return createUIMessageStreamResponse({ stream });
    } catch (err) {
      console.warn('[ai-chat] falling back to catalog matcher:', err);
    }
  }

  // Deterministic database-backed stream fallback when AI Gateway credentials are absent
  const replyText = buildLocalConciergeReply(promptText, trips, prices, efforts, atlas);
  const textId = `camino-msg-${Date.now()}`;

  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      writer.write({ type: 'text-start', id: textId });
      writer.write({ type: 'text-delta', id: textId, delta: replyText });
      writer.write({ type: 'text-end', id: textId });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
