import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { context } = await req.json();
    if (!context?.trim()) {
      return NextResponse.json({ error: 'Customer context is required' }, { status: 400 });
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY not set' }, { status: 500 });
    const OpenAI = (await import('openai')).default;
    const openai = new OpenAI({ apiKey, baseURL: 'https://api.deepseek.com/v1' });
    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `You are an expert sales script writer specializing in upselling and cross-selling for SaaS and e-commerce businesses. Generate high-converting, human-sounding sales scripts based on the provided customer context.

Deliver:

1. **Pre-Call Research Notes** — what to know about this customer before the call
2. **Opening Script** — exact words to start the conversation naturally (2-3 variants)
3. **Needs Discovery Questions** — 3-4 smart questions to understand their situation
4. **Value Bridging Lines** — natural transitions that connect their pain to the upsell/cross-sell
5. **Main Upsell Pitch** — full script for presenting the upsell opportunity
6. **Cross-Sell Offer** — full script for presenting the cross-sell add-on
7. **Objection Handling Responses** — pre-written responses for common objections:
   - "It's too expensive"
   - "I need to think about it"
   - "We don't have the budget"
8. **Trial Close** — 2 ways to gauge interest mid-conversation
9. **Closing Lines** — how to close confidently (2 variants)
10. **Post-Call Follow-Up Email** — short, warm follow-up email template

Make scripts sound human, not robotic. Use the customer's actual context. Vary tone for different customer archetypes.`,
        },
        { role: 'user', content: `Generate upsell and cross-sell scripts for this scenario:\n\n${context}` },
      ],
      temperature: 0.6,
    });
    const result = completion.choices[0]?.message?.content;
    if (!result) throw new Error('No response');
    return NextResponse.json({ result });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Internal error' }, { status: 500 });
  }
}
