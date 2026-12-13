import mongoose from "mongoose";
import env from "../config/env.js";
import { seedSecteurs } from "./secteur.seed.js";
import { seedUsers } from "./user.seed.js";

async function seedDatabase() {
    try {
        await mongoose.connect(env.mongoUri);
        console.log("Database connected for seeding...");

        await seedSecteurs();
        await seedUsers();

        console.log("Database seeding completed!");
    } catch (error) {
        console.error("Database seeding failed!");
        console.error(error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();
