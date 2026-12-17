import { z } from "zod";

const dateString = z.string().refine((v) => !isNaN(Date.parse(v)), "Invalid date");

export const createEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  date: dateString,
  location: z.string().min(1),
  total_seats: z.number().int().positive(),
  price: z.number().min(0),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, "At least one field is required");