import express from "express"
import authenticate from "../../middlewares/authenticate.js"
import { getProfile } from "./profile.controller.js"

const router = express.Router()

router.get("/me", authenticate, getProfile)

export default router