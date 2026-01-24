const express= require("express");
const userRoute = express.Router();
const user = require('../controllers/userController');
const {authMiddleWare }= require("../middleware/auth");

userRoute.post('/create', user.createUser);
userRoute.post('/login', user.loginUser);
userRoute.get('/all',authMiddleWare, user.getAllUsers);

module.exports = userRoute;