import { Router } from 'express';
import { validateUserRouteData } from '../middlewares/validation/user.validator.ts';
import {
  completeProfile,
  editUserProfile,
  getSignedPfpUploadUrl,
  getUserGenrePreferences,
  getUserProfile,
} from '../controllers/user.controller.ts';
import { guardProtectedRoutes, validateUserFromParamId } from '../middlewares/auth/auth.guard.ts';
import { UserRoutesDefinitions } from './routes';

const userRouter = Router();
const {
  COMPLETE_PROFILE: { route: CompleteProfileRoute, httpMethod: CompleteProfileMethod },
  GET_PROFILE: { route: GetProfileRoute, httpMethod: GetProfileMethod },
  GET_GENRE_PREFERENCES: { route: GetGenrePreferencesRoute, httpMethod: GetGenrePreferencesMethod },
  EDIT_PROFILE: { route: EditProfileRoute, httpMethod: EditProfileMethod },
  GET_PFP_SIGNED_URL: { route: GetPfpSignedUrlRoute, httpMethod: GetPfpSignedUrlMethod },
} = UserRoutesDefinitions;

userRouter[CompleteProfileMethod](
  CompleteProfileRoute,
  guardProtectedRoutes,
  validateUserRouteData,
  validateUserFromParamId,
  completeProfile,
);

userRouter[GetProfileMethod](
  GetProfileRoute,
  guardProtectedRoutes,
  validateUserRouteData,
  validateUserFromParamId,
  getUserProfile,
);

userRouter[GetGenrePreferencesMethod](
  GetGenrePreferencesRoute,
  guardProtectedRoutes,
  validateUserRouteData,
  validateUserFromParamId,
  getUserGenrePreferences,
);

userRouter[EditProfileMethod](
  EditProfileRoute,
  guardProtectedRoutes,
  validateUserRouteData,
  validateUserFromParamId,
  editUserProfile,
);

userRouter[GetPfpSignedUrlMethod](
  GetPfpSignedUrlRoute,
  guardProtectedRoutes,
  validateUserRouteData,
  validateUserFromParamId,
  getSignedPfpUploadUrl,
);

export default userRouter;
