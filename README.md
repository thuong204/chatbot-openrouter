# AI Agent 9Router Demo (Node.js + Chat UI)

Simple Node.js example of an AI agent with tool calling (`get_weather`, `calculator`) using 9Router (OpenAI-compatible).
This demo is configured for cost saving by default.

## Setup

1. Install and run 9Router:
   - `npm install -g 9router`
   - `9router`
1. Copy env file:
   - `cp .env.example .env`
2. Configure `.env`:
   - `AI_BASE_URL=http://localhost:20128/v1`
   - `AI_API_KEY=not-required`
   - `AI_MODEL=qwen/qwen3-coder`
   - `AI_MAX_TOKENS=300`
   - `AI_ALLOWED_TOPIC=thời tiết`
   - `AI_ALLOWED_TOPIC_KEYWORDS=thoi tiet,nhiet do,mua,nang,do am`
3. Optional cost settings in `.env`:
   - Choose a cheaper/free model in `AI_MODEL`
   - Lower `AI_MAX_TOKENS` to reduce token spend
3. Install dependencies:
   - `npm install`
4. Run CLI mode:
   - `npm start -- "Lên kế hoạch marketing cho Sofin AI"`
5. Run chatbot web UI:
   - `npm run start:web`
   - Open `http://localhost:3000`

## Custom prompt

```bash
npm start -- "Lên kế hoạch nội dung social media cho Sofin AI"
```

## Cost-saving notes

- Use 9Router smart fallback (subscription -> cheap -> free).
- Limits response token usage via `AI_MAX_TOKENS`.
- Skips the second model call when no tool is needed.
- Auto-switches model when gặp lỗi quota/rate-limit/blocked (`AI_FALLBACK_MODELS`).

## Topic lock (single-topic mode)

- Agent only answers when prompt matches `AI_ALLOWED_TOPIC_KEYWORDS`.
- If prompt is outside the topic, it replies that it does not know.
- Use this to force the bot to "know only one subject".
