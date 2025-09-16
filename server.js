import express from 'express';
import cors from 'cors';
import multer from 'multer';
import axios from 'axios';
import dotenv from 'dotenv';
import FormData from 'form-data';
import path from 'path';

dotenv.config();

const app = express();
const upload = multer();
const port = 3000;

app.use(cors());
app.use(express.json());

// API endpoint to upload a file to IPFS via the backend
app.post('/api/pinata-upload', upload.single('file'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }
        
        const formData = new FormData();
        formData.append('file', file.buffer, {
            filename: file.originalname,
            contentType: file.mimetype,
        });

        const alchemyUrl = `https://ipfs.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}/upload`;
        
        const alchemyRes = await axios.post(alchemyUrl, formData, {
            headers: {
                ...formData.getHeaders(),
            },
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
        });

        res.json(alchemyRes.data);
    } catch (error) {
        console.error('IPFS upload error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to upload to IPFS.' });
    }
});

// API endpoint to upload metadata JSON to IPFS via the backend
app.post('/api/pinata-json', async (req, res) => {
    try {
        const metadata = req.body;
        
        const alchemyUrl = `https://ipfs.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}/upload`;

        const alchemyRes = await axios.post(alchemyUrl, JSON.stringify(metadata), {
            headers: {
                'Content-Type': 'application/json',
            },
        });

        res.json(alchemyRes.data);
    } catch (error) {
        console.error('IPFS JSON upload error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to upload metadata to IPFS.' });
    }
});

// Serve index.html for the root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// Catch-all for other GET requests
app.get('*', (req, res) => {
    res.status(404).send('Not found. If you are looking for the app, go to /');
});

app.listen(port, () => {
    console.log(`Backend server listening at http://localhost:${port}`);
});