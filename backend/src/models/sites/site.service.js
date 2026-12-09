import secteurSchema from "../secteurs/secteur.schema.js"
import siteSchema from "./site.schema.js"

function createNotFoundError() {
    const error = new Error("Site not found")
    error.name = "NotFoundError"
    error.status = 404
    return error
}

export async function getSiteService(siteId, user) {
    const filter = user.role === "client"
        ? { _id: siteId, client: user.userId }
        : { _id: siteId }
    const site = await siteSchema.findOne(filter)

    if (!site) {
        throw createNotFoundError()
    }

    return site
}

export async function getSitesService(user) {
    const filter = user.role === "client" ? { client: user.userId } : {}

    return siteSchema.find(filter)
}

export async function createSiteService(clientId, data) {

    const secteur = await secteurSchema.findOne({
        area: {
            $geoIntersects: {
                $geometry: {
                    type: "Point",
                    coordinates: [data.location.coordinates[0],data.location.coordinates[1]]
                }
            }
        }
    })

    if(!secteur){
        const error = new Error("Location must be on a valid Secteur")
        error.status = 400
        throw error
    }

    return siteSchema.create({
        ...data,
        secteur: secteur.id,
        client: clientId
    })

}

export async function updateSiteService(siteId, clientId, data) {

    if(data?.location){
        const secteur = await secteurSchema.findOne({
            active: true,
            area: {
                $geoIntersects: {
                    $geometry: {
                        type: "Point",
                        coordinates: [data.location.coordinates[0],data.location.coordinates[1]]
                    }
                }
            }
        })

        if(!secteur){
            const error = new Error("Location must be on a valid Secteur")
            error.status = 400
            throw error
        }

        data.secteur = secteur.id
    }

    const site = await siteSchema.findOneAndUpdate(
        { _id: siteId, client: clientId },
        data,
        {
            new: true,
            runValidators: true
        }
    )

    if (!site) {
        throw createNotFoundError()
    }

    return site
}