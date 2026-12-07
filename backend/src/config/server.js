import app from "../../app.js"
import env from "./env.js"
import "./database.js"

app.listen(env.port, env.host , () => {

    console.log(`backend is running on HOST ${env.host} and PORT ${env.port}`)

})