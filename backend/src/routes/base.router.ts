import { Router } from 'express';
import authRouter from './auth.router.ts';
import userRouter from './user.router.ts';
import { BaseRoutes } from './routes';
import { getGenres } from '../controllers/base.controller';
import { guardProtectedRoutes } from '../middlewares/auth/auth.guard';

const baseRouter = Router();

baseRouter.use('/auth', authRouter);
baseRouter.use('/user', userRouter);

baseRouter.get(BaseRoutes.GENRES, guardProtectedRoutes, getGenres);

export default baseRouter;
