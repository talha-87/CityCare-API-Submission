import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import {
  initiatePayment,
  sslcommerzSuccess,
  sslcommerzFail,
  sslcommerzCancel,
  sslcommerzIpn,
  getMyPayments,
  getPaymentById,
  getAllPayments,
} from "../controllers/payment.controller";

const router = Router();

router.post("/callback/success", sslcommerzSuccess);
router.post("/callback/fail", sslcommerzFail);
router.post("/callback/cancel", sslcommerzCancel);
router.post("/ipn", sslcommerzIpn);
router.post("/initiate/:applicationId", authMiddleware, authorize("CITIZEN"), initiatePayment);
router.get("/my", authMiddleware, getMyPayments);
router.get("/", authMiddleware, authorize("ADMIN"), getAllPayments);
router.get("/:id", authMiddleware, getPaymentById);

export default router;
