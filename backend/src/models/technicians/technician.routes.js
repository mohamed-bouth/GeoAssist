import express from "express"
import authenticate from "../../middlewares/authenticate.js"
import authorize from "../../middlewares/authorize.js"
import { updateTechnicianLocation, updateTechnicianAvailability } from "./technician.controller.js"

const router = express.Router()

router.patch("/me/location", authenticate, authorize("technician"), updateTechnicianLocation)
router.patch("/me/availability", authenticate, authorize("technician"), updateTechnicianAvailability)

export default router
