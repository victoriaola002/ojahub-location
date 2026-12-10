import { Router } from "express";

import {
  createInventory,
  getInventoryByLocation,
  getLocationSummary,
  updateInventory,
  deleteInventory
} from "../controllers/inventoryController.js";

const router = Router();

// Create inventory
router.post("/", createInventory);

// Get inventory by location
router.get("/:locationId", getInventoryByLocation);

// Get inventory summary for a location
router.get("/:locationId/summary", getLocationSummary);

// Update an inventory record
router.put("/item/:id", updateInventory);

// Delete an inventory record
router.delete("/item/:id", deleteInventory);
export default router;