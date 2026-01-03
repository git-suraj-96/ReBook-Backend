require('dotenv').config();
const express = require('express');
const app = express();
const logger = require('morgan');
const cors = require('cors');
const errorHandler = require('./middlewares/error.hanlers');
const connectDB = require('./config/model');

// Middlewares
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cors());
app.use(logger('dev'));
connectDB();

// Routes
const userRoutes = require('./routes/user.routes');
app.use('/user', userRoutes);

const homeRoutes = require('./routes/home.routes');
app.use('/home', homeRoutes);

const adminRoutes = require('./routes/admin.routes');
app.use('/admin', adminRoutes);

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>{
    console.log("Server is running on PORT: ", PORT);
});