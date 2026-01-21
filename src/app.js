const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const user = require('./routes/userRoutes');
const slot = require('./routes/slotRoutes');
const bookings = require('./routes/bookingRoutes');





const app = express();

app.use(express.json());

app.use('/users', user);
app.use('/slots',slot );
app.use('/bookings', bookings);

mongoose.connect(process.env.MONGODB_URL)
.then(() => {
  console.log('Connected to MongoDB');
}).catch((err) => {
  console.error('Failed to connect to MongoDB', err);
});


const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});



module.exports = app;