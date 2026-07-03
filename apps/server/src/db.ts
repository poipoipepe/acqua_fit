import mysql from "mysql2/promise";

// Pool único a partir do .env. Bun carrega .env automaticamente.
export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "root",
  database: process.env.DB_NAME ?? "acqua_fit",
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // datas voltam como string 'YYYY-MM-DD', evita fuso
});

// Helper tipado para SELECTs.
export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const [rows] = await pool.query(sql, params);
  return rows as T[];
}

// Helper para INSERT/UPDATE/DELETE.
export async function exec(sql: string, params: any[] = []) {
  const [result] = await pool.query(sql, params);
  return result as mysql.ResultSetHeader;
}
