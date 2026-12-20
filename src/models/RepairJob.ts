import mongoose, { Schema } from "mongoose";
import { IRepairJob } from "../types/appTypes.js";
import { REPAIR_STATUSES } from "../constants/index.js";

const repairJobSchema = new Schema<IRepairJob>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    jobNumber: { type: String, required: true, trim: true },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    deviceCategory: { type: String, required: true, trim: true },
    brand: { type: String, trim: true, default: "" },
    modelName: { type: String, required: true, trim: true },
    serialNumber: { type: String, trim: true, default: "" },
    imei: { type: String, trim: true, default: "" },
    reportedProblem: { type: String, required: true, trim: true },
    diagnosis: { type: String, trim: true, default: "" },
    workPerformed: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: REPAIR_STATUSES,
      default: "Submitted",
      index: true,
    },
    estimatedCostMinor: { type: Number, default: 0, min: 0 },
    finalCostMinor: { type: Number, default: 0, min: 0 },
    discountMinor: { type: Number, default: 0, min: 0 },
    totalMinor: { type: Number, default: 0, min: 0 },
    paidMinor: { type: Number, default: 0, min: 0 },
    balanceMinor: { type: Number, default: 0, min: 0 },
    receivedAt: { type: Date, default: Date.now },
    dueAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true, collection: "repairJobs" },
);

repairJobSchema.index({ ownerId: 1, jobNumber: 1 }, { unique: true });
repairJobSchema.index({ ownerId: 1, status: 1, createdAt: -1 });

export const RepairJob = mongoose.model<IRepairJob>(
  "RepairJob",
  repairJobSchema,
);
