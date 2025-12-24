var dotenv = require('dotenv');
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
const db = require('./config/db');

var qARouter = require('./routes/q&a');
var userRoute = require('./routes/userRoutes');

dotenv.config();
var app = express();

// CORS
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'OPTIONS', 'DELETE'],
  credentials: true
}));

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Маршруты
app.use('/api', userRoute);
app.use('/api', qARouter);

// 404 и ошибки
app.use(function (err, req, res, next) {
  console.error(err);

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});



// Тест подключения к БД
db.one('SELECT $1 AS value', 123)
  .then(data => console.log('DB CONNECTED:', data.value))
  .catch(error => console.error('DB ERROR:', error));

module.exports = app;
