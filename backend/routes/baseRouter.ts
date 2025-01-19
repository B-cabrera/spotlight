import { Router } from 'express';

const baseRouter = Router();

baseRouter.get('/', (_, res) => {
  res.send('This is a new response!!');
});

export default baseRouter;
