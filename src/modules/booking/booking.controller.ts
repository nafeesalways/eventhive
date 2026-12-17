import type { Request, Response } from "express";
import { bookingService } from "./booking.service.js";
import { parseId } from "../../middleware/validate.js";

const create = async (req: Request, res: Response): Promise<void> => {
  const data = await bookingService.createBooking(req.user!.id, req.body.event_id, req.body.tickets_booked);
  res.status(201).json({ success: true, message: "Tickets booked successfully", data });
};

const getMine = async (req: Request, res: Response): Promise<void> => {
  const data = await bookingService.getMyBookings(req.user!.id);
  res.status(200).json({ success: true, message: "Bookings retrieved successfully", data });
};

const cancel = async (req: Request, res: Response): Promise<void> => {
  const data = await bookingService.cancelBooking(parseId(req.params.id), req.user!.id);
  res.status(200).json({ success: true, message: "Booking cancelled successfully", data });
};

export const bookingController = { create, getMine, cancel };