import { success } from "zod"
import { changeInterventionStatusService, claimInterventionService, createInterventionService, getInterventionByIdService, getInterventionService, nearbyInterventionService, noteOnInterventionService } from "./intervention.service.js"
import { createInterventionSchema, noteSchema, radiusSchema, updateInterventionSchema } from "./intervention.validation.js"

export async function getInterventions(req, res, next){
    try{
        const interventions = await getInterventionService(req.user)

        return res.status(200).json({
            success: true,
            data: interventions,
        })

    }catch(error){
        next(error)
    }
}

export async function getIntervention(req, res, next){
    try{
        const intervention = await getInterventionByIdService(req.user , req.params.id)

        return res.status(200).json({
            success: true,
            data: intervention,
        })

    }catch(error){
        next(error)
    }
}

export async function createIntervention(req, res, next){
    try{

        const validIntervention = createInterventionSchema.safeParse(req.body)

        if(!validIntervention.success){
            throw validIntervention.error
        }

        const intervention = await createInterventionService(req.user, validIntervention.data)

        return res.status(201).json({
            success: true,
            data: intervention
        })

    }catch(error){
        next(error)
    }
}

export async function nearbyIntervention(req, res, next){
    try{

        const validRadius = radiusSchema.safeParse({
            radius: req.query.radius ?? req.body?.radius
        })

        if(!validRadius.success){
            throw validRadius.error
        }

        const interventions = await nearbyInterventionService(req.user.userId, validRadius.data)

        res.status(200).json({
            success: true,
            data: interventions
        })

    }catch(error){
        next(error)
    }
}

export async function claimIntervention(req, res, next){
    try{

        const intervention = await claimInterventionService(req.user.userId, req.params.id)

        res.status(200).json({
            success: true,
            meassage: "you have claimed Intervention!",
            data: intervention
        })

    }catch(error){
        next(error)
    }
}

export async function changeInterventionStatus(req, res, next){
    try{

        const intervention = await changeInterventionStatusService(req.user.userId, req.params.id)

        res.status(200).json({
            success: true,
            meassage: `you have change intervention status to ${intervention.status}`,
            data: intervention
        })

    }catch(error){
        next(error)
    }
}

export async function noteOnIntervention(req, res, next){
    try{

        const validNote = noteSchema.safeParse(req.body)

        if(!validNote.success){
            throw validNote.error
        }
        
        await noteOnInterventionService(req.user.userId, req.params.id, validNote.data)

        res.status(201).json({
            success: true,
            message: "note created successfuly!"
        })

    }catch(error){
        next(error)
    }
}