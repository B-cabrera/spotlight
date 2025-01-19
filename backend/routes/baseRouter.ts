import { Router } from 'express';

const baseRouter = Router();

baseRouter.get('/', (_, res) => {
  console.log('this is a new message');

  res.send('This is a new response!!');
});

export default baseRouter;
