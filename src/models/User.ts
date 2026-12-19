import mongoose, { Schema } from "mongoose";
import { IUser } from "../types/appTypes.js";

const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true, collection: "users" },
);

export const User = mongoose.model<IUser>("User", userSchema);
