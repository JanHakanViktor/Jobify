import mongoose, { Schema } from "mongoose";

export interface IUser {
  email: string;
  name: string;
  passwordHash: string;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false }
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", userSchema);
