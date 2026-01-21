const express = require('express');
const mongoose = require('mongoose');
const bookingRouter = express.Router();
const port = 3000;

bookingRouter.use(express.json());

module.exports = bookingRouter;