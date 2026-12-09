import { createSiteService, getSiteService, getSitesService, updateSiteService } from "./site.service.js"
import { createSiteSchema, siteIdSchema, updateSiteSchema } from "./site.validation.js"

export async function getSites(req, res, next) {
    try {
        const sites = await getSitesService(req.user)

        return res.json({
            success: true,
            data: sites
        })
    } catch (error) {
        next(error)
    }
}

export async function getSite(req, res, next) {
    try {
        const validSiteId = siteIdSchema.safeParse(req.params.id)

        if (!validSiteId.success) {
            return next(validSiteId.error)
        }

        const site = await getSiteService(validSiteId.data, req.user)

        return res.json({
            success: true,
            data: site
        })
    } catch (error) {
        next(error)
    }
}

export async function createSite(req, res, next) {
    try {
        const validSiteData = createSiteSchema.safeParse(req.body)

        if (!validSiteData.success) {
            return next(validSiteData.error)
        }

        const site = await createSiteService(req.user.userId, validSiteData.data)

        return res.status(201).json({
            success: true,
            data: site
        })
    } catch (error) {
        next(error)
    }
}

export async function updateSite(req, res, next) {
    try {
        const validSiteId = siteIdSchema.safeParse(req.params.id)

        if (!validSiteId.success) {
            return next(validSiteId.error)
        }

        const validSiteData = updateSiteSchema.safeParse(req.body)

        if (!validSiteData.success) {
            return next(validSiteData.error)
        }

        const site = await updateSiteService(
            validSiteId.data,
            req.user.userId,
            validSiteData.data
        )

        return res.json({
            success: true,
            data: site
        })
    } catch (error) {
        next(error)
    }
}