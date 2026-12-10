import { Router } from "express";
import {
  createLocation,
  getAllLocations,
  updateLocation,
  deleteLocation,
  setMainLocation
} from "../controllers/locationController.js";

const router = Router();

// Create a new location
router.post("/", createLocation);

// Get all locations
router.get("/", getAllLocations);

// update location 
router.put("/:id", updateLocation);
export default router;

// delete location
router.delete("/:id", deleteLocation);

// set main location
router.patch("/:id/main", setMainLocation);