
import mongoose, { Schema, Document } from "mongoose";

// 1. Define the structure of a location
export interface ILocation extends Document {
  name: string;
  type: "Shop" | "Warehouse";
  address: string;
  isMain: boolean;
}

// 2. Create the location schema
const locationSchema = new Schema<ILocation>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["Shop", "Warehouse"],
      required: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    isMain: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// 3. Create the Location model
const Location = mongoose.model<ILocation>(
  "Location",
  locationSchema
);

export default Location;
