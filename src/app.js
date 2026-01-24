const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const user = require('./routers/userRouters');
const slot = require('./routers/slotRouters');
const bookings = require('./routers/bookingRouters');
const connectDB = require('./config/db');

connectDB();


const app = express();

app.use(express.json());

app.use('/users', user);
app.use('/slots',slot );
app.use('/bookings', bookings);




const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});



module.exports = app;