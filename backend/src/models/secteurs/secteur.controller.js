import { getSecteurByLocationService, getSecteursService } from "./secteur.service.js"
import { listSecteursQuerySchema, secteurLocationSchema } from "./secteur.validation.js"

export async function getSecteurs(req, res, next) {
    try {
        const validQuery = listSecteursQuerySchema.safeParse(req.query)

        if (!validQuery.success) {
            return next(validQuery.error)
        }

        const secteurs = await getSecteursService(validQuery.data.active)

        return res.json({
            success: true,
            data: secteurs
        })
    } catch (error) {
        next(error)
    }
}

export async function getSecteurByLocation(req, res, next) {
    try {
        const validLocation = secteurLocationSchema.safeParse(req.body)

        if (!validLocation.success) {
            return next(validLocation.error)
        }

        const secteur = await getSecteurByLocationService(validLocation.data.location)

        if (!secteur) {
            const error = new Error("This location is outside all sectors!")
            error.status = 404
            throw error
        }

        return res.json({
            success: true,
            data: secteur
        })
    } catch (error) {
        next(error)
    }
}
