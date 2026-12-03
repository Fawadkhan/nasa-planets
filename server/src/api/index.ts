import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

import api from '../routes/api';



dotenv.config();

const app = express();

const allowedOrigins = ['*', "http://localhost:3000"];
app.use(cors({
    origin: allowedOrigins,
}));

app.use(morgan('combined'));
app.use(express.json());

app.use('/v1', api);




app.use((_req, res) => {
    res.status(404).json({ error: "Endpoint not found" });
});


export default app;