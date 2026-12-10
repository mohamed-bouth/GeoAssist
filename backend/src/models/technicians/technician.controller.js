import { updateTechnicianAvailabilityService, updateTechnicianLocationService } from "./technician.service.js"
import { availabilitySchema, locationSchema } from "./technician.validation.js"

export async function updateTechnicianLocation(req, res, next){
    try{
        const validLocation = locationSchema.safeParse(req.body)

        if (!validLocation.success) {
            return next(validLocation.error)
        }

        const technician = await updateTechnicianLocationService(req.user.userId, validLocation.data)

        return res.json({
            success: true,
            data: technician
        })
    }catch(error){
        next(error)
    }
}

export async function updateTechnicianAvailability(req, res, next){
    try{
        const validAvailability = availabilitySchema.safeParse(req.body)

        if (!validAvailability.success) {
            return next(validAvailability.error)
        }

        const technician = await updateTechnicianAvailabilityService(req.user.userId, validAvailability.data)

        return res.json({
            success: true,
            data: technician
        })
    }catch(error){
        next(error)
    }
}
