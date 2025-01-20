import { signUserUp } from 'controllers/authController.ts';
import { Router } from 'express';
import { validateAuthData } from 'middlewares/validation/auth/authValidator.ts';

export enum AuthRoutes {
  SIGNUP = '/signup',
}

const authRouter = Router();

authRouter.use(validateAuthData);

authRouter.post(AuthRoutes.SIGNUP, signUserUp);

export default authRouter;
