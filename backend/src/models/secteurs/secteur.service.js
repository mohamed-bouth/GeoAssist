import Secteur from "./secteur.schema.js"

export async function getSecteursService(active) {
    if (active === undefined) {
        return Secteur.find()
    }

    return Secteur.find({ active })
}

export async function getSecteurByLocationService(location) {
    return Secteur.findOne({
        area: {
            $geoIntersects: {
                $geometry: location
            }
        }
    })
}
