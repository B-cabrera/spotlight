import { signUserUp } from 'src/controllers/auth.controller.ts';
import { Router } from 'express';
import { validateAuthData } from 'src/middlewares/validation/auth/auth.validator.ts';

export enum AuthRoutes {
  SIGNUP = '/signup',
}

const authRouter = Router();

authRouter.use(validateAuthData);

authRouter.post(AuthRoutes.SIGNUP, signUserUp);

export default authRouter;
