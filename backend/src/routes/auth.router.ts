import { Router } from 'express';
import { logUserIn, signUserUp, verifyOTP } from '../controllers/auth.controller.ts';
import { validateAuthData } from '../middlewares/validation/auth.validator.ts';
import { AuthRoutesDefinitions } from './routes';

const authRouter = Router();
const {
  SIGNUP: { route: SignUpRoute, httpMethod: SignUpMethod },
  VERIFY: { route: VerifyRoute, httpMethod: VerifyMethod },
  LOGIN: { route: LoginRoute, httpMethod: LoginMethod },
} = AuthRoutesDefinitions;

authRouter.use(validateAuthData);

authRouter[SignUpMethod](SignUpRoute, signUserUp);
authRouter[VerifyMethod](VerifyRoute, verifyOTP);
authRouter[LoginMethod](LoginRoute, logUserIn);

export default authRouter;
