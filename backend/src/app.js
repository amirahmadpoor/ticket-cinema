// src/app.js
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const genreRoutes = require('./routes/genre.routes');
const movieRoutes = require('./routes/movie.routes');
const actorRoutes = require('./routes/actor.routes');
const writerRoutes = require('./routes/writer.routes');
const directorRoutes=require('./routes/director.routes')
const cinemaRoutes = require('./routes/cinema.routes');
const showtimeRoutes = require('./routes/showtime.routes');
const reservationRoutes = require('./routes/reservation.routes');
const reviewRoutes = require('./routes/review.routes');
const seatRoutes = require('./routes/seat.routes');
const reservationSeatRoutes = require('./routes/reservationSeat.routes');
const newsletterRoutes = require('./routes/newsletter.routes');
const paymentRoutes = require('./routes/payment.routes');
const errorHandler = require('./middlewares/errorHandler');
const notFound = require('./middlewares/notFound');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/genres', genreRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/actors', actorRoutes);
app.use('/api/writers', writerRoutes);
app.use('/api/director', directorRoutes);
app.use('/api/cinemas', cinemaRoutes);
app.use('/api/showtimes', showtimeRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/reservation-seats', reservationSeatRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/payments', paymentRoutes);


// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
