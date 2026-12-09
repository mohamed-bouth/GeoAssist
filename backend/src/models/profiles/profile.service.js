import userSchema from "../users/user.schema.js";

export async function getProfileService(userId){

    console.log(userId)

    const user = await userSchema.findById(userId)

    if(!user){
        const error = new Error("Profile Not Found!")
        error.name = "NotFoundError"
        error.status = 404
        throw error
    }

    return user
}

export async function updateProfileLocationService (userId, data){

    const { location } = data

    const updatedUser = await userSchema.findByIdAndUpdate(
        userId,
        { location },
        {
            new: true,
            runValidators: true
        }
    );

    return updatedUser
};