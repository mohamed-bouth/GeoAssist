import express from "express"
import authenticate from "../../middlewares/authenticate.js"
import authorize from "../../middlewares/authorize.js"
import { getSecteurByLocation, getSecteurs } from "./secteur.controller.js"

const router = express.Router()

router.get("/", authenticate, authorize("client"), getSecteurs)
router.post("/locate", authenticate, authorize("client"), getSecteurByLocation)

export default router
