import { Router } from 'express';
import { validateMeRouteData } from '../middlewares/validation/me.validator.ts';
import {
  completeProfile,
  deleteMyAccount,
  editMyProfile,
  getMyGenrePreferences,
  getMyPfpUploadUrl,
  getMyProfile,
} from '../controllers/me.controller.ts';
import { guardProtectedRoutes } from '../middlewares/auth/auth.guard.ts';
import { MeRoutesDefinitions } from './routes';

/** Everything here acts on the verified caller, so every route is protected. */
const meRouter = Router();
const {
  COMPLETE_PROFILE: { route: CompleteProfileRoute, httpMethod: CompleteProfileMethod },
  GET_PROFILE: { route: GetProfileRoute, httpMethod: GetProfileMethod },
  GET_GENRE_PREFERENCES: { route: GetGenrePreferencesRoute, httpMethod: GetGenrePreferencesMethod },
  EDIT_PROFILE: { route: EditProfileRoute, httpMethod: EditProfileMethod },
  GET_PFP_SIGNED_URL: { route: GetPfpSignedUrlRoute, httpMethod: GetPfpSignedUrlMethod },
  DELETE_ACCOUNT: { route: DeleteAccountRoute, httpMethod: DeleteAccountMethod },
} = MeRoutesDefinitions;

meRouter.use(guardProtectedRoutes, validateMeRouteData);

meRouter[CompleteProfileMethod](CompleteProfileRoute, completeProfile);
meRouter[GetProfileMethod](GetProfileRoute, getMyProfile);
meRouter[GetGenrePreferencesMethod](GetGenrePreferencesRoute, getMyGenrePreferences);
meRouter[EditProfileMethod](EditProfileRoute, editMyProfile);
meRouter[GetPfpSignedUrlMethod](GetPfpSignedUrlRoute, getMyPfpUploadUrl);
meRouter[DeleteAccountMethod](DeleteAccountRoute, deleteMyAccount);

export default meRouter;
