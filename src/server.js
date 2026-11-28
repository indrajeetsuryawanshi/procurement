import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import createHttpError from 'http-errors';
import { connectDB } from './config/db.js';
import router from './routes/index.js';
import morganMiddleware from './middleware/loggerMidleware.js';
import logger from './utils/logger.js';

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '5mb' }));
// app.use(morgan('dev'));
app.use(morganMiddleware);

app.use(express.static('public'));
app.use('/api', router);

app.use((req, res, next) => {
  next(createHttpError(404, 'Not Found'));
});


app.use((err, req, res, next) => {
  const status = err.status || 500;
  logger.error(`Error ${status}: ${err.message} - ${req.method} ${req.originalUrl}`);
  res.status(status).json({ message: err.message || 'Server error' });
});

const port = (process.env.PORT) || 4000;
connectDB().then(() => {
  app.listen(port, () => console.log(`Server listening on ${port}`));
});


