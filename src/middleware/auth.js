const express = require("express");
const app = express();
const User = require("../models/user");

const authMiddleWare = async(req,res,next)=>{

    try{
        const userId = req.headers['x-user-id'];
        req.userId = userId;
     if(!userId){
            return res.status(401).send('User ID header is required');
        }
        const user = await User.findById(userId);
        if(!user){
            return res.status(401).send('Invalid User ID');
        }
        console.log('User ', user);
        req.role = user.role;
        next();
    }catch(err){
        return res.status(400).send({error:err.message});
    }

}


module.exports = {authMiddleWare};