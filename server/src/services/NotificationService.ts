import { Notification } from "../models/Notification.js";
import type { Types } from "mongoose";

export class NotificationService {
  async create(user: Types.ObjectId, title: string, message: string) {
    // TODO: Replace mock notifications with real email/push/in-app delivery infrastructure.
    return Notification.create({ user, title, message });
  }
}
