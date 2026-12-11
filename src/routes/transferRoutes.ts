import { Router } from "express";
import { createTransfer } from "../controllers/tranferController.js";

const router = Router();
router.post("/", createTransfer);





export default router;