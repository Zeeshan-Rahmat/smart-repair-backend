import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { ShopInfo } from "../models/ShopInfo.js";

export const signup = async (req: Request, res: Response) => {
    try {
        const { username, email, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.insertOne({
            username,
            email,
            password: hashedPassword,
        });

        return res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error });
    }
};

export const checkEmail = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        const existingEmail = await User.findOne({ email });
        if (existingEmail) return res.status(400).json({ message: "Email already registered" });

        return res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        const shopInfo = await ShopInfo.findOne({ email });

        if (!user) return res.status(404).json({ message: "User not found" });

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return res.status(401).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET!, { expiresIn: "7d" });

        return res.status(200).json({
            message: "Loged in Successfully",
            token,
            user: { email: user.email, username: user.username },
            shopInfo: { email: shopInfo?.email, shopName: shopInfo?.shopName, shopAddress: shopInfo?.shopAddress }
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error });
    }
};

export const addShopInfo = async (req: Request, res: Response) => {
    try {
        const { email, shopName, shopAddress } = req.body;

        const shopInfo = await ShopInfo.insertOne(
            { email, shopName, shopAddress }
        );

        return res.status(200).json({ message: "Shop info updated" });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error });
    }
};

export const getUser = async (req: Request, res: Response) => {
    try {
        const { email } = req.query;

        if (!email) return res.status(400).json({ message: "Email is required" });

        const user = await User.findOne({ email }).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
};

