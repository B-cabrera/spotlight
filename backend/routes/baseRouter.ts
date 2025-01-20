import { Router } from 'express';
import authRouter from './authRouter.ts';

const baseRouter = Router();

baseRouter.use('/auth', authRouter);

export default baseRouter;
