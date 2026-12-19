import { Document, Types } from "mongoose";

// Shop Types
export interface IShopInfo extends Document {
  ownerId: Types.ObjectId;
  shopName: string;
  shopAddress?: string;
  phone?: string;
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
