import userSchema from "../models/users/user.schema.js";
import { hashPassword } from "../utils/passwordHandler.js";

const demoUsers = [
    {
        name: "GeoAssist Client",
        email: "client@geoassist.local",
        password: "Client@123",
        role: "client",
        status: "active",
        availability: false,
    },
    {
        name: "GeoAssist Technician",
        email: "technician@geoassist.local",
        password: "Technician@123",
        role: "technician",
        status: "active",
        availability: true,
        location: {
            type: "Point",
            coordinates: [-2.928661, 35.16896],
        },
    },
];

export async function seedUsers() {
    const seededUsers = [];

    for (const demoUser of demoUsers) {
        const existingUser = await userSchema.findOne({ email: demoUser.email });

        if (existingUser) {
            console.log(`User already seeded: ${demoUser.email}`);
            seededUsers.push(existingUser);
            continue;
        }

        const passwordHash = await hashPassword(demoUser.password);

        const createdUser = await userSchema.create({
            name: demoUser.name,
            email: demoUser.email,
            passwordHash,
            role: demoUser.role,
            status: demoUser.status,
            availability: demoUser.availability,
            ...(demoUser.location ? { location: demoUser.location } : {}),
        });

        seededUsers.push(createdUser);
        console.log(`User seeded: ${demoUser.email}`);
    }

    return seededUsers;
}
