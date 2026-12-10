import type { Request, Response } from "express";
import Location from "../models/location.js";

// Create a new location
export const createLocation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, type, address, isMain } = req.body;

    const location = await Location.create({
      name,
      type,
      address,
      isMain,
    });

    res.status(201).json({
      success: true,
      message: "Location created successfully",
      data: location,
    });

  } catch (error) {
    console.error("Error creating location:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create location",
    });
  }
};

// Get all locations
export const getAllLocations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const locations = await Location.find();

    res.status(200).json({
      success: true,
      count: locations.length,
      data: locations,
    });

  } catch (error) {
    console.error("Error fetching locations:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch locations",
    });
  }
};

// Update an existing location
export const updateLocation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const { name, type, address, isMain } = req.body;

    const location = await Location.findByIdAndUpdate(
      id,
      {
        name,
        type,
        address,
        isMain,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!location) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      message: "Location updated successfully",
      data: location,
    });

  } catch (error) {
    console.error("Error updating location:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update location",
    });
  }
};

// Delete an existing location
export const deleteLocation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const location = await Location.findByIdAndDelete(id);

    if (!location) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      message: "Location deleted successfully",
      data: location,
    });

  } catch (error) {
    console.error("Error deleting location:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete location",
    });
  }
};

// Set a location as the main location
export const setMainLocation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    // Check if the location exists
    const location = await Location.findById(id);

    if (!location) {
      res.status(404).json({
        success: false,
        message: "Location not found",
      });

      return;
    }

  // Remove main status from all locations
await Location.updateMany(
  {},
  { $set: { isMain: false } }
);

// Set the selected location as main
const updatedLocation = await Location.findByIdAndUpdate(
  id,
  { $set: { isMain: true } },
  { new: true, runValidators: true }
);

    res.status(200).json({
      success: true,
      message: "Main location updated successfully",
    data: updatedLocation,
    });

  } catch (error) {
    console.error("Error setting main location:", error);

    res.status(500).json({
      success: false,
      message: "Failed to set main location",
    });
  }
};