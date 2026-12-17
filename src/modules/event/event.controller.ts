import type { Request, Response } from "express";
import { eventService } from "./event.service.js";
import { parseId } from "../../middleware/validate.js";

const create = async (req: Request, res: Response): Promise<void> => {
  const data = await eventService.createEvent(req.user!.id, req.body);
  res.status(201).json({ success: true, message: "Event created successfully", data });
};

const getAll = async (req: Request, res: Response): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const data = await eventService.getAllEvents(search);
  res.status(200).json({ success: true, message: "Events retrieved successfully", data });
};

const getOne = async (req: Request, res: Response): Promise<void> => {
  const data = await eventService.getEventById(parseId(req.params.id));
  res.status(200).json({ success: true, message: "Event retrieved successfully", data });
};

const update = async (req: Request, res: Response): Promise<void> => {
  const data = await eventService.updateEvent(parseId(req.params.id), req.user!.id, req.body);
  res.status(200).json({ success: true, message: "Event updated successfully", data });
};

const remove = async (req: Request, res: Response): Promise<void> => {
  await eventService.deleteEvent(parseId(req.params.id), req.user!.id);
  res.status(200).json({ success: true, message: "Event deleted successfully", data: null });
};

export const eventController = { create, getAll, getOne, update, remove };