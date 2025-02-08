import { Router } from 'express';
import authRouter from './auth.router.ts';
import userRouter from './user.router.ts';

const baseRouter = Router();

baseRouter.use('/auth', authRouter);
baseRouter.use('/user', userRouter);

export default baseRouter;
