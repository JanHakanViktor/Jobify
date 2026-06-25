import jwt from "jsonwebtoken";
import type { Types } from "mongoose";
import { env } from "../config/env.js";

export function signToken(userId: Types.ObjectId) {
  return jwt.sign({ userId: userId.toString() }, env.jwtSecret, { expiresIn: "7d" });
}
