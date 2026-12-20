import { Request, Response } from "express";
import mongoose from "mongoose";
import { Customer } from "../models/Customer.js";

const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const { name, phone, email, address, notes } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "name and phone are required" });
    }

    const customer = await Customer.create({
      ownerId: req.userId,
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim().toLowerCase() : "",
      address: address ? String(address).trim() : "",
      notes: notes ? String(notes).trim() : "",
    });

    return res.status(201).json({
      message: "Customer created successfully",
      customer,
    });
  } catch (error) {
    console.error("Create customer error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getCustomers = async (req: Request, res: Response) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    const filter: Record<string, unknown> = { ownerId: req.userId };

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: regex }, { phone: regex }, { email: regex }];
    }

    const customers = await Customer.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get customers error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getCustomerById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const customer = await Customer.findOne({ _id: id, ownerId: req.userId });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    return res.status(200).json({ customer });
  } catch (error) {
    console.error("Get customer error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateCustomer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const { name, phone, email, address, notes } = req.body;
    const updates: Record<string, string> = {};

    if (typeof name === "string" && name.trim()) updates.name = name.trim();
    if (typeof phone === "string" && phone.trim()) updates.phone = phone.trim();
    if (typeof email === "string") updates.email = email.trim().toLowerCase();
    if (typeof address === "string") updates.address = address.trim();
    if (typeof notes === "string") updates.notes = notes.trim();

    const customer = await Customer.findOneAndUpdate(
      { _id: id, ownerId: req.userId },
      { $set: updates },
      { new: true },
    );

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    return res.status(200).json({
      message: "Customer updated successfully",
      customer,
    });
  } catch (error) {
    console.error("Update customer error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const deleteCustomer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const customer = await Customer.findOneAndDelete({
      _id: id,
      ownerId: req.userId,
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    return res.status(200).json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.error("Delete customer error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
