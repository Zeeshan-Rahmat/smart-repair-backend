import { Request, Response } from "express";
import mongoose from "mongoose";
import { RepairJob } from "../models/RepairJob.js";
import { PAYMENT_METHODS } from "../constants/index.js";
import { Payment } from "../models/Payment.js";

export const addPayment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amountMinor, method, reference, note, receivedAt } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid repair job ID" });
    }

    const parsedAmount = Math.round(Number(amountMinor));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res
        .status(400)
        .json({ message: "amountMinor must be greater than 0" });
    }

    if (method && !PAYMENT_METHODS.includes(method)) {
      return res.status(400).json({
        message: `Invalid payment method. Allowed: ${PAYMENT_METHODS.join(", ")}`,
      });
    }

    const job = await RepairJob.findOne({ _id: id, ownerId: req.userId });
    if (!job) {
      return res.status(404).json({ message: "Repair job not found" });
    }

    if (job.status === "Cancelled") {
      return res
        .status(400)
        .json({ message: "Cannot record payment for a cancelled job" });
    }

    if (parsedAmount > job.balanceMinor) {
      return res.status(400).json({
        message: `Payment exceeds remaining balance (${job.balanceMinor} paisa)`,
      });
    }

    const payment = await Payment.create({
      ownerId: req.userId,
      repairJobId: job._id,
      amountMinor: parsedAmount,
      method: method || "Cash",
      reference: reference ? String(reference).trim() : "",
      note: note ? String(note).trim() : "",
      receivedAt: receivedAt ? new Date(receivedAt) : new Date(),
    });

    try {
      job.paidMinor += parsedAmount;
      job.balanceMinor = Math.max(0, job.totalMinor - job.paidMinor);
      await job.save();
    } catch (updateError) {
      await Payment.findByIdAndDelete(payment._id);
      throw updateError;
    }

    return res.status(201).json({
      message: "Payment recorded successfully",
      payment,
      totals: {
        totalMinor: job.totalMinor,
        paidMinor: job.paidMinor,
        balanceMinor: job.balanceMinor,
      },
    });
  } catch (error) {
    console.error("Add payment error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getPaymentsForJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid repair job ID" });
    }

    const job = await RepairJob.findOne({ _id: id, ownerId: req.userId });
    if (!job) {
      return res.status(404).json({ message: "Repair job not found" });
    }

    const payments = await Payment.find({
      repairJobId: job._id,
      ownerId: req.userId,
    }).sort({ receivedAt: -1 });

    return res.status(200).json({
      count: payments.length,
      totals: {
        totalMinor: job.totalMinor,
        paidMinor: job.paidMinor,
        balanceMinor: job.balanceMinor,
      },
      payments,
    });
  } catch (error) {
    console.error("Get payments error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
