require("dotenv").config();

const User = require("../models/User");
const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../app");
const os = require("os");

let token;
let bookingId;

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
        runtimeAdapters: {
            os: os
        }
    });

    console.log("Jest connected to MongoDB!");
}, 10000);

afterAll(async () => {
    await mongoose.connection.close();
});

describe("Event API", () => {

    // Test 1: Register a new user
    test("should register a new user", async () => {

        await User.deleteOne({
            email: "rosmi@example.com"
        });

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Rosmi",
                email: "rosmi@example.com",
                password: "123456"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.message).toBe(
            "User registered successfully"
        );
    });

    // Test 2: Login an existing user
    test("should login an existing user", async () => {
await User.findOneAndUpdate(
    { email: "rosmi@example.com" },
    { role: "admin" }
);
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "rosmi@example.com",
                password: "123456"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();

        token = response.body.token;
    });
    test("should create a new event", async () => {
await require("../models/Event").deleteOne({
    eventCode: "EVT001"
});
    const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${token}`)
        .send({
            eventCode: "EVT001",
            name: "Music Concert",
            venue: "Coimbatore",
            category: "Music",
            date: "2027-01-20T18:00:00.000Z",
            price: 500,
            availableSeats: 100
        });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe(
        "Event created successfully"
    );
});

    // Test 3: Reject access without a token
    test("should reject access without a token", async () => {

        const response = await request(app)
            .get("/api/events");

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe(
            "Access denied. No token provided."
        );
    });

    // Test 4: Return upcoming events with a valid token
    test("should return all upcoming events", async () => {

        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBeGreaterThan(0);
expect(response.body[0].name).toBe("Music Concert");
    });
    // Test 6: Book tickets successfully
test("should book tickets successfully", async () => {

    const Event = require("../models/Event");

    const event = await Event.findOne({
        eventCode: "EVT001"
    });

    const response = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set("Authorization", `Bearer ${token}`)
        .send({
            tickets: 2
        });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe(
        "Tickets booked successfully"
    );

    bookingId = response.body.booking._id;
});

// Test 7: Reject booking when seats are insufficient
test("should reject booking when seats are insufficient", async () => {

    const Event = require("../models/Event");

    const event = await Event.findOne({
        eventCode: "EVT001"
    });

    const response = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set("Authorization", `Bearer ${token}`)
        .send({
            tickets: 1000
        });

    expect(response.statusCode).toBe(400);
});

// Test 8: View my bookings
test("should return my bookings", async () => {

    const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
    
});

// Test 9: Cancel booking
test("should cancel my booking", async () => {

    const response = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe(
        "Booking cancelled successfully"
    );
});

});