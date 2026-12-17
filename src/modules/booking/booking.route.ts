import { Router } from "express";
import { auth } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.js";

import { bookingController } from "./booking.controller.js";
import { createBookingSchema } from "./booking.schema.js";

const router = Router();
router.post("/", auth, validate(createBookingSchema), bookingController.create);
router.get("/", auth, bookingController.getMine);
router.patch("/:id/cancel", auth, bookingController.cancel);
export const bookingRoute = router;