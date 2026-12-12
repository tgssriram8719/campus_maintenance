import { NextResponse } from "next/server";
import { ensureSchema, getDatabaseUrl, getSql } from "@/lib/db";

export async function GET() {
  if (!getDatabaseUrl()) {
    return NextResponse.json(
      { error: "Neon Postgres DATABASE_URL is not configured" },
      { status: 500 }
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();
    await sql`SELECT 1`;
    return NextResponse.json(
      { message: "Neon Postgres connected successfully" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Database health check error:", err);
    return NextResponse.json(
      { error: "Database connection failed" },
      { status: 500 }
    );
  }
}
