import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import { signupSchema, loginSchema } from "./auth.schema.js";
import { authController } from "./auth.controller.js";

const router = Router();
router.post("/signup", validate(signupSchema), authController.signup);
router.post("/login", validate(loginSchema), authController.login);
export const authRoute = router;