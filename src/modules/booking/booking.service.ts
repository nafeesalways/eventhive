import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

const createBooking = async (userId: number, eventId: number, tickets: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const ev = await client.query("SELECT * FROM events WHERE id = $1 FOR UPDATE", [eventId]);
    if (ev.rows.length === 0) throw new AppError(404, "Event not found");
    const event = ev.rows[0];

    if (event.organizer_id === userId) throw new AppError(403, "Organizers cannot book their own events");
    if (new Date(event.date) < new Date()) throw new AppError(400, "Event has already passed");
    if (event.available_seats < tickets) throw new AppError(400, "Insufficient available seats for this event");

    const totalPrice = (Number(event.price) * tickets).toFixed(2);

    await client.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [tickets, eventId]
    );
    const b = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
       VALUES ($1, $2, $3, $4)
       RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
      [eventId, userId, tickets, totalPrice]
    );

    await client.query("COMMIT");
    return b.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

const getMyBookings = async (userId: number) => {
  const r = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS e_id, e.title, e.date, e.location
     FROM bookings b JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );
  return r.rows.map((row) => ({
    id: row.id,
    event: { id: row.e_id, title: row.title, date: row.date, location: row.location },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (bookingId: number, userId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const bk = await client.query("SELECT * FROM bookings WHERE id = $1 FOR UPDATE", [bookingId]);
    if (bk.rows.length === 0) throw new AppError(404, "Booking not found");
    const booking = bk.rows[0];

    if (booking.attendee_id !== userId) throw new AppError(403, "This booking belongs to another user");
    if (booking.status === "cancelled") throw new AppError(409, "Booking is already cancelled");

    const ev = await client.query("SELECT date FROM events WHERE id = $1", [booking.event_id]);
    if (new Date(ev.rows[0].date) < new Date()) throw new AppError(400, "Event has already passed");

    const updated = await client.query(
      `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
      [bookingId]
    );
    await client.query(
      "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const bookingService = { createBooking, getMyBookings, cancelBooking };