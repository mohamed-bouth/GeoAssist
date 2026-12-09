import mongoose from "mongoose";

const secteurSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
    },

    label: {
      type: String,
      required: true,
    },

    active: {
      type: Boolean,
      required: true,
      default: true,
    },

    area: {
      type: {
        type: String,
        enum: ["Polygon"],
        required: true,
      },

      coordinates: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
      },
    },
  },
  { timestamps: true }
);

secteurSchema.index({ area: "2dsphere" });

export default mongoose.model("Secteur", secteurSchema);