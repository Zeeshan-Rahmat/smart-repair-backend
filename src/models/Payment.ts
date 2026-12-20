import mongoose, { Schema, Document, Types } from "mongoose";
import { IPayment } from "../types/appTypes.js";
import { PAYMENT_METHODS } from "../constants/index.js";

const paymentSchema = new Schema<IPayment>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    repairJobId: {
      type: Schema.Types.ObjectId,
      ref: "RepairJob",
      required: true,
      index: true,
    },
    amountMinor: { type: Number, required: true, min: 1 },
    method: {
      type: String,
      enum: PAYMENT_METHODS,
      default: "Cash",
    },
    reference: { type: String, trim: true, default: "" },
    note: { type: String, trim: true, default: "" },
    receivedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: "payments" },
);

paymentSchema.index({ ownerId: 1, receivedAt: -1 });

export const Payment = mongoose.model<IPayment>("Payment", paymentSchema);
