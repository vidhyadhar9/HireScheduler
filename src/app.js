const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const user = require('./routers/userRouters');
const slot = require('./routers/slotRouters');
const bookings = require('./routers/bookingRouters');
const connectDB = require('./config/db');
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");

connectDB();

const app = express();
const swaggerDocument = YAML.load("./src/swagger.yaml");
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))

app.use(express.json());

app.use('/users', user);
app.use('/slots',slot );
app.use('/bookings', bookings);




const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

 app.use((err, req, res, next) => {
 console.error(err.stack);
 res.status(500).json({ error: err.message });
 });

module.exports = app;