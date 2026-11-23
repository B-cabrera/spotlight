import { Router } from 'express';
import {
  logUserIn,
  refreshSession,
  signUserUp,
  verifyOTP,
} from '../controllers/auth.controller.ts';
import { validateAuthData } from '../middlewares/validation/auth.validator.ts';
import { AuthRoutesDefinitions } from './routes';

/** Public routes: they are how a caller gets (or renews) a session in the first place. */
const authRouter = Router();
const {
  SIGNUP: { route: SignUpRoute, httpMethod: SignUpMethod },
  VERIFY: { route: VerifyRoute, httpMethod: VerifyMethod },
  LOGIN: { route: LoginRoute, httpMethod: LoginMethod },
  REFRESH: { route: RefreshRoute, httpMethod: RefreshMethod },
} = AuthRoutesDefinitions;

authRouter.use(validateAuthData);

authRouter[SignUpMethod](SignUpRoute, signUserUp);
authRouter[VerifyMethod](VerifyRoute, verifyOTP);
authRouter[LoginMethod](LoginRoute, logUserIn);
authRouter[RefreshMethod](RefreshRoute, refreshSession);

export default authRouter;
