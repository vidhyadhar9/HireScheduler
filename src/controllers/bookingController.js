const express = require('express');
const User = require('../models/user');
const Slot = require('../models/slot');
const Booking = require('../models/booking');
const bookingRouter = express.Router();

bookingRouter.use(express.json());


const createBooking = async(req,res)=>{
    const {slotId} = req.body;
    if(!slotId){
        return res.status(400).send('slotId is required');
    }
    try{
        if(req.role !== 'CANDIDATE'){
            return res.status(403).send('Only candidates can book slots');
        }
        const slot = await Slot.findById(slotId);
        console.log(slot)
        if((!slot) || slot.isDeleted===true){
            return res.status(404).send('Slot not found or deleted');
        }
        const isAlreadyBooked = await Booking.findOne({slotId: slotId, candidateId: req.userId, status: 'BOOKED'});
        if(isAlreadyBooked){
            return res.status(409).send('You have already booked this slot');
        }
        //check whether the slots is fully booked
        const bookedCount = await Booking.countDocuments({slotId: slotId, status: 'BOOKED'});
        if(bookedCount >= slot.capacity){
            return res.status(409).send('Slot is fully booked');
        }
        const booking = new Booking({
            slotId: slotId,
            candidateId: req.userId
        });
        const result = await booking.save();
        console.log(result);
        return  res.status(201).send("your slot is booked,thanks for booking");
    }catch(err){
        return res.status(400).send({error:err.message})
    }
};

const getMyBookings = async(req,res)=>{
    const mongoId = req.headers['x-user-id'];
    const {status,startTime,endTime} = req.query;
    const query={};
    if(status){
        query.status = status;
    }
    // if(startTime && endTime){
    //     query['startTime'] = { $gte: new Date(startTime) };
    //     query['endTime'] = { $lte: new Date(endTime) };
    // }
    try{
        
        if(req.role !== 'CANDIDATE'){
            return res.status(403).send('Only candidates can view their bookings');
        }
        const bookings = await Booking.find({candidateId: req.userId}).populate('slotId');
        return res.status(200).send(bookings);
    }catch(err){
        return res.status(400).send({error:err.message})
    }
};


const cancelBooking =async(req,res)=>{
    const bookingId = req.params.id;
    try{
       
        if(req.role !== 'CANDIDATE'){
            return res.status(403).send('Only candidates can cancel their bookings');
        }
        const booking = await Booking.findById(bookingId);
        if(!booking){
            return res.status(404).send('Booking not found');
        }
        if(booking.candidateId.toString() !== req.userId){
            return res.status(403).send('You can only cancel your own bookings');
        }
        await booking.updateOne({status: 'CANCELLED'});
        return res.status(200).send('Booking cancelled successfully');
    }catch(err){
        return res.status(400).send({error:err.message})
    }
};






module.exports = {
    createBooking,
    cancelBooking,
    getMyBookings
};