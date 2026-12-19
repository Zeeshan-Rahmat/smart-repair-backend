import mongoose, { Schema } from "mongoose";
import { IShopInfo } from "../types/appTypes.js";

const shopInfoSchema = new Schema<IShopInfo>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    shopName: { type: String, required: true, trim: true },
    shopAddress: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
  },
  { timestamps: true, collection: "shopInfo" },
);

export const ShopInfo = mongoose.model<IShopInfo>("ShopInfo", shopInfoSchema);
