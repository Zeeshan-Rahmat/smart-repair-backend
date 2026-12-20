import { Document, Types } from "mongoose";
import { REPAIR_STATUSES } from "../constants/index.js";

// Shop Types
export interface IShopInfo extends Document {
  ownerId: Types.ObjectId;
  shopName: string;
  shopAddress?: string;
  phone?: string;
}

// Repair Job Types
export type RepairStatus = (typeof REPAIR_STATUSES)[number];

export interface IRepairJob extends Document {
  ownerId: Types.ObjectId;
  jobNumber: string;
  customerId: Types.ObjectId;
  deviceCategory: string;
  brand?: string;
  modelName: string;
  serialNumber?: string;
  imei?: string;
  reportedProblem: string;
  diagnosis?: string;
  workPerformed?: string;
  notes?: string;
  status: RepairStatus;
  estimatedCostMinor: number;
  finalCostMinor: number;
  discountMinor: number;
  totalMinor: number;
  paidMinor: number;
  balanceMinor: number;
  receivedAt: Date;
  dueAt?: Date;
  completedAt?: Date;
}

export interface IRepairJobStatusHistory extends Document {
  ownerId: Types.ObjectId;
  repairJobId: Types.ObjectId;
  fromStatus?: RepairStatus | null;
  toStatus: RepairStatus;
  note?: string;
  changedBy: Types.ObjectId;
  createdAt: Date;
}

// User Types
export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
}

// Customer Types
export interface ICustomer extends Document {
  ownerId: Types.ObjectId;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
}
