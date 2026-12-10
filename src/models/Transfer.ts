import mongoose, { Schema, type Document } from "mongoose";

// Define the structure of a stock transfer
export interface ITransfer extends Document {
  product: mongoose.Types.ObjectId;
  fromLocation: mongoose.Types.ObjectId;
  toLocation: mongoose.Types.ObjectId;
  quantity: number;
}
const transferSchema = new Schema<ITransfer>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Inventory",
      required: true,
    },

    fromLocation: {
      type: Schema.Types.ObjectId,
      ref: "Location",
      required: true,
    },

    toLocation: {
      type: Schema.Types.ObjectId,
      ref: "Location",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);
// Create the Transfer model
const Transfer = mongoose.model<ITransfer>(
  "Transfer",
  transferSchema
);



export default Transfer;