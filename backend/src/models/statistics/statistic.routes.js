import express from "express"
import authenticate from "../../middlewares/authenticate.js"
import { getStatistics } from "./statistic.controller.js"

const router = express.Router()

router.get("/", authenticate, getStatistics)

export default router