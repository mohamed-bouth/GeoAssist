import express from "express"
import authRoutes from "./models/auth/auth.routes.js"
import profileRoutes from "./models/profiles/profile.routes.js"
import technicianRoutes from "./models/technicians/technician.routes.js"
import secteurRoutes from "./models/secteurs/secteur.routes.js"
import siteRoutes from "./models/sites/site.routes.js"
import interventionRoutes from "./models/interventions/intervention.routes.js"
import statisticRoutes from "./models/statistics/statistic.routes.js"

const router = express.Router()

router.use("/auth" , authRoutes)
router.use("/profiles", profileRoutes)
router.use("/technicians", technicianRoutes)
router.use("/secteurs", secteurRoutes)
router.use("/sites", siteRoutes)
router.use("/interventions", interventionRoutes)
router.use("/statistics", statisticRoutes)

export default router