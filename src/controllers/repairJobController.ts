import { Request, Response } from "express";
import mongoose from "mongoose";
import { Customer } from "../models/Customer.js";
import { RepairJobStatusHistory } from "../models/RepairJobStatusHistory.js";
import { RepairJob } from "../models/RepairJob.js";
import { REPAIR_STATUSES } from "../constants/index.js";
import { RepairStatus } from "../types/appTypes.js";

const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const computeTotals = (
  baseMinor: number,
  discountMinor: number,
  paidMinor: number,
) => {
  const safeBase = Math.max(0, Math.round(baseMinor));
  const safeDiscount = Math.max(0, Math.round(discountMinor));
  const totalMinor = Math.max(0, safeBase - safeDiscount);
  const balanceMinor = Math.max(
    0,
    totalMinor - Math.max(0, Math.round(paidMinor)),
  );
  return { totalMinor, balanceMinor };
};

const generateJobNumber = () => {
  const suffix = Date.now().toString().slice(-6);
  const rand = Math.floor(10 + Math.random() * 90);
  return `JOB-${suffix}${rand}`;
};

export const createRepairJob = async (req: Request, res: Response) => {
  try {
    const {
      customerId,
      deviceCategory,
      brand,
      modelName,
      serialNumber,
      imei,
      reportedProblem,
      diagnosis,
      workPerformed,
      notes,
      estimatedCostMinor,
      finalCostMinor,
      discountMinor,
      dueAt,
    } = req.body;

    if (!customerId || !deviceCategory || !modelName || !reportedProblem) {
      return res.status(400).json({
        message:
          "customerId, deviceCategory, modelName, and reportedProblem are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const customer = await Customer.findOne({
      _id: customerId,
      ownerId: req.userId,
    });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const estMinor = Number.isFinite(Number(estimatedCostMinor))
      ? Math.max(0, Math.round(Number(estimatedCostMinor)))
      : 0;
    const finMinor = Number.isFinite(Number(finalCostMinor))
      ? Math.max(0, Math.round(Number(finalCostMinor)))
      : estMinor;
    const discMinor = Number.isFinite(Number(discountMinor))
      ? Math.max(0, Math.round(Number(discountMinor)))
      : 0;

    const { totalMinor, balanceMinor } = computeTotals(finMinor, discMinor, 0);

    const job = await RepairJob.create({
      ownerId: req.userId,
      jobNumber: generateJobNumber(),
      customerId: customer._id,
      deviceCategory: String(deviceCategory).trim(),
      brand: brand ? String(brand).trim() : "",
      modelName: String(modelName).trim(),
      serialNumber: serialNumber ? String(serialNumber).trim() : "",
      imei: imei ? String(imei).trim() : "",
      reportedProblem: String(reportedProblem).trim(),
      diagnosis: diagnosis ? String(diagnosis).trim() : "",
      workPerformed: workPerformed ? String(workPerformed).trim() : "",
      notes: notes ? String(notes).trim() : "",
      estimatedCostMinor: estMinor,
      finalCostMinor: finMinor,
      discountMinor: discMinor,
      totalMinor,
      paidMinor: 0,
      balanceMinor,
      dueAt: dueAt ? new Date(dueAt) : undefined,
    });

    await RepairJobStatusHistory.create({
      ownerId: req.userId,
      repairJobId: job._id,
      fromStatus: null,
      toStatus: "Submitted",
      note: "Repair job created",
      changedBy: req.userId,
    });

    const populatedJob = await job.populate("customerId", "name phone");

    return res.status(201).json({
      message: "Repair job created successfully",
      repairJob: populatedJob,
    });
  } catch (error) {
    console.error("Create repair job error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getRepairJobs = async (req: Request, res: Response) => {
  try {
    const status =
      typeof req.query.status === "string" ? req.query.status.trim() : "";
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const customerId =
      typeof req.query.customerId === "string"
        ? req.query.customerId.trim()
        : "";

    const filter: Record<string, unknown> = { ownerId: req.userId };

    if (status && REPAIR_STATUSES.includes(status as RepairStatus)) {
      filter.status = status;
    }

    if (customerId) {
      if (!mongoose.Types.ObjectId.isValid(customerId)) {
        return res.status(400).json({ message: "Invalid customer ID" });
      }
      filter.customerId = customerId;
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { jobNumber: regex },
        { brand: regex },
        { modelName: regex },
        { reportedProblem: regex },
        { imei: regex },
      ];
    }

    const repairJobs = await RepairJob.find(filter)
      .populate("customerId", "name phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: repairJobs.length,
      repairJobs,
    });
  } catch (error) {
    console.error("Get repair jobs error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getRepairJobById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid repair job ID" });
    }

    const repairJob = await RepairJob.findOne({
      _id: id,
      ownerId: req.userId,
    }).populate("customerId", "name phone email address");

    if (!repairJob) {
      return res.status(404).json({ message: "Repair job not found" });
    }

    return res.status(200).json({ repairJob });
  } catch (error) {
    console.error("Get repair job error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateRepairJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid repair job ID" });
    }

    const job = await RepairJob.findOne({ _id: id, ownerId: req.userId });
    if (!job) {
      return res.status(404).json({ message: "Repair job not found" });
    }

    const {
      deviceCategory,
      brand,
      modelName,
      serialNumber,
      imei,
      reportedProblem,
      diagnosis,
      workPerformed,
      notes,
      estimatedCostMinor,
      finalCostMinor,
      discountMinor,
      dueAt,
    } = req.body;

    if (typeof deviceCategory === "string" && deviceCategory.trim()) {
      job.deviceCategory = deviceCategory.trim();
    }
    if (typeof brand === "string") job.brand = brand.trim();
    if (typeof modelName === "string" && modelName.trim())
      job.modelName = modelName.trim();
    if (typeof serialNumber === "string")
      job.serialNumber = serialNumber.trim();
    if (typeof imei === "string") job.imei = imei.trim();
    if (typeof reportedProblem === "string" && reportedProblem.trim()) {
      job.reportedProblem = reportedProblem.trim();
    }
    if (typeof diagnosis === "string") job.diagnosis = diagnosis.trim();
    if (typeof workPerformed === "string")
      job.workPerformed = workPerformed.trim();
    if (typeof notes === "string") job.notes = notes.trim();
    if (dueAt !== undefined) job.dueAt = dueAt ? new Date(dueAt) : undefined;

    if (
      estimatedCostMinor !== undefined &&
      Number.isFinite(Number(estimatedCostMinor))
    ) {
      job.estimatedCostMinor = Math.max(
        0,
        Math.round(Number(estimatedCostMinor)),
      );
    }
    if (
      finalCostMinor !== undefined &&
      Number.isFinite(Number(finalCostMinor))
    ) {
      job.finalCostMinor = Math.max(0, Math.round(Number(finalCostMinor)));
    }
    if (discountMinor !== undefined && Number.isFinite(Number(discountMinor))) {
      job.discountMinor = Math.max(0, Math.round(Number(discountMinor)));
    }

    const baseMinor =
      job.finalCostMinor > 0 ? job.finalCostMinor : job.estimatedCostMinor;
    const { totalMinor, balanceMinor } = computeTotals(
      baseMinor,
      job.discountMinor,
      job.paidMinor,
    );
    job.totalMinor = totalMinor;
    job.balanceMinor = balanceMinor;

    await job.save();
    await job.populate("customerId", "name phone");

    return res.status(200).json({
      message: "Repair job updated successfully",
      repairJob: job,
    });
  } catch (error) {
    console.error("Update repair job error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateRepairJobStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid repair job ID" });
    }

    if (!status || !REPAIR_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${REPAIR_STATUSES.join(", ")}`,
      });
    }

    const job = await RepairJob.findOne({ _id: id, ownerId: req.userId });
    if (!job) {
      return res.status(404).json({ message: "Repair job not found" });
    }

    const previousStatus = job.status;
    job.status = status;

    if (status === "Completed") {
      job.completedAt = new Date();
    } else if (previousStatus === "Completed" && status !== "Completed") {
      job.completedAt = undefined;
    }

    await job.save();

    await RepairJobStatusHistory.create({
      ownerId: req.userId,
      repairJobId: job._id,
      fromStatus: previousStatus,
      toStatus: status,
      note: note ? String(note).trim() : "",
      changedBy: req.userId,
    });

    return res.status(200).json({
      message: "Status updated successfully",
      repairJob: job,
    });
  } catch (error) {
    console.error("Update repair job status error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getRepairJobStatusHistory = async (
  req: Request,
  res: Response,
) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid repair job ID" });
    }

    const job = await RepairJob.findOne({ _id: id, ownerId: req.userId });
    if (!job) {
      return res.status(404).json({ message: "Repair job not found" });
    }

    const history = await RepairJobStatusHistory.find({
      repairJobId: job._id,
      ownerId: req.userId,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Get status history error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
