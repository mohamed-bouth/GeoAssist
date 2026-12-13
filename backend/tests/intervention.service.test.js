
import { jest } from "@jest/globals";

// 1. Create mock functions
const userFindById = jest.fn();
const interventionExists = jest.fn();
const interventionFindOneAndUpdate = jest.fn();
const interventionFindById = jest.fn();

// 2. Mock User model
jest.unstable_mockModule(
    "../src/models/users/user.schema.js",
    () => ({
        default: {
            findById: userFindById
        }
    })
);

// 3. Mock Intervention model
jest.unstable_mockModule(
    "../src/models/interventions/intervention.schema.js",
    () => ({
        default: {
            exists: interventionExists,
            findOneAndUpdate: interventionFindOneAndUpdate,
            findById: interventionFindById
        }
    })
);

// 4. Import real services
const {
    claimInterventionService,
    changeInterventionStatusService
} = await import("../src/models/interventions/intervention.service.js");

// Reset mocks before each test
beforeEach(() => {
    jest.clearAllMocks();
});


// =====================================
// TEST 1: Claim intervention successfully
// =====================================

test("technician can claim an intervention", async () => {

    // Arrange: Prepare data
    userFindById.mockResolvedValue({
        _id: "technician-1",
        role: "technician",
        availability: true
    });

    interventionExists.mockResolvedValue(null);

    const intervention = {
        _id: "intervention-1",
        status: "assigned"
    };

    interventionFindOneAndUpdate.mockResolvedValue(intervention);

    // Act: Execute service
    const result = await claimInterventionService(
        "technician-1",
        "intervention-1"
    );

    // Assert: Check result
    expect(result).toBe(intervention);

    expect(interventionFindOneAndUpdate).toHaveBeenCalled();
});


// =====================================
// TEST 2: Technician is unavailable
// =====================================

test("unavailable technician cannot claim intervention", async () => {

    userFindById.mockResolvedValue({
        _id: "technician-1",
        role: "technician",
        availability: false
    });

    interventionExists.mockResolvedValue(null);

    await expect(
        claimInterventionService("technician-1", "intervention-1")
    ).rejects.toMatchObject({
        status: 403
    });

    // Check that no update happened
    expect(interventionFindOneAndUpdate).not.toHaveBeenCalled();
});


// =====================================
// TEST 3: Technician is already occupied
// =====================================

test("technician cannot claim another intervention", async () => {

    userFindById.mockResolvedValue({
        _id: "technician-1",
        role: "technician",
        availability: true
    });

    interventionExists.mockResolvedValue({
        _id: "existing-intervention"
    });

    await expect(
        claimInterventionService("technician-1", "intervention-1")
    ).rejects.toMatchObject({
        status: 409
    });

    expect(interventionFindOneAndUpdate).not.toHaveBeenCalled();
});


// =====================================
// TEST 4: Change status to in_progress
// =====================================

test("assigned intervention changes to in_progress", async () => {

    // Arrange
    userFindById.mockResolvedValue({
        _id: "technician-1",
        role: "technician",
        availability: true
    });

    const intervention = {
        technician: {
            toString: () => "technician-1"
        },
        status: "assigned",
        history: [],
        save: jest.fn().mockResolvedValue(undefined)
    };

    interventionFindById.mockResolvedValue(intervention);

    // Act
    const result = await changeInterventionStatusService(
        "technician-1",
        "intervention-1"
    );

    // Assert
    expect(result.status).toBe("in_progress");

    expect(result.history).toContainEqual({
        action: "in_progress",
        user: "technician",
        userId: "technician-1"
    });

    expect(intervention.save).toHaveBeenCalled();
});
