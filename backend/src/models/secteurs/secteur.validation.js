import z from "zod"

const listSecteursQuerySchema = z.object({
    active: z.enum(["true", "false"])
        .transform((value) => value === "true")
        .optional()
}).strict()

const secteurLocationSchema = z.object({
    location: z.object({
        type: z.literal("Point"),
        coordinates: z.tuple([
            z.number().min(-180).max(180),
            z.number().min(-90).max(90)
        ])
    }).strict()
}).strict()

export { listSecteursQuerySchema, secteurLocationSchema }
