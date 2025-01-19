import express from 'express';
import baseRouter from './baseRouter.ts';

const app = express();
const PORT = 8080;

app.use(express.json());
app.use('/api', baseRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
