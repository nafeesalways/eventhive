import { Router } from "express";
import { auth, authorize } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.js";
import { createEventSchema, updateEventSchema } from "./event.schema.js";
import { eventController } from "./event.controller.js";

const router = Router();
router.get("/", eventController.getAll);
router.get("/:id", eventController.getOne);
router.post("/", auth, authorize("organizer"), validate(createEventSchema), eventController.create);
router.patch("/:id", auth, authorize("organizer"), validate(updateEventSchema), eventController.update);
router.delete("/:id", auth, authorize("organizer"), eventController.remove);
export const eventRoute = router;