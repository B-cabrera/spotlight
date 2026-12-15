import express from 'express';
import baseRouter from './base.router.ts';
import { LoggerFactory } from '../../logger.ts';
import cookieParser from 'cookie-parser';

const app = express();
const PORT = 8080;
const LOGGER = LoggerFactory.get('index.ts');

app.use(cookieParser());
app.use(express.json());
app.use('/api', baseRouter);

app.listen(PORT, () => {
  LOGGER.info(`Server is running on port ${PORT}`);
});
