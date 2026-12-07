import express from "express";
import cors from "cors"
import morgan from "morgan"

import routes from "./src/routes.js"

import notFound from "./src/middlewares/notFound.js";
import errorHandler from "./src/middlewares/errorHandler.js";

const app = express();

app.use(express.json());

app.use(cors())

app.use(morgan('common'))

app.use("/api", routes)

app.get("/" , (req, res) => {
    return res.json({
        message: "welcome to GeoAssist"
    })
})

app.use(notFound)
app.use(errorHandler)

export default app