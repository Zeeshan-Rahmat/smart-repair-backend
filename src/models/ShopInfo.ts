import mongoose, { Schema, Document } from "mongoose";

export interface IShopInfo extends Document {
    email: string;
    shopName?: string;
    shopAddress?: string;
}

const userSchema = new Schema<IShopInfo>(
    {
        email: { type: String, required: true, unique: true },
        shopName: { type: String },
        shopAddress: { type: String }
    },
    { timestamps: true, collection: "shopInfo" }
);

export const ShopInfo = mongoose.model<IShopInfo>("ShopInfo", userSchema);
