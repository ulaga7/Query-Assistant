import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import mysql from "mysql2/promise";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mock SQLite for the prototype demo since native bindings have GLIBC issues in this environment
const mockSqliteData = {
  employees: [
    { id: 1, name: "John Doe", department: "Engineering", salary: 80000 },
    { id: 2, name: "Jane Smith", department: "Marketing", salary: 75000 },
    { id: 3, name: "Bob Johnson", department: "Engineering", salary: 90000 },
  ],
  departments: [
    { id: 1, dept_name: "Engineering", manager: "Alice" },
    { id: 2, dept_name: "Marketing", manager: "Bob" },
  ]
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/db/connect", async (req, res) => {
    const { type, host, port, user, password, database, sqlitePath } = req.body;

    try {
      let schema: any = [];

      if (type === "postgres") {
        const client = new pg.Client({ host, port, user, password, database });
        await client.connect();
        const result = await client.query(`
          SELECT table_name, column_name, data_type 
          FROM information_schema.columns 
          WHERE table_schema = 'public'
          ORDER BY table_name, ordinal_position;
        `);
        await client.end();
        schema = result.rows;
      } else if (type === "mysql") {
        const connection = await mysql.createConnection({ host, port, user, password, database });
        const [rows] = await connection.execute(`
          SELECT table_name as table_name, column_name as column_name, data_type as data_type
          FROM information_schema.columns 
          WHERE table_schema = ?
          ORDER BY table_name, ordinal_position;
        `, [database]);
        await connection.end();
        schema = rows;
      } else if (type === "sqlite") {
        // Return mock schema for SQLite demo
        schema = [
          { table_name: "employees", column_name: "id", data_type: "INTEGER" },
          { table_name: "employees", column_name: "name", data_type: "TEXT" },
          { table_name: "employees", column_name: "department", data_type: "TEXT" },
          { table_name: "employees", column_name: "salary", data_type: "REAL" },
          { table_name: "departments", column_name: "id", data_type: "INTEGER" },
          { table_name: "departments", column_name: "dept_name", data_type: "TEXT" },
          { table_name: "departments", column_name: "manager", data_type: "TEXT" },
        ];
      }

      res.json({ success: true, schema });
    } catch (error: any) {
      console.error("Connection error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/db/query", async (req, res) => {
    const { type, host, port, user, password, database, sqlitePath, sql } = req.body;

    try {
      let results: any = [];

      if (type === "postgres") {
        const client = new pg.Client({ host, port, user, password, database });
        await client.connect();
        const result = await client.query(sql);
        await client.end();
        results = result.rows;
      } else if (type === "mysql") {
        const connection = await mysql.createConnection({ host, port, user, password, database });
        const [rows] = await connection.execute(sql);
        await connection.end();
        results = rows;
      } else if (type === "sqlite") {
        // Simple mock query runner for the demo
        const lowerSql = sql.toLowerCase();
        
        // Handle basic join demo
        if (lowerSql.includes("employees") && lowerSql.includes("departments") && lowerSql.includes("join")) {
          results = mockSqliteData.employees.map(emp => {
            const dept = mockSqliteData.departments.find(d => d.dept_name === emp.department);
            return {
              ...emp,
              ...dept,
              id: emp.id // Keep employee ID
            };
          });
        } else if (lowerSql.includes("from employees")) {
          results = mockSqliteData.employees;
        } else if (lowerSql.includes("from departments")) {
          results = mockSqliteData.departments;
        } else {
          results = [{ message: "Mock query executed successfully (SQLite mode)" }];
        }
      }

      res.json({ success: true, results });
    } catch (error: any) {
      console.error("Query error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
