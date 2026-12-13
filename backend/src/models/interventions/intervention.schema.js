import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
})

const historySchema = new mongoose.Schema({
    action: {
        type: String,
        enum: ["created","claimed","in_progress","completed"],
        required: true
    },
    user: {
        type: String,
        enum: ["client", "technician"],
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now,
        required: true
    }
})

const interventionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        site: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Site",
            required: true
        },

        secteur: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Secteur",
            required: true
        },

        location: {
            type: {
                type: String,
                enum: ["Point"],
                required: true
            },
            coordinates: {
                type: [Number],
                required: true,
            }
        },

        status: {
            type: String,
            enum: ["pending","assigned","in_progress","completed"],
            default: "pending"
        },

        technician: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        note: [noteSchema],
        history: [historySchema]

    },
    {
        timestamps: true
    }
);

interventionSchema.index({ location: "2dsphere" });

export default mongoose.model("Intervention", interventionSchema);