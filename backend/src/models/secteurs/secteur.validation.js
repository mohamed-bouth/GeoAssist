import z from "zod"

const listSecteursQuerySchema = z.object({
    active: z.enum(["true", "false"])
        .transform((value) => value === "true")
        .optional()
}).strict()

export { listSecteursQuerySchema }
