import { Router } from 'express';
import authRouter from './auth.router.ts';

const baseRouter = Router();

baseRouter.use('/auth', authRouter);

export default baseRouter;
