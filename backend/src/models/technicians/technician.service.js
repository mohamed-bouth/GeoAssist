import userSchema from "../users/user.schema.js"

export async function updateTechnicianLocationService(userId, data){
    const updatedTechnician = await userSchema.findByIdAndUpdate(
        userId,
        { location: data.location },
        {
            new: true,
            runValidators: true
        }
    )

    if(!updatedTechnician){
        const error = new Error("Technician Not Found!")
        error.name = "NotFoundError"
        error.status = 404
        throw error
    }

    return updatedTechnician
}

export async function updateTechnicianAvailabilityService(userId, data){
    const updatedTechnician = await userSchema.findByIdAndUpdate(
        userId,
        { availability: data.availability },
        {
            new: true,
            runValidators: true
        }
    )

    if(!updatedTechnician){
        const error = new Error("Technician Not Found!")
        error.name = "NotFoundError"
        error.status = 404
        throw error
    }

    return updatedTechnician
}
