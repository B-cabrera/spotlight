import { Router } from 'express';
import { signUserUp } from '../controllers/auth.controller.ts';
import { validateAuthData } from '../middlewares/validation/auth/auth.validator.ts';
import { AuthRoutes } from './routes.ts';

const authRouter = Router();

authRouter.use(validateAuthData);

authRouter.post(AuthRoutes.SIGNUP, signUserUp);

export default authRouter;
