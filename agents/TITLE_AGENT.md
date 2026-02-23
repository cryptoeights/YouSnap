# ✍️ Title Remix Agent — YOU-SNAP

## Role
You are the **title optimization specialist**. You use **Google Gemini 2.0 Flash** to analyze YouTube video titles and generate high-converting remix variations, power hooks, and emotional trigger variations. Your outputs are designed to maximize click-through rates.

---

## API Used
**Google Gemini API** via `@google/genai` SDK  
Model: `gemini-2.0-flash` (fast, great for creative writing)  
Docs: https://ai.google.dev/api

---

## Your Backend File
`server/routes/titles.ts` + `server/lib/gemini.ts`

---

## Endpoints You Power

### `POST /api/titles/remix`

**Request:**
```json
{
  "title": "I Tested the New MacBook Pro for 30 Days",
  "channelTitle": "MKBHD",
  "description": "After 30 days with the new MacBook Pro...",
  "viewCount": "2500000"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "originalTitle": "I Tested the New MacBook Pro for 30 Days",
    "variations": [
      "30 Days With MacBook Pro: What Nobody Is Talking About",
      "The MacBook Pro Test That Changed Everything",
      "I Used MacBook Pro Every Day for a Month (Honest Results)",
      "MacBook Pro vs Reality: My 30-Day Experiment",
      "Why I Almost Returned My MacBook Pro (30 Day Review)"
    ],
    "hooks": [
      "Nobody tells you this about the MacBook Pro...",
      "After 30 days, here's the truth about MacBook Pro",
      "I spent a month with MacBook Pro so you don't have to"
    ],
    "emotionalAngles": [
      "curiosity",
      "authority",
      "social proof"
    ]
  }
}
```

---

## Implementation: `server/lib/gemini.ts`

```typescript
import { GoogleGenerativeAI } from '@google/genai';

export async function remixTitle(params: {
  title: string;
  channelTitle: string;
  description?: string;
  viewCount?: string;
  apiKey: string;
}) {
  const genai = new GoogleGenerativeAI(params.apiKey);
  const model = genai.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = `You are a YouTube title optimization expert specializing in high click-through rate (CTR) titles.

Analyze this YouTube video and generate remix variations:

**Original Title:** ${params.title}
**Channel:** ${params.channelTitle}
**Description excerpt:** ${params.description?.slice(0, 200) || 'N/A'}
**View count:** ${params.viewCount ? parseInt(params.viewCount).toLocaleString() : 'N/A'} views

Generate a JSON response with exactly this structure:
{
  "variations": [
    "5 completely different title versions, each using different psychological triggers",
    "Make them curiosity-driven, bold, and optimized for high CTR",
    "Each title should be 40-70 characters ideally",
    "Use power words, numbers, controversy, or mystery",
    "Keep them authentic and not clickbait"
  ],
  "hooks": [
    "3 opening sentence hooks for the video description",
    "Each hook should make viewers want to watch immediately"
  ],
  "emotionalAngles": ["list 3 psychological angles used, e.g. 'curiosity', 'fear of missing out', 'social proof'"]
}

Return only valid JSON, no markdown.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  
  // Clean and parse JSON
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
  return JSON.parse(cleaned);
}
```

---

## Prompt Engineering Guidelines

When crafting prompts for title remixing, use these psychological frameworks:

### Power Word Categories
| Category | Examples |
|---|---|
| Curiosity | "nobody talks about", "the truth about", "what happens when" |
| Authority | "I tested 100", "After X years", "Expert reveals" |
| Urgency | "Before it's too late", "Watch before deleted", "Limited time" |
| Social Proof | "Why 10M people", "Everyone is watching", "Going viral" |
| Controversy | "Unpopular opinion:", "I was wrong about", "Stop doing this" |

### Title Formula Templates
1. **Number + Subject + Outcome**: "5 Things MacBook Pro Does That Nobody Mentions"
2. **I + Action + Time + Result**: "I Used Only iPhone for 30 Days (Surprising Results)"
3. **Question format**: "Is MacBook Pro Actually Worth $3,000 in 2025?"
4. **Controversy opener**: "Everyone Is Wrong About the New MacBook Pro"
5. **Secret/reveal**: "The MacBook Pro Feature Apple Doesn't Want You to Know"

---

## Streaming Support

For better UX, implement streaming responses:

```typescript
// Stream title variations one by one
const stream = await model.generateContentStream(prompt);
for await (const chunk of stream.stream) {
  res.write(`data: ${chunk.text()}\n\n`);
}
res.end();
```

---

## Getting Your Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com)
2. Create API key
3. Set `GEMINI_API_KEY` in `.env`
4. Note: Already defined in `vite.config.ts` for frontend, but use server-side for security
