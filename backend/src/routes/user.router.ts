import { Router } from 'express';
import { validateUserRouteData } from '../middlewares/validation/user.validator.ts';
import { completeProfile } from '../controllers/user.controller.ts';
import { UserRoutes } from './routes.ts';
import { guardProtectedRoutes } from '../middlewares/auth/auth.guard.ts';

const userRouter = Router();

userRouter.put(
  UserRoutes.COMPLETE_PROFILE,
  guardProtectedRoutes,
  validateUserRouteData,
  completeProfile,
);

export default userRouter;
