import { getProfileService, updateProfileLocationService } from "./profile.service.js"
import { locationSchema } from "./profile.validation.js"

export async function getProfile(req, res, next){
    try{
        const profile = await getProfileService(req.user.userId)

        return res.json({
            success: true,
            message: "profile loaded successfully!",
            data: profile
        })
    }catch(error){
        next(error)
    }
}

export async function updateProfileLocation(req, res, next){
    try{
        const validLocation = locationSchema.safeParse(req.body)

        if (!validLocation.success) {
            return next(validLocation.error)
        }

        const profile = await updateProfileLocationService(req.user.userId, validLocation.data)

        return res.json({
            success: true,
            data: profile
        })
    }catch(error){
        next(error)
    }
}

