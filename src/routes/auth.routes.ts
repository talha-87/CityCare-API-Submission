
import { Router } from "express";
import validate from "../middlewares/validate.middleware";
import { registerSchema, loginSchema } from "../validators/auth.validator";
import authMiddleware from "../middlewares/auth.middleware";
import { register, login, getMe } from "../controllers/auth.controller";
import authRateLimiter from "../middlewares/rate-limit.middleware";

const router = Router();

router.post("/register", authRateLimiter, validate(registerSchema), register);

router.post("/login", authRateLimiter, validate(loginSchema), login);

router.get("/me", authMiddleware, getMe);


export default router;
