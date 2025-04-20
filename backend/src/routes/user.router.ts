import { Router } from 'express';
import { validateUserRouteData } from '../middlewares/validation/user.validator.ts';
import {
  completeProfile,
  getUserGenrePreferences,
  getUserProfile,
} from '../controllers/user.controller.ts';
import { guardProtectedRoutes } from '../middlewares/auth/auth.guard.ts';
import { UserRoutesDefinitions } from './routes';

const userRouter = Router();
const {
  COMPLETE_PROFILE: { route: CompleteProfileRoute, httpMethod: CompleteProfileMethod },
  GET_PROFILE: { route: GetProfileRoute, httpMethod: GetProfileMethod },
  GET_GENRE_PREFERENCES: { route: GetGenrePreferencesRoute, httpMethod: GetGenrePreferencesMethod },
} = UserRoutesDefinitions;

userRouter[CompleteProfileMethod](
  CompleteProfileRoute,
  guardProtectedRoutes,
  validateUserRouteData,
  completeProfile,
);

userRouter[GetProfileMethod](
  GetProfileRoute,
  guardProtectedRoutes,
  validateUserRouteData,
  getUserProfile,
);

userRouter[GetGenrePreferencesMethod](
  GetGenrePreferencesRoute,
  guardProtectedRoutes,
  validateUserRouteData,
  getUserGenrePreferences,
);

export default userRouter;
