import z from "zod"

const siteIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid site ID")

const siteFields = {
    name: z.string().trim().min(3).max(100),
    address: z.string().trim().min(1),
    location: z.object({
        type: z.literal("Point"),
        coordinates: z.tuple([
            z.number().min(-180).max(180),
            z.number().min(-90).max(90)
        ])
    }).strict(),
    status: z.enum(["active", "inactive"])
}

const createSiteSchema = z.object({
    ...siteFields,
    status: siteFields.status.optional()
}).strict()

const updateSiteSchema = z.object(siteFields)
    .partial()
    .strict()
    .refine((data) => Object.keys(data).length > 0, "At least one site field is required")

export { createSiteSchema, siteIdSchema, updateSiteSchema }
