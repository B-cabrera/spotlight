import express from 'express';
import { LOGGER } from '../../logger.ts';
import baseRouter from './base.router.ts';

const app = express();
const PORT = 8080;

app.use(express.json());
app.use('/api', baseRouter);

app.listen(PORT, () => {
  LOGGER.info(`Server is running on port ${PORT}`);
});
