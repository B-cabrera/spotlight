import { Router } from 'express';
import authRouter from './auth.router.ts';
import meRouter from './me.router.ts';
import { BaseRoutesDefinitions } from './routes';
import { getGenres } from '../controllers/base.controller';
import { guardProtectedRoutes } from '../middlewares/auth/auth.guard';

const baseRouter = Router();
const {
  GENRES: { route: GenresRoute, httpMethod: GenresMethod },
} = BaseRoutesDefinitions;

baseRouter.use('/auth', authRouter);
baseRouter.use('/me', meRouter);

baseRouter[GenresMethod](GenresRoute, guardProtectedRoutes, getGenres);

export default baseRouter;
