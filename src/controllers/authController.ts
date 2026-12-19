import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { ShopInfo } from "../models/ShopInfo.js";

const signToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not defined");
  return jwt.sign({ id: userId }, secret, { expiresIn: "7d" });
};

export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password, shopName, shopAddress, phone } =
      req.body;

    if (!username || !email || !password || !shopName) {
      return res.status(400).json({
        message: "username, email, password, and shopName are required",
      });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username: String(username).trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    let shopInfo;
    try {
      shopInfo = await ShopInfo.create({
        ownerId: newUser._id,
        shopName: String(shopName).trim(),
        shopAddress: shopAddress ? String(shopAddress).trim() : "",
        phone: phone ? String(phone).trim() : "",
      });
    } catch (shopError) {
      await User.findByIdAndDelete(newUser._id);
      throw shopError;
    }

    const token = signToken(String(newUser._id));

    return res.status(201).json({
      message: "Owner and shop registered successfully",
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
      },
      shopInfo: {
        id: shopInfo._id,
        shopName: shopInfo.shopName,
        shopAddress: shopInfo.shopAddress,
        phone: shopInfo.phone,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return res
      .status(500)
      .json({ message: "Server error during registration" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password",
    );
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const shopInfo = await ShopInfo.findOne({ ownerId: user._id });
    const token = signToken(String(user._id));

    return res.status(200).json({
      message: "Logged in successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
      shopInfo: shopInfo
        ? {
            id: shopInfo._id,
            shopName: shopInfo.shopName,
            shopAddress: shopInfo.shopAddress,
            phone: shopInfo.phone,
          }
        : null,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error during login" });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const shopInfo = await ShopInfo.findOne({ ownerId: user._id });

    return res.status(200).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
      shopInfo: shopInfo
        ? {
            id: shopInfo._id,
            shopName: shopInfo.shopName,
            shopAddress: shopInfo.shopAddress,
            phone: shopInfo.phone,
          }
        : null,
    });
  } catch (error) {
    console.error("GetMe error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateShop = async (req: Request, res: Response) => {
  try {
    const { shopName, shopAddress, phone } = req.body;

    const updates: Record<string, string> = {};
    if (typeof shopName === "string" && shopName.trim()) {
      updates.shopName = shopName.trim();
    }
    if (typeof shopAddress === "string") {
      updates.shopAddress = shopAddress.trim();
    }
    if (typeof phone === "string") {
      updates.phone = phone.trim();
    }

    const shopInfo = await ShopInfo.findOneAndUpdate(
      { ownerId: req.userId },
      { $set: updates },
      { new: true },
    );

    if (!shopInfo) {
      return res.status(404).json({ message: "Shop not found" });
    }

    return res.status(200).json({
      message: "Shop updated successfully",
      shopInfo: {
        id: shopInfo._id,
        shopName: shopInfo.shopName,
        shopAddress: shopInfo.shopAddress,
        phone: shopInfo.phone,
      },
    });
  } catch (error) {
    console.error("UpdateShop error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
