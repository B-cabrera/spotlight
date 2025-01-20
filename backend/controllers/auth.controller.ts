import { Request, Response } from 'express';

export const signUserUp = async (req: Request, res: Response) => {
  res.send('[TEST] User signed up!');
};
