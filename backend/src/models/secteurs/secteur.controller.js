import { getSecteursService } from "./secteur.service.js"
import { listSecteursQuerySchema } from "./secteur.validation.js"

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
