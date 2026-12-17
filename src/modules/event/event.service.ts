import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

const createEvent = async (organizerId: number, b: any) => {
  const result = await pool.query(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8)
     RETURNING *`,
    [b.title, b.description, b.category, b.date, b.location, b.total_seats, b.price, organizerId]
  );
  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  if (search) {
    const r = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );
    return r.rows;
  }
  const r = await pool.query("SELECT * FROM events ORDER BY created_at DESC");
  return r.rows;
};

const getEventById = async (id: number) => {
  const r = await pool.query(
    `SELECT e.*, u.name AS org_name, u.email AS org_email
     FROM events e JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );
  if (r.rows.length === 0) throw new AppError(404, "Event not found");

  const { org_name, org_email, ...event } = r.rows[0];
  return {
    ...event,
    organizer: { id: event.organizer_id, name: org_name, email: org_email },
  };
};

const updateEvent = async (id: number, userId: number, body: Record<string, unknown>) => {
  const found = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  if (found.rows.length === 0) throw new AppError(404, "Event not found");
  if (found.rows[0].organizer_id !== userId) throw new AppError(403, "You do not own this event");

  const allowed = ["title", "description", "category", "date", "location", "total_seats", "price"];
  const sets: string[] = [];
  const values: unknown[] = [];

  for (const key of allowed) {
    if (body[key] !== undefined) {
      values.push(body[key]);
      sets.push(`${key} = $${values.length}`);
    }
  }

  if (body.total_seats !== undefined) {
    const sold = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [id]
    );
    const available = (body.total_seats as number) - sold.rows[0].sold;
    if (available < 0) throw new AppError(400, "total_seats cannot be lower than tickets already sold");
    values.push(available);
    sets.push(`available_seats = $${values.length}`);
  }

  sets.push("updated_at = NOW()");
  values.push(id);
  const r = await pool.query(
    `UPDATE events SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values
  );
  return r.rows[0];
};

const deleteEvent = async (id: number, userId: number): Promise<void> => {
  const found = await pool.query("SELECT organizer_id FROM events WHERE id = $1", [id]);
  if (found.rows.length === 0) throw new AppError(404, "Event not found");
  if (found.rows[0].organizer_id !== userId) throw new AppError(403, "You do not own this event");

  const confirmed = await pool.query(
    "SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1",
    [id]
  );
  if (confirmed.rows.length > 0) throw new AppError(400, "Event has confirmed bookings and cannot be deleted");

  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

export const eventService = { createEvent, getAllEvents, getEventById, updateEvent, deleteEvent };