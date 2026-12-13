import fs from "node:fs";
import secteurSchema from "../models/secteurs/secteur.schema.js";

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

export async function seedSecteurs(){
    const existingSecteurs = await secteurSchema.find()

    if(existingSecteurs.length > 0){
        console.log("Sectors already seeded!")
        return existingSecteurs
    }

    const seededSecteurs = await secteurSchema.insertMany(secteurs)
    console.log("Sectors seeded successfully!")
    return seededSecteurs
}








