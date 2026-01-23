const express = require('express');
const Slot = require('../models/slot');
const User = require('../models/user');
const Booking = require('../models/booking');
const slotRouter = express.Router();

slotRouter.use(express.json());


//get slots
slotRouter.get('/all', async(req, res) => {
    const {from,to,availableSlots} = req.query;
    const page = req.query.page ? parseInt(req.query.page) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const offset = (page - 1) * limit;
    const query = {};
    if (from && to) {
        query.startTime = { $gte: new Date(from) };
        query.endTime = { $lte: new Date(to) };
    }
    
    //if availble slots true we have to find slots which are not fully booked
    
    try{
        const slots = await Slot.find(query).skip(offset).limit(limit);
        let filteredSlots = [];
        if(availableSlots === 'true'){
            for(const slot of slots){
                const bookedCount = await Booking.countDocuments({slotId: slot._id, status: 'BOOKED'});
                if(bookedCount < slot.capacity){
                    filteredSlots.push(slot);
                }
            }
            return res.status(200).send(filteredSlots);
        }

       return res.status(200).send(slots);
    }catch(err){
        return res.status(400).send({error:err.message});
    }
});



//create slots
slotRouter.post('/create', async(req, res) => {
    const {startTime, endTime, capacity, tags} = req.body;

    const mongoId = req.headers['x-user-id'];
try{
        if(startTime>endTime)return res.status(400).send('startTime must be before endTime');
        if(!mongoId){
            return res.status(401).send('User ID header is required');
        }
        const user = await User.findById(mongoId);
        if(!user){
            return res.status(401).send('Invalid User ID');
        }
        console.log('User ', user);
        req.role = user.role;
        if(req.role!=='ADMIN'){
            return res.status(403).send('Only admins can create slots');
        }
        if(!startTime || !endTime || !capacity ){
            return res.status(400).send('startTime, endTime, capacity  are required');
        }
        //should not overlap with the slots created by the same admin
        const slotExisted = await Slot.findOne({createdBy: mongoId,        // same admin
                                                startTime: { $lt: endTime },
                                                endTime: { $gt: startTime }
                                                });

        if(slotExisted){
            return res.status(409).send("overlapping of time slots");
        }
        req.createdBy = mongoId;
        const slot = new Slot({ ...req.body });
        const result = await slot.save();
        console.log(result);
        res.status(201).send('Slot created');
    }catch(err){
        console.log(err)
        return res.status(400).send({error:err.message});
    }
}
);



slotRouter.get('/:id', async(req, res) => {
    const slotId = req.params.id;
    try{
        if(!slotId)return res.status(400).send("slotId is required");
        const slot = await Slot.findById(slotId);
        if(!slot){
            return res.status(404).send('Slot not found');
        }
        res.status(200).send(slot);
    }catch(err){
        return res.status(400).send({error:err.message});
    }
});

slotRouter.patch('/:id',async(req,res)=>{
    const slotId = req.params.id;
    const {startTime, endTime, capacity, tags} = req.body;
    const mongoId = req.headers['x-user-id'];
    try{
        if(!mongoId){
            return res.status(401).send('User ID header is required');
        }
        const user = await User.findById(mongoId);
        if(!user){
            return res.status(401).send('Invalid User ID');
        }
        req.role = user.role;   
        if(req.role!=='ADMIN'){
            return res.status(403).send('Only admins can update slots');
        }

        const slot = await Slot.findById(slotId);
        if(!slot){
            return res.status(404).send('Slot not found');
        }

        //should not overlap with the slots created by the same admin
        if(startTime && endTime){
            const slotExisted = await Slot.findOne({createdBy: mongoId,        // same admin
                                                    _id: { $ne: slotId },      // exclude current slot
                                                    startTime: { $lt: endTime },
                                                    endTime: { $gt: startTime }
                                                    });

            if(slotExisted){
                return res.status(409).send("overlapping of time slots");
            }

        }
        } catch(err){
            return res.status(400).send({error:err.message})
        }

});

//check delete api it should delete all other booking too;
slotRouter.delete('/:id',async(req,res)=>{
    const slotId = req.params.id;
    const mongoId = req.headers['x-user-id'];
    try{
        if(!mongoId){
            return res.status(401).send('User ID header is required');
        }
        const user = await User.findById(mongoId);
        if(!user){
            return res.status(401).send('Invalid User ID');
        }
        req.role = user.role;
        if(req.role!=='ADMIN'){
            return res.status(403).send('Only admins can delete slots');
        }

        const slot = await Slot.findById(slotId);
        if(!slot){
            return res.status(404).send('Slot not found');
        }
        await Slot.deleteOne({_id: slotId});
        res.status(200).send('Slot deleted');
    }catch(err){
        return res.status(400).send({error:err.message});
    }
});



module.exports = slotRouter;