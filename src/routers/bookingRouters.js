const express = require("express");
const bookingRoute = express.Router();
const Booking = require("../controllers/bookingController");
const {authMiddleWare} = require("../middleware/auth")

bookingRoute.post('/', authMiddleWare,Booking.createBooking);
bookingRoute.delete('/:id/cancel', authMiddleWare,Booking.cancelBooking);
bookingRoute.get('/my', authMiddleWare,Booking.getMyBookings);

module.exports = bookingRoute;