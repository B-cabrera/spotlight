import { Router } from 'express';
import { validateUserRouteData } from '../middlewares/validation/user.validator.ts';
import {
  completeProfile,
  getUserGenrePreferences,
  getUserProfile,
} from '../controllers/user.controller.ts';
import { UserRoutes } from './routes.ts';
import { guardProtectedRoutes } from '../middlewares/auth/auth.guard.ts';

const userRouter = Router();

userRouter.put(
  UserRoutes.COMPLETE_PROFILE,
  guardProtectedRoutes,
  validateUserRouteData,
  completeProfile,
);

userRouter.get(UserRoutes.GET_PROFILE, guardProtectedRoutes, validateUserRouteData, getUserProfile);
userRouter.get(
  UserRoutes.GET_GENRE_PREFERENCES,
  guardProtectedRoutes,
  validateUserRouteData,
  getUserGenrePreferences,
);

export default userRouter;
