import type { RowDataPacket } from "mysql2";
import { pool } from "../../database/connection.js";

export async function findClients(): Promise<RowDataPacket[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT client.id, client.name, client.email, client.phone, client.created_at,
            COUNT(request.id) AS request_count, MAX(request.created_at) AS latest_request_at
     FROM clients AS client
     LEFT JOIN service_requests AS request ON request.client_id = client.id
     GROUP BY client.id, client.name, client.email, client.phone, client.created_at
     ORDER BY latest_request_at DESC, client.id DESC`,
  );
  return rows;
}
