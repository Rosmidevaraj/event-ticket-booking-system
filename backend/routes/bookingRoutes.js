const express = require("express");
const Booking = require("../models/Booking");
const Event = require("../models/Event");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Book Tickets
router.post("/events/:id/book", authMiddleware, async (req, res) => {
    try {
        const { tickets } = req.body;

        if (!Number.isInteger(tickets) || tickets < 1) {
            return res.status(400).json({
                message: "Ticket count must be at least 1"
            });
        }

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (new Date(event.date) < new Date()) {
            return res.status(400).json({
                message: "Cannot book a past event"
            });
        }

        if (tickets > event.availableSeats) {
            return res.status(400).json({
                message: "Not enough available seats"
            });
        }

        event.availableSeats -= tickets;
        await event.save();

        const booking = await Booking.create({
            user: req.user.id,
            event: event._id,
            tickets,
            totalPrice: tickets * event.price
        });

        res.status(201).json({
            message: "Tickets booked successfully",
            booking
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View My Bookings
router.get("/bookings/me", authMiddleware, async (req, res) => {
    try {
        const bookings = await Booking.find({
            user: req.user.id
        }).populate("event");

        res.status(200).json(bookings);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Cancel Booking
router.post("/bookings/:id/cancel", authMiddleware, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        if (booking.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can cancel only your own booking"
            });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({
                message: "Booking already cancelled"
            });
        }

        const event = await Event.findById(booking.event);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (new Date(event.date) <= new Date()) {
            return res.status(400).json({
                message: "Cannot cancel after event starts"
            });
        }

        event.availableSeats += booking.tickets;
        await event.save();

        booking.status = "cancelled";
        await booking.save();

        res.status(200).json({
            message: "Booking cancelled successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;