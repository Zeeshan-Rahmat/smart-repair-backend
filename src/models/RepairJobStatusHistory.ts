import mongoose, { Schema, Document, Types } from "mongoose";
import { REPAIR_STATUSES } from "../constants/index.js";
import { IRepairJobStatusHistory } from "../types/appTypes.js";

const statusHistorySchema = new Schema<IRepairJobStatusHistory>(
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
    fromStatus: {
      type: String,
      enum: [...REPAIR_STATUSES, null],
      default: null,
    },
    toStatus: { type: String, enum: REPAIR_STATUSES, required: true },
    note: { type: String, trim: true, default: "" },
    changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "repairJobStatusHistory",
  },
);

export const RepairJobStatusHistory = mongoose.model<IRepairJobStatusHistory>(
  "RepairJobStatusHistory",
  statusHistorySchema,
);
