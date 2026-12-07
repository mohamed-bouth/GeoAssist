import mongoose from "mongoose";
import env from "./env.js";

try {
    console.log("Database is Connecting...")
    await mongoose.connect(env.mongoUri)
    console.log('Database Connected !')

}catch (error) {

    console.error(`Error on Database Connection :  ${error}`)

}