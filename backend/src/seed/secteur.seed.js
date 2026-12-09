import fs from "node:fs";
import secteurSchema from "../models/secteurs/secteur.schema.js";
import mongoose from "mongoose";
import env from "../config/env.js"

function readJsonFile(relativePathFile){

    const fileUrl = new URL( relativePathFile, import.meta.url);

    return JSON.parse(fs.readFileSync(fileUrl, "utf-8"));
}


const data = readJsonFile("./data/Nador_GeoAssist_enriched.geojson")

const secteurs = data.features.map((feature) => {
    return {
        code: feature.properties.code,
        label: feature.properties.name_fr,
        area : feature.geometry,
    }
})

async function seedSecteurs(){
    try {

        console.log("seeding...")
        await mongoose.connect(env.mongoUri)

        const secteur = await secteurSchema.find()

        if(secteur.length > 0){
            console.log("secteur already seed!")
            return 
        }

        await secteurSchema.insertMany(secteurs)
        console.log("seeding Completed!")
    }catch (error){

        console.error("seeding faild!")
        console.error(error)
    }finally{

        await mongoose.disconnect()
    }
}
seedSecteurs()








