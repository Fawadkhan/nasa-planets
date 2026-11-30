import { Request, Response } from 'express';
import { users } from '../../models/users.model';

export const getUser = (_req: Request, res: Response) => {
  return res.status(200).json(Array.from(users.values()));
}

export const getUserById = (req: Request, res: Response) => {
  const userId = req.params.id;
  return res.send(`User ${userId}`);
}

export const addNewUser = (req: Request, res: Response) => {
  res.send('Create a new user');
}

export const deleteUser = (req: Request, res: Response) =>{
  res.send('delete user')
}

export const updateUser = (req: Request, res: Response) => {
  const userId = req.params.id;
  res.send(`Update user ${userId}`);
}
