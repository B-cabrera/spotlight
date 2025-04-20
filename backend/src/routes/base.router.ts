import { Router } from 'express';
import authRouter from './auth.router.ts';
import userRouter from './user.router.ts';
import { BaseRoutesDefinitions } from './routes';
import { getGenres } from '../controllers/base.controller';
import { guardProtectedRoutes } from '../middlewares/auth/auth.guard';

const baseRouter = Router();
const {
  GENRES: { route: GenresRoute, httpMethod: GenresMethod },
} = BaseRoutesDefinitions;

baseRouter.use('/auth', authRouter);
baseRouter.use('/user', userRouter);

baseRouter[GenresMethod](GenresRoute, guardProtectedRoutes, getGenres);

export default baseRouter;
