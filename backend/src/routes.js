import express from "express"
import authRoutes from "./models/auth/auth.routes.js"
import profileRoutes from "./models/profiles/profile.routes.js"

const router = express.Router()

router.use("/auth" , authRoutes)
router.use("/profiles", profileRoutes)

export default router