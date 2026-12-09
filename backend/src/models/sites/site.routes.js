import express from "express"
import authenticate from "../../middlewares/authenticate.js"
import authorize from "../../middlewares/authorize.js"
import { createSite, getSite, getSites, updateSite } from "./site.controller.js"

const router = express.Router()

router.get("/", authenticate, authorize("client", "technician"), getSites)
router.get("/:id", authenticate, authorize("client", "technician"), getSite)
router.post("/", authenticate, authorize("client"), createSite)
router.patch("/:id", authenticate, updateSite)

export default router