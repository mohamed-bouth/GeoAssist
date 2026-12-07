import express from "express";
import cors from "cors"
import morgan from "morgan"

const app = express();

app.use(express.json());

app.use(cors())

app.use(morgan('common'))

app.get("/" , (req, res) => {
    return res.json({
        message: "welcome to GeoAssist"
    })
})

export default app