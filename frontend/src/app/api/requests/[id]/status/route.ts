import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getSql, normalizeRow } from "@/lib/db";
import { validateStatusValue } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const requestId = Number.parseInt(id, 10);

  if (!Number.isInteger(requestId) || requestId <= 0 || String(requestId) !== id) {
    return NextResponse.json(
      { error: "Invalid maintenance request ID" },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON data" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("status" in body)) {
    return NextResponse.json({ error: "Status is required" }, { status: 400 });
  }

  const status = (body as { status: unknown }).status;
  if (!validateStatusValue(status)) {
    return NextResponse.json(
      { error: "Invalid status. Use open, in_progress or resolved" },
      { status: 400 }
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      UPDATE maintenance_requests
      SET status = ${status}
      WHERE request_id = ${requestId}
      RETURNING request_id, location, description, status
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Maintenance request not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(normalizeRow(rows[0]), { status: 200 });
  } catch (err) {
    console.error("Failed to update maintenance request status:", err);
    return NextResponse.json(
      { error: "Database operation failed" },
      { status: 500 }
    );
  }
}
