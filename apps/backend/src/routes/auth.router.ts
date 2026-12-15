import { Router } from 'express';
import {
  logUserIn,
  logUserOut,
  refreshSession,
  signUserUp,
  verifyOTP,
} from '../controllers/auth.controller.ts';
import { validateAuthData } from '../middlewares/validation/auth.validator.ts';
import { guardProtectedRoutes } from '../middlewares/auth/auth.guard.ts';
import { AuthRoutesDefinitions } from './routes';

/**
 * Routes for getting, renewing and ending a session. All are public except logout, which needs the
 * session it ends.
 */
const authRouter = Router();
const {
  SIGNUP: { route: SignUpRoute, httpMethod: SignUpMethod },
  VERIFY: { route: VerifyRoute, httpMethod: VerifyMethod },
  LOGIN: { route: LoginRoute, httpMethod: LoginMethod },
  REFRESH: { route: RefreshRoute, httpMethod: RefreshMethod },
  LOGOUT: { route: LogoutRoute, httpMethod: LogoutMethod },
} = AuthRoutesDefinitions;

authRouter.use(validateAuthData);

authRouter[SignUpMethod](SignUpRoute, signUserUp);
authRouter[VerifyMethod](VerifyRoute, verifyOTP);
authRouter[LoginMethod](LoginRoute, logUserIn);
authRouter[RefreshMethod](RefreshRoute, refreshSession);
authRouter[LogoutMethod](LogoutRoute, guardProtectedRoutes, logUserOut);

export default authRouter;
