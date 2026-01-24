const express = require('express');

const User = require('../models/user');
const userRouter = express.Router();

userRouter.use(express.json());




//create user 
//get all users

const createUser = async(req, res) => {
    const {name ,email,role}=req.body;
    if(!name || !email || !role){   
        return res.status(400).send('Name, email and role are required');
    }
    try{
        const exists = await User.findOne({email});
        if(exists){
            return res.status(409).send('User with this email already exists');
        }
        const user = new User({ ...req.body });
        const result = await user.save();
        console.log(result);
        res.status(201).send('User created');
    }catch(err){
        return res.status(400).send({error:err.message});
    }
};


const getAllUsers= async(req, res) => { 
    const { role, email } = req.query;

    if(req.role!=="ADMIN" && req.role!=="CANDIDATE")
        return res.status(400).send("role is not defined");
    const query = {};

    if (role) {
    query.role = role; 
    }
    if (email) {
    query.email = {
        $regex: email,
        $options: "i" 
    };
    }
try{
        const users = await User.find(query);
        res.status(200).send(users);
    }catch(err){
        return res.status(400).send({error:err.message});
    }
};

const loginUser = async(req,res)=>{
    const {email}=req.body;
    if(!email)return res.status(400).send("email is required");
    const user = await User.findOne({email});
    if(!user)return res.status(400).send("No user with this email existed");
    console.log(user);
    return res.status(200).send({"user_id":user._id});
};




module.exports = {
    createUser,
    getAllUsers,
    loginUser
};