import express from "express"
import authenticate from "../../middlewares/authenticate.js"
import authorize from "../../middlewares/authorize.js"
import { getSecteurs } from "./secteur.controller.js"

const router = express.Router()

router.get("/", authenticate, authorize("client"), getSecteurs)

export default router
