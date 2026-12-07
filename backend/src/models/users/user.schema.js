import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    role: {
        type: String,
        required: true,
        default: "client"
    },
    name: {
        type: String,
        required: true,
        minLength: 10,
        maxLength: 254,
    },
    email: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
        trim: true,
        minLength: 10,
        maxLength: 254,
    },
    passwordHash: {
        type: String,
        required: true,
        select: false,
    },
    status: {
        type: String,
        required: true,
        enum: ["active", "inactive", "suspended"],
        default: "active",
    },
    availability: {
        type: Boolean,
        required: true,
        default: false
    }
}, { timestamps: true })

export default mongoose.model("User", userSchema)