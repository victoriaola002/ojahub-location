import mongoose, { Schema, type Document } from "mongoose";

// 1. Define the structure of an inventory record
export interface IInventory extends Document {
  productName: string;
  sku: string;
  location: mongoose.Types.ObjectId;
  quantity: number;
  unitCost: number;
  lowStockThreshold: number;
}

// 2. Create the inventory schema
const inventorySchema = new Schema<IInventory>(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
    },

    sku: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: Schema.Types.ObjectId,
      ref: "Location",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    unitCost: {
      type: Number,
      required: true,
      min: 0,
    },

    lowStockThreshold: {
      type: Number,
      required: true,
      min: 0,
      default: 5,
    },
  },
  {
    timestamps: true,
  }
);

// 3. Create the Inventory model
const Inventory = mongoose.model<IInventory>(
  "Inventory",
  inventorySchema
);

export default Inventory;