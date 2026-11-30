

import express from 'express';
import { getUser, getUserById, addNewUser, updateUser, deleteUser } from './crud.controller';
const router = express.Router();


router.get('/users', getUser);

router.get('/users/:id', getUserById);

router.post('/users', addNewUser);



router.delete('/users/:id', (req, res) => {
  const userId = req.params.id;
  res.send(`Delete user ${userId}`);
});

export default router;