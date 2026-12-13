import mongoose from "mongoose"
import secteurSchema from "../secteurs/secteur.schema.js"
import siteSchema from "../sites/site.schema.js"
import userSchema from "../users/user.schema.js"
import interventionSchema from "./intervention.schema.js"

export async function getInterventionService(user){

    let filter = {}

    if(user.role === "client"){
        filter.client = user.userId
    }else{
        filter.technician = user.userId
    }

    const interventions = await interventionSchema.find(filter)

    return interventions
}

export async function getInterventionByIdService(user, interventionId){

    let filter = {
        _id: interventionId
    }

    if(user.role === "client"){
        filter.client = user.userId
    }else{
        filter.technician = user.userId
    }

    const intervention = await interventionSchema
        .findOne(filter)
        .populate("site", "name address")
        .populate("secteur", "label code")

    if(!intervention){
        const error = new Error("Intervention not found!")
        error.status = 404
        throw error
    }

    return intervention
}

export async function createInterventionService(user, data){
    
    const site = await siteSchema.findById(data.site)

    if(!site){
        const error = new Error("site not found!")
        error.status = 404
        throw error
    }

    if(site.client.toString() !== user.userId){
        const error = new Error("site does not belong to you!")
        error.status = 403
        throw error
    }

    const secteur = await secteurSchema.findById(site.secteur)

    if(!secteur){
        const error = new Error("secteur not found!")
        error.status = 404
        throw error
    }

    if(!secteur.active){
        const error = new Error("Site must belong to an active secteur!")
        error.status = 400
        throw error
    }

    if(data?.note?.content){
        data.note.createdBy = user.userId
    }


    const intervention = await interventionSchema.create({
        ...data,
        location: site.location,
        client: user.userId,
        site: site.id,
        secteur: secteur.id,
        history: [{
            action: "created",
            user: user.role,
            userId: user.userId
        }]
    })

    return intervention
    
}

export async function nearbyInterventionService(userId, data){

    const {radius} = data

    const user = await userSchema.findById(userId)

    if(!user){
        const error = new Error("user not found!")
        error.status = 404
        throw error
    }

    if(!user.availability){
        const error = new Error("You must be available first!")
        error.status = 403
        throw error
    }

    const coordinates = user.location?.coordinates
    if(
        user.location?.type !== "Point" ||
        !Array.isArray(coordinates) ||
        coordinates.length !== 2 ||
        !coordinates.every(Number.isFinite) ||
        coordinates[0] < -180 ||
        coordinates[0] > 180 ||
        coordinates[1] < -90 ||
        coordinates[1] > 90
    ){
        const error = new Error("Please update your location first!")
        error.status = 400
        throw error
    }

    const interventions = await interventionSchema.aggregate([
        {
            $geoNear: {
                near: user.location,
                key: "location",
                distanceField: "distance",
                maxDistance: radius * 1000,
                spherical: true,
                query: {
                    status: "pending",
                    technician: null
                }
            }
        },
        {
            $limit: 5
        },
        {
            $addFields: {
                distanceKm: {
                    $divide: ["$distance", 1000]
                }
            }
        }
    ])

    return interventions
}

export async function claimInterventionService(userId, interventionId){
    
    const user = await userSchema.findById(userId)

    if(!user){
       const error = new Error("user not found!")
       error.status = 404
       throw error
    }

    if(!user.availability){
        const error = new Error("You must be available first!")
        error.status = 403
        throw error
    }

    const isHasInterventionWorkingOnIt = await interventionSchema.exists({
        technician: user._id,
        status: {
            $in: ["assigned", "in_progress"]
        },

    })

    if(isHasInterventionWorkingOnIt){
        const error = new Error("You have already claimed another intervention!")
        error.status = 409
        throw error
    }

    const intervention = await interventionSchema.findOneAndUpdate({
            _id: interventionId,
            technician: null,
            status: "pending",

        },
        {
            $set: {
                technician: user._id,
                status: "assigned"
            },
            $push: {
                history: {
                    action: "claimed",
                    user: user.role,
                    userId: user._id
                }
            }
        },
        { new: true, runValidators: true }
    )

    if (!intervention) {
        const error = new Error("Intervention is no longer available!")
        error.status = 409
        throw error
    }

    return intervention

}

export async function changeInterventionStatusService(userId, interventionId){

    const user = await userSchema.findById(userId)

    if(!user){
        const error = new Error("user not found!")
        error.status = 404
        throw error
    }

    const intervention = await interventionSchema.findById(interventionId)

    if(!intervention){
        const error = new Error("intervention not found!")
        error.status = 404
        throw error
    }

    if(!intervention?.technician || intervention?.technician.toString() !== userId || intervention?.status === "pending"){
        const error = new Error("you are not allowed to modify this intervention!")
        error.status = 403
        throw error
    }

    if(intervention?.status === "completed"){
        const error = new Error("this Intervention is already completed!")
        error.status = 403
        throw error
    }

    let action
    if(intervention.status === "assigned"){
        intervention.status = "in_progress"
        action = "in_progress"
    }else if (intervention.status === "in_progress"){
        intervention.status = "completed"
        action = "completed"
    }

    intervention.history.push({
        action,
        user: user.role,
        userId: user._id
    })
    await intervention.save()

    return intervention
}

export async function noteOnInterventionService(userId, interventionId, data){

    const user = await userSchema.findById(userId)

    if(!user){
        const error = new Error("user not found!")
        error.status = 404
        throw error
    }

    const intervention = await interventionSchema.findById(interventionId)

    if(!intervention){
        const error = new Error("intervention not found!")
        error.status = 404
        throw error
    }

    if(intervention.status === "completed"){
        const error = new Error("intervention is completed!")
        error.status = 409
        throw error
    }

    if(intervention.client.toString() === userId){
        intervention.note.push({
            content: data.content,
            createdBy: userId
        })

        await intervention.save()

        return
    }

    if(!intervention?.technician || intervention?.technician.toString() !== userId || intervention?.status === "pending"){
        const error = new Error("you are not allowed to note on this intervention!")
        error.status = 403
        throw error
    }

    intervention.note.push({
        content: data.content,
        createdBy: userId
    })

    await intervention.save()
}