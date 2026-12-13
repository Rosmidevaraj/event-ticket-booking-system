const express = require("express");
const Event = require("../models/Event");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// Create Event
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const event = await Event.create(req.body);

        res.status(201).json({
            message: "Event created successfully",
            event
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Search Events
router.get("/search", authMiddleware, async (req, res) => {
    try {
        const { name, venue, category, date, minPrice, maxPrice } = req.query;

        const filter = {};

        if (name) filter.name = { $regex: name, $options: "i" };
        if (venue) filter.venue = { $regex: venue, $options: "i" };
        if (category) filter.category = category;
        if (date) filter.date = { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) };
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        const events = await Event.find(filter);

        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get All Events
router.get("/", authMiddleware, async (req, res) => {
    try {
        const events = await Event.find();
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
// Add Seats to Event
router.post("/:id/add-seats", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { seats } = req.body;

        if (!Number.isInteger(seats) || seats < 1) {
            return res.status(400).json({
                message: "Seats must be at least 1"
            });
        }

        const event = await Event.findByIdAndUpdate(
            req.params.id,
            { $inc: { availableSeats: seats } },
            { new: true }
        );

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.status(200).json({
            message: "Seats added successfully",
            event
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
// Update Event
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        res.status(200).json({
            message: "Event updated successfully",
            event
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete Event
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);

        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        res.status(200).json({
            message: "Event deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;