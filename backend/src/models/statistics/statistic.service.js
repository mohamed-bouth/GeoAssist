import interventionSchema from "../interventions/intervention.schema.js";
import userSchema from "../users/user.schema.js";
import mongoose from "mongoose";

export async function getStatisticsService(userId) {
  const user = await userSchema.findById(userId);

  if (!user) {
    const error = new Error("user not found!");
    error.status = 404;
    throw error;
  }

  let role = null;

  if (user.role === "client") {
    role = "client";
  } else {
    role = "technician";
  }

  console.log(role)

  const interventions = await interventionSchema.aggregate([
    {
      $match: {
        [role]: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $facet: {
        total: [
          {
            $count: "count",
          },
        ],
        locations: [
          {
            $project: {
              location: 1,
            },
          },
        ],
        byStatus: [
          {
            $group: {
              _id: "$status",
              total: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 0,
              status: "$_id",
              total: 1,
            },
          },
        ],
      },
    },
  ]);

  return interventions;
}
