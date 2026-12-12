import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getSql, normalizeRow } from "@/lib/db";
import {
  validateMaintenanceInput,
  validateStatusValue,
} from "@/lib/validation";

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");

  if (status !== null && !validateStatusValue(status)) {
    return NextResponse.json(
      { error: "Invalid status. Use open, in_progress or resolved" },
      { status: 400 }
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows =
      status === null
        ? await sql`
            SELECT request_id, location, description, status
            FROM maintenance_requests
            ORDER BY request_id
          `
        : await sql`
            SELECT request_id, location, description, status
            FROM maintenance_requests
            WHERE status = ${status}
            ORDER BY request_id
          `;

    return NextResponse.json(rows.map(normalizeRow), { status: 200 });
  } catch (err) {
    console.error("Failed to fetch maintenance requests:", err);
    return NextResponse.json(
      { error: "Database operation failed" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON data" }, { status: 400 });
  }

  const validationError = validateMaintenanceInput(
    body as Record<string, unknown>
  );
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const { location, description } = body as {
    location: string;
    description: string;
  };

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO maintenance_requests (location, description, status)
      VALUES (${location.trim()}, ${description.trim()}, 'open')
      RETURNING request_id, location, description, status
    `;

    return NextResponse.json(normalizeRow(rows[0]), { status: 201 });
  } catch (err) {
    console.error("Failed to create maintenance request:", err);
    return NextResponse.json(
      { error: "Database operation failed" },
      { status: 500 }
    );
  }
}
