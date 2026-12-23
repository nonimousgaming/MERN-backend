import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import activityRoutes from './routes/activities';
import userRoutes from './routes/user';
import activityTypeRoutes from './routes/activitytype';

const app = express();

// middleware
app.use(express.json());
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(req.path, req.method);
  next();
});

// activities routes
app.use('/api/activity', activityRoutes);
app.use('/api/user', userRoutes);
app.use('/api/activity/type', activityTypeRoutes);

const mongoUri = process.env.MONGODB_URI;
const port = process.env.PORT;

if (!mongoUri) {
  throw new Error('MONGODB_URI environment variable is not defined');
}

if (!port) {
  throw new Error('PORT environment variable is not defined');
}

// connect to db
mongoose
  .connect(mongoUri)
  .then(() => {
    app.listen(port, () => {
      console.log('connected to db & listening on port', port);
    });
  })
  .catch((err: unknown) => {
    console.log(err);
  });