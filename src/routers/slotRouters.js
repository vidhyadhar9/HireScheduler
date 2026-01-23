const express = require("express");
const slotRouter = express.Router();

const slots = require("../controllers/slotController");
const {authMiddleWare} = require("../middleware/auth")


slotRouter.post('/create',authMiddleWare,slots.createSlot);
slotRouter.get('/all',authMiddleWare,slots.getAllSlots);
slotRouter.get('/:id',authMiddleWare,slots.getSlotByID);
slotRouter.patch('/:id',authMiddleWare,slots.updateSlotByID);
slotRouter.delete('/:id',authMiddleWare,slots.deleteSlotByID);

module.exports = slotRouter;