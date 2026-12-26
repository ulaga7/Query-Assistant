# AI-Driven Schema-Aware Query Assistant

A web-based SQL query assistant that generates database queries from natural-language requests. It connects to a database, reads the public schema, lets you select the relevant tables, and sends that selected schema context to Gemini before generating SQL.

The project is a dissertation prototype built with React, Vite, Express, TypeScript, and Tailwind CSS.

## Features

- Natural-language to SQL generation with Google Gemini
- Schema browser for PostgreSQL and MySQL databases
- Table selection to limit the AI's available schema context
- Editable generated SQL
- Query execution and tabular result display
- Built-in SQLite-style demo with sample `employees` and `departments` tables
- Docker Compose setup for a sample PostgreSQL database

## Supported databases

| Database | Local support |
| --- | --- |
| PostgreSQL | Real connection and query execution |
| MySQL | Real connection and query execution |
| SQLite | In-memory mock implementation for the demo |

The SQLite mode does not read or write a real SQLite file. It returns a mock schema and executes a few basic demo query patterns.

## Prerequisites

- Node.js 22 or later
- npm
- A Google Gemini API key
- Docker and Docker Compose for the provided PostgreSQL sample database
- PostgreSQL or MySQL if you want to connect to an existing database

## Local setup

### 1. Clone the repository

```bash
git clone https://github.com/ulaga7/Query-Assistant.git
cd Query-Assistant
```

### 2. Configure the Gemini API key

```bash
cd AI-driven-schema-aware-query-assistant
cp .env.example .env.local
```

Open `.env.local` and set your key:

```dotenv
API_KEY=your_gemini_api_key
```

Never commit `.env.local` or add a real API key to source files.

### 3. Install dependencies

```bash
npm install
```

### 4. Start the application

```bash
npm run dev
```

Open http://localhost:3000.

## Using the app

1. Open the **Connection** tab.
2. Choose PostgreSQL, MySQL, or SQLite.
3. Enter the connection details and establish the connection.
4. Open **AI Assistant**.
5. Select one or more tables in the schema browser.
6. Describe the data you want in natural language.
7. Review the generated SQL, edit it if needed, and run it.

The default SQLite demo is ready to use without another database setup.

## Run the sample PostgreSQL database

The `Postgres` directory contains Docker Compose configuration and initialization SQL for a sample relational database.

From the repository root:

```bash
cd Postgres
docker compose up -d
```

The database initializes with tables for users, addresses, categories, products, orders, order items, payments, reviews, suppliers, and product suppliers.

Use these values in the app's PostgreSQL connection form:

| Field | Value |
| --- | --- |
| Host | `localhost` |
| Port | `5432` |
| User | `admin` |
| Password | `Pass` |
| Database | `db` |

Stop the container when finished:

```bash
docker compose down
```

Docker Compose does not define a named volume, so `docker compose down` removes the database container and the initialization scripts run again when a new container is created.

## Available scripts

Run these commands inside `AI-driven-schema-aware-query-assistant`:

```bash
npm run dev    # Start Express with Vite middleware
npm run build  # Create the production build in dist/
npm run preview # Preview the Vite build
npm run lint   # Run TypeScript type checking
npm run clean  # Remove dist/
```

For the local development server, use `npm run dev`.

## Project structure

```text
Query-Assistant/
├── AI-driven-schema-aware-query-assistant/
│   ├── src/          # React UI components and application entry point
│   ├── lib/          # Gemini model configuration and SQL system prompt
│   ├── server.ts     # Express API, database connections, and Vite middleware
│   ├── package.json
│   └── vite.config.ts
└── Postgres/
    ├── docker-compose.yml
    └── init/         # PostgreSQL schema and sample data
```
