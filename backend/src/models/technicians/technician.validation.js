import z from "zod"

export const locationSchema = z.object({
    location: z.object({
        type: z.literal("Point"),
        coordinates: z.tuple([
            z.number().min(-180).max(180),
            z.number().min(-90).max(90)
        ])
    })
})

export const availabilitySchema = z.object({
    availability: z.boolean()
})
