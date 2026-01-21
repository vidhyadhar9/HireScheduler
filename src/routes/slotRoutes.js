const express = require('express');
const mongoose = require('mongoose');
const slotRouter = express.Router();
const port = 3000;

slotRouter.use(express.json());

module.exports = slotRouter;