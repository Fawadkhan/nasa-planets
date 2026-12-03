import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';

import api from './routes/api';



dotenv.config();

const app = express();

const allowedOrigins = ['*', "http://localhost:3000"];
app.use(cors({
    origin: allowedOrigins,
}));

app.use(morgan('combined'));
app.use(express.json());

app.use('/v1', api);




const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

app.use('/v1', (_req, res) => {
    res.status(404).json({ error: "Endpoint not found" });
});

// SPA fallback so client-side routes load the frontend
app.get('*', (_req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
});


export default app;