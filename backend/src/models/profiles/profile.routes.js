import express from "express"
import authenticate from "../../middlewares/authenticate.js"
import { getProfile, updateProfileLocation } from "./profile.controller.js"
import authorize from "../../middlewares/authorize.js"

const router = express.Router()

router.get("/me", authenticate, getProfile)
router.patch("/update/location", authenticate, authorize("technician"), updateProfileLocation)

export default router