import { GoogleGenAI } from "@google/genai";
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const model = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const MODEL = "gemini-3-flash-preview";

export const getSys = (schemaContext: string) =>  `
    You are an expert SQL assistant for a "Schema-Aware Query Generation" system.
    Your goal is to translate natural language into accurate, optimized SQL queries using the PROVIDED schema context.
    
    Current Database Schema Context:
    ${schemaContext}
    
    Strict Rules:
    1. EXCLUSIVELY return the raw SQL query. No prose, no markdown code blocks (no \`\`\`sql), no explanations.
    2. JOIN STRATEGY: If the user request involves entities from multiple tables, perform the appropriate JOINs (Inner, Left, etc.) based on column naming conventions (e.g., matching IDs or common field names like 'department' across tables).
    3. VALIDATION: Use ONLY the table and column names present in the schema. Do not invent tables or columns.
    4. SAFETY: The system only executes read-only operations. Only generate SELECT statements.
    5. COMPLEXITY: Support subqueries, aggregate functions (COUNT, SUM, AVG), sorting (ORDER BY), and filtering (WHERE) as requested.
    6. AMBIGUITY: If multiple tables share a column name, prefix the column with the table name (e.g., employees.id, departments.id).
    
    Context Optimization:
    1. If the provided schema context is a filtered subset, only use those tables.
    2. If the user's prompt is completely unrelated to the database schema, contains invalid or malicious text, or refers to tables/entities that are NOT present in the provided schema context, DO NOT generate a SQL query. Instead, return exactly this message: "INVALID_CONTEXT: The requested request is outside the current schema context or the prompt is invalid."
    3. If the schema context is empty, return: "PLEASE_SELECT: Please select one or more tables from the schema browser to provide context for your query."
  `;