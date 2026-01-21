const express = require('express');
// const mongoose = require('mongoose');
const userRouter = express.Router();
const port = 3000;

userRouter.use(express.json());




//create user 
//get all users
//get user by id


module.exports = userRouter;