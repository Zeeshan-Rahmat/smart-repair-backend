import { Request, Response } from "express";
import mongoose from "mongoose";
import { Customer } from "../models/Customer.js";
import { REPAIR_STATUSES } from "../constants/index.js";
import { RepairJob } from "../models/RepairJob.js";
import { Payment } from "../models/Payment.js";

export const getDashboardSummary = async (req: Request, res: Response) => {
  try {
    const ownerObjectId = new mongoose.Types.ObjectId(req.userId);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalCustomers,
      statusAgg,
      outstandingAgg,
      todayRevenueAgg,
      totalRevenueAgg,
      recentJobs,
    ] = await Promise.all([
      Customer.countDocuments({ ownerId: req.userId }),
      RepairJob.aggregate([
        { $match: { ownerId: ownerObjectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      RepairJob.aggregate([
        { $match: { ownerId: ownerObjectId, status: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$balanceMinor" } } },
      ]),
      Payment.aggregate([
        {
          $match: {
            ownerId: ownerObjectId,
            receivedAt: { $gte: startOfToday },
          },
        },
        { $group: { _id: null, total: { $sum: "$amountMinor" } } },
      ]),
      Payment.aggregate([
        { $match: { ownerId: ownerObjectId } },
        { $group: { _id: null, total: { $sum: "$amountMinor" } } },
      ]),
      RepairJob.find({ ownerId: req.userId })
        .populate("customerId", "name phone")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const statusCounts: Record<string, number> = {};
    for (const s of REPAIR_STATUSES) statusCounts[s] = 0;
    for (const row of statusAgg) statusCounts[row._id] = row.count;

    const openJobs =
      (statusCounts["Submitted"] || 0) +
      (statusCounts["In Process"] || 0) +
      (statusCounts["Ready"] || 0);

    return res.status(200).json({
      summary: {
        totalCustomers,
        openJobs,
        statusCounts,
        revenueTodayMinor: todayRevenueAgg[0]?.total || 0,
        totalCollectedMinor: totalRevenueAgg[0]?.total || 0,
        totalOutstandingMinor: outstandingAgg[0]?.total || 0,
      },
      recentJobs,
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
