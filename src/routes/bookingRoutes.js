const express = require('express');
const mongoose = require('mongoose');
const bookingRouter = express.Router();

bookingRouter.use(express.json());






module.exports = bookingRouter;