
import { Router } from "express";
import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notification.controller";

import  authenticate  from "../middlewares/auth.middleware";

const router = Router();


router.get(
  "/",
  authenticate,
  getMyNotifications
);


router.patch(
  "/read-all",
  authenticate,
  markAllNotificationsAsRead
);


router.patch(
  "/:id/read",
  authenticate,
  markNotificationAsRead
);

export default router;
