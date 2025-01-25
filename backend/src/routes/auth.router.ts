import { Router } from 'express';
import { signUserUp, verifyOTP } from '../controllers/auth.controller.ts';
import { validateAuthData } from '../middlewares/validation/auth/auth.validator.ts';
import { AuthRoutes } from './routes.ts';

const authRouter = Router();

authRouter.use(validateAuthData);

authRouter.post(AuthRoutes.SIGNUP, signUserUp);
authRouter.post(AuthRoutes.VERIFY, verifyOTP);

export default authRouter;
