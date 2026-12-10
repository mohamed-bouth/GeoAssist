import { getProfileService } from "./profile.service.js"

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
