
import { Router } from "express";
import { uploadComplaintAttachments } from "../controllers/attachment.controller";
import upload from "../config/multer";
import  authenticate  from "../middlewares/auth.middleware";
import  authorize  from "../middlewares/role.middleware";

const router = Router();

router.post(
  "/:id/attachments",
  authenticate,
  authorize("CITIZEN"),
  upload.array("images", 5),
  uploadComplaintAttachments
);

export default router;
