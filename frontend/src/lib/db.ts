import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { MaintenanceRequest } from "@/types/maintenance";

type SqlClient = NeonQueryFunction<false, false>;

let cachedSql: SqlClient | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function getDatabaseUrl(): string {
  return process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";
}

export function getSql(): SqlClient {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error(
      "Database URL is not configured (set DATABASE_URL or POSTGRES_URL)"
    );
  }
  if (!cachedSql) {
    cachedSql = neon(connectionString);
  }
  return cachedSql;
}

export async function ensureSchema(): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql();
      const existingRows = await sql`
        SELECT to_regclass('public.maintenance_requests') AS existing
      `;
      const tableExisted = Boolean(existingRows[0]?.existing);

      await sql`
        CREATE TABLE IF NOT EXISTS maintenance_requests (
          request_id SERIAL PRIMARY KEY,
          location VARCHAR(100) NOT NULL,
          description VARCHAR(255) NOT NULL,
          status VARCHAR(20) NOT NULL DEFAULT 'open'
        )
      `;

      if (!tableExisted) {
        await sql`
          INSERT INTO maintenance_requests (location, description, status)
          VALUES
            ('Library, 2nd Floor', 'Flickering overhead LED panel near the quiet study carrels', 'open'),
            ('Science Block, Lab 304', 'Fume hood exhaust fan making loud vibration noise during operation', 'in_progress'),
            ('Main Auditorium', 'HVAC thermostat unresponsive on stage-left control panel', 'resolved')
        `;
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

export function normalizeRow(
  row: Record<string, unknown>
): MaintenanceRequest {
  return {
    request_id: Number(row.request_id),
    location: String(row.location),
    description: String(row.description),
    status: String(row.status) as MaintenanceRequest["status"],
  };
}
