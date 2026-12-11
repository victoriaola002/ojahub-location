import type { Request, Response } from "express";
import mongoose from "mongoose";
import Transfer from "../models/Transfer.js";
import Inventory from "../models/Inventory.js";
import Location from "../models/location.js";

// Create a new stock transfer
export const createTransfer = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { product, fromLocation, toLocation, quantity } = req.body;

  // 1. Validate required fields
  if (
    !product ||
    !fromLocation ||
    !toLocation ||
    quantity === undefined ||
    quantity === null
  ) {
    res.status(400).json({
      success: false,
      message: "Please provide all required fields",
    });
    return;
  }

  // 2. Validate quantity
  if (!Number.isInteger(quantity) || quantity < 1) {
    res.status(400).json({
      success: false,
      message: "Transfer quantity must be a positive whole number",
    });
    return;
  }

  // 3. Validate MongoDB IDs
  if (
    !mongoose.Types.ObjectId.isValid(product) ||
    !mongoose.Types.ObjectId.isValid(fromLocation) ||
    !mongoose.Types.ObjectId.isValid(toLocation)
  ) {
    res.status(400).json({
      success: false,
      message: "One or more IDs are invalid",
    });
    return;
  }

  // 4. Prevent transferring to the same location
  if (fromLocation === toLocation) {
    res.status(400).json({
      success: false,
      message: "Source and destination locations must be different",
    });
    return;
  }

  // 5. Start MongoDB session
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Helper for returning validation errors inside a transaction
    const sendError = async (
      statusCode: number,
      message: string,
    ): Promise<void> => {
      await session.abortTransaction();

      res.status(statusCode).json({
        success: false,
        message,
      });
    };

    // 6. Check if both locations exist
    const sourceLocation = await Location.findById(fromLocation).session(
      session,
    );

    const destinationLocation = await Location.findById(toLocation).session(
      session,
    );

    if (!sourceLocation || !destinationLocation) {
      await sendError(
        404,
        "Source or destination location not found",
      );
      return;
    }

    // 7. Find product in source location
    const sourceInventory = await Inventory.findOne({
      _id: product,
      location: fromLocation,
    }).session(session);

    if (!sourceInventory) {
      await sendError(404, "Product not found in source location");
      return;
    }

    // 8. Check available stock
    if (sourceInventory.quantity < quantity) {
      await sendError(400, "Insufficient stock for this transfer");
      return;
    }

    // 9. Find product in destination location
    let destinationInventory = await Inventory.findOne({
      sku: sourceInventory.sku,
      location: toLocation,
    }).session(session);

    // 10. Create destination inventory if it doesn't exist
 if (!destinationInventory) {
  destinationInventory = new Inventory({
    productName: sourceInventory.productName,
    sku: sourceInventory.sku,
    location: toLocation,
    quantity: 0,
    unitCost: sourceInventory.unitCost,
    lowStockThreshold: sourceInventory.lowStockThreshold,
  });

  await destinationInventory.save({ session });
}

    // 11. Subtract stock from source location
    sourceInventory.quantity -= quantity;

    await sourceInventory.save({ session });

    // 12. Add stock to destination location
    destinationInventory.quantity += quantity;

    await destinationInventory.save({ session });

    // 13. Record the stock transfer
    const createdTransfer = await Transfer.create(
      [
        {
          product: sourceInventory._id,
          fromLocation,
          toLocation,
          quantity,
        },
      ],
      { session },
    );

    // 14. Commit transaction
    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: "Stock transferred successfully",
      data: {
        transfer: createdTransfer[0],
        sourceInventory,
        destinationInventory,
      },
    });
  } catch (error) {
    // Roll back changes if something goes wrong
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("Error creating transfer:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create stock transfer",
    });
  } finally {
    // Always close the session
    await session.endSession();
  }
};
