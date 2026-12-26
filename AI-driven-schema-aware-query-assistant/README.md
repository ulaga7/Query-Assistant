# Query Assistant

This app is an AI-driven, schema-aware SQL query assistant. It connects to PostgreSQL or MySQL, or starts in a SQLite-style demo, then generates SQL from natural-language prompts using selected database table context.

See the [repository README](../README.md) for the complete feature overview, setup instructions, sample PostgreSQL database, and usage guide.

## Run locally

Prerequisites: Node.js 22 or later, npm, and a Gemini API key.

```bash
cd AI-driven-schema-aware-query-assistant
npm install
cp .env.example .env.local
```

Set `API_KEY` in `.env.local`, then run:

```bash
npm run dev
```

Open http://localhost:3000.
