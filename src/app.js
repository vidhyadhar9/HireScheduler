const express = require('express');
const mongoose = require('mongoose');

const user = require('./routes/userRoutes');
 const slot = require('./routes/slotRoutes');
const bookings = require('./routes/bookingRoutes');





const app = express();
const port = 3000;

app.use(express.json());

app.use('/users', user);
app.use('/slots',slot );
app.use('/bookings', bookings);

mongoose.connect('mongodb://localhost:27017/hireScheduler')
.then(() => {
  console.log('Connected to MongoDB');
}).catch((err) => {
  console.error('Failed to connect to MongoDB', err);
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});



module.exports = app;