import z from "zod"

const noteSchema = z.object({
    content: z.string().max(2000).min(1)
})

const interventionFields = {
    title: z.string(),
    description: z.string(),
    site: z.string().regex(/^[a-f\d]{24}$/i, "Invalid site ID!"),
    status: z.enum(["pending","assigned","in_progress","completed"]),
    note: noteSchema
}

const createInterventionSchema = z.object({
    ...interventionFields,
    note: noteSchema.optional(),
    status: interventionFields.status.optional()
}).strict()

const updateInterventionSchema = z.object(interventionFields)
    .partial()
    .strict()
    .refine((data) => Object.keys(data).length > 0, "At least one site field is required")

const radiusSchema = z.object({
    radius: z.coerce.number().min(1).max(1000)
})

export { updateInterventionSchema, createInterventionSchema, radiusSchema, noteSchema }