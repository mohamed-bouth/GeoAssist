import express from "express"
import authenticate from "../../middlewares/authenticate.js"
import authorize from "../../middlewares/authorize.js"
import { changeInterventionStatus, claimIntervention, createIntervention, getIntervention, getInterventions, nearbyIntervention, noteOnIntervention } from "./intervention.controller.js"

const router = express.Router()

router.get("/", authenticate, getInterventions)
router.post("/nearby", authenticate, authorize("technician"), nearbyIntervention)
router.get("/:id", authenticate, getIntervention)


router.post("/", authenticate, authorize("client"), createIntervention)
router.post("/:id/notes", authenticate, noteOnIntervention)

router.patch("/:id/claim", authenticate, authorize("technician"), claimIntervention)
router.patch("/:id/status", authenticate, authorize("technician"), changeInterventionStatus)

export default router