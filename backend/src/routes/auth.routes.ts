import { Router } from "express";
import { register } from "../controllers/auth.controller";
import { login } from "../controllers/auth.controller";
import { protect, authorize } from "../middleware/auth.middleware";

const router = Router();

router.post("/register", register);

router.post("/login", login);

export default router;
