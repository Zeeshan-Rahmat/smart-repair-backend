import mongoose, { Schema } from "mongoose";
import { ICustomer } from "../types/appTypes.js";

const customerSchema = new Schema<ICustomer>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: "" },
    address: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true, collection: "customers" },
);

customerSchema.index({ ownerId: 1, name: 1 });
customerSchema.index({ ownerId: 1, phone: 1 });

export const Customer = mongoose.model<ICustomer>("Customer", customerSchema);
