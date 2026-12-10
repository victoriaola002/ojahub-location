import type { Request, Response } from "express";
import Inventory from "../models/Inventory.js";
import Location from "../models/location.js";

// Create a new inventory record
export const createInventory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      productName,
      sku,
      location,
      quantity,
      unitCost,
      lowStockThreshold,
    } = req.body;

    // Check if the location exists
    const existingLocation = await Location.findById(location);

    if (!existingLocation) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });

      return;
    }

    // Create inventory record
    const inventory = await Inventory.create({
      productName,
      sku,
      location,
      quantity,
      unitCost,
      lowStockThreshold,
    });

    res.status(201).json({
      success: true,
      message: "Inventory created successfully",
      data: inventory,
    });
  } catch (error) {
    console.error("Error creating inventory:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create inventory",
    });
  }
};

// Get inventory belonging to a specific location
export const getInventoryByLocation = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { locationId } = req.params;

    // Check if the location exists
    const existingLocation = await Location.findById(locationId);

    if (!existingLocation) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });

      return;
    }

    // Get inventory for this location
    const inventory = await Inventory.find({
      location: existingLocation._id,
    });

    res.status(200).json({
      success: true,
      count: inventory.length,
      data: inventory,
    });
  } catch (error) {
    console.error("Error fetching inventory:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
    });
  }
};

// Get inventory summary for a specific location
export const getLocationSummary = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { locationId } = req.params;

    // Check if the location exists
    const existingLocation = await Location.findById(locationId);

    if (!existingLocation) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });

      return;
    }

    // Get all inventory records for this location
    const inventory = await Inventory.find({
      location: existingLocation._id,
    });

    // Calculate total number of products
    const totalItems = inventory.length;

    // Calculate total stock value
    const stockValue = inventory.reduce(
      (total, item) => total + item.quantity * item.unitCost,
      0,
    );

    // Count products running low
    const runningLow = inventory.filter(
      (item) => item.quantity <= item.lowStockThreshold,
    ).length;
   
     res.status(200).json({
  success: true,
  message: "Location summary fetched successfully",
  data: {
    location: existingLocation.name,
    totalItems,
    stockValue,
    runningLow,
  },
});
  } catch (error) {
    console.error("Error fetching location summary:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch location summary",
    });
  }
};

// Update an inventory record
export const updateInventory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const updatedInventory = await Inventory.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedInventory) {
      res.status(404).json({
        success: false,
        message: "Inventory record not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      message: "Inventory updated successfully",
      data: updatedInventory,
    });
  } catch (error) {
    console.error("Error updating inventory:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update inventory",
    });
  }
};
// Delete an inventory record
export const deleteInventory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const deletedInventory = await Inventory.findByIdAndDelete(id);

    if (!deletedInventory) {
      res.status(404).json({
        success: false,
        message: "Inventory record not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      message: "Inventory deleted successfully",
      data: deletedInventory,
    });
  } catch (error) {
    console.error("Error deleting inventory:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete inventory",
    });
  }
};
