const express= require("express");
const userRoute = express.Router();
const user = require('../controllers/userController');

userRoute.post('/create', user.createUser);
userRoute.post('/login', user.loginUser);
userRoute.get('/all',user.getAllUsers);

module.exports = userRoute;