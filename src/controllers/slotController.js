const express = require('express');
const Slot = require('../models/slot');
const User = require('../models/user');
const Booking = require('../models/booking');
const slotRouter = express.Router();

slotRouter.use(express.json());


//get slots
const getAllSlots = async(req, res) => {
    const {from,to,availableSlots} = req.query;
    const page = req.query.page ? parseInt(req.query.page) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    const offset = (page - 1) * limit;
    const query = {};
    if (from && to) {
        query.startTime = { $gte: new Date(from) };
        query.endTime = { $lte: new Date(to) };
    }
    if(req.role !== 'ADMIN' && req.role !== 'CANDIDATE'){
        return res.status(403).send('Only admins and candidates can view slots');
    }
    //if availble slots true we have to find slots which are not fully booked
    
    try{
        const slots = await Slot.find(query).skip(offset).limit(limit);
        let filteredSlots = [];
        if(availableSlots === 'true'){
            for(const slot of slots){
                const bookedCount = await Booking.countDocuments({slotId: slot._id, status: 'BOOKED'});
                if(bookedCount < slot.capacity && (!slot.isDeleted)){
                    filteredSlots.push(slot);
                }
            }
            return res.status(200).send(filteredSlots);
        }

       return res.status(200).send(slots);
    }catch(err){
        return res.status(400).send({error:err.message});
    }
};



//create slots
const createSlot = async(req,res) => {
    const {startTime, endTime, capacity, tags} = req.body;

try{
        if(startTime>endTime)return res.status(400).send('startTime must be before endTime');
       
        if(req.role!=='ADMIN'){
            return res.status(401).send('Only admins can create slots');
        }
        if(!startTime || !endTime || !capacity ){
            return res.status(400).send('startTime, endTime, capacity  are required');
        }
        //should not overlap with the slots created by the same admin
        const slotExisted = await Slot.findOne({createdBy: req.userId,        // same admin
                                                startTime: { $lt: endTime },
                                                endTime: { $gt: startTime }
                                                });

        if(slotExisted){
            return res.status(409).send("overlapping of time slots");
        }
        req.createdBy = req.userId;
        const slot = new Slot({ ...req.body });
        const result = await slot.save();
        console.log(result);
        res.status(201).send('Slot created');
    }catch(err){
        console.log(err)
        return res.status(400).send({error:err.message});
    }
};



const getSlotByID = async(req, res) => {
    const slotId = req.params.id;
    try{
        if(req.role !== 'ADMIN'&& req.role !== 'CANDIDATE'){
                 return res.status(403).send('Only admins and candidates can view slots');
        }
        if(!slotId)return res.status(400).send("slotId is required");
        const slot = await Slot.findById(slotId);
        if(!slot){
            return res.status(404).send('Slot not found');
        }
        res.status(200).send(slot);
    }catch(err){
        return res.status(400).send({error:err.message});
    }
};

const updateSlotByID = async(req,res)=>{
    const slotId = req.params.id;
    const {startTime, endTime, capacity, tags} = req.body;
    
    
    try{
        
        if(req.role!=='ADMIN'){
            return res.status(401).send('Only admins can update slots');
        }

        const slot = await Slot.findById(slotId);
        if(!slot){
            return res.status(404).send('Slot not found');
        }

        //should not overlap with the slots created by the same admin
        if(startTime && endTime){
            if(startTime>endTime)return res.status(409).send("startTime has to be less than endTime");
            const slotExisted = await Slot.findOne({createdBy: req.userId,        // same admin
                                                    _id: { $ne: slotId },      // exclude current slot
                                                    startTime: { $lt: endTime },
                                                    endTime: { $gt: startTime }
                                                    });

            if(slotExisted){
                return res.status(409).send("overlapping of time slots");
            }

        }
        if(capacity===0)return res.status(400).send({message :"capacity cannot be zero"});
        const bookingsCount = await Booking.countDocuments({slotId:slotId,status:"BOOKED"});
        if(capacity===undefined)capacity=slot.capacity;
        if(capacity<bookingsCount)return res.status(409).send({message :"Bookings count is greater than updating capacity",payload :{"bookingscount":bookingsCount}});

        const updatedSlot =await Slot.updateOne({
            _id: slotId
        },{
            $set: {
                startTime: startTime || slot.startTime,
                endTime: endTime || slot.endTime,
                capacity: capacity || slot.capacity,
                tags: tags || slot.tags
            }
        })
        return res.status(200).send({message :"slotUpdated successfully ",payload :updatedSlot})
        } catch(err){
            return res.status(400).send({error:err.message})
        }

};

//check delete api it should delete all other booking too;
const deleteSlotByID = async(req,res)=>{
    const slotId = req.params.id;
    try{
       
        if(req.role!=='ADMIN'){
            return res.status(401).send('Only admins can delete slots');
        }
        console.log(slotId)
        const slot = await Slot.findOne({_id:slotId,isDeleted:false});

        if(!slot){
            return res.status(404).send('Slot not found or slot is Deleted');
        }

        if(req.userId.toString() !== slot.createdBy.toString()){
            return res.status(403).send('You can only delete your own slots');
        }
        await Slot.updateOne({_id:slotId},{isDeleted:true});
        await Booking.updateMany({slotId:slotId,status:'BOOKED'},{status:'CANCELLED'});
        res.status(200).send('Slot deleted');
    }catch(err){
        return res.status(400).send({error:err.message});
    }
};



module.exports = {
    deleteSlotByID,
    updateSlotByID,
    getSlotByID,
    createSlot,
    getAllSlots

};