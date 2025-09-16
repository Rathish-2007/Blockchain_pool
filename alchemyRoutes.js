// Alchemy IPFS upload helper
// Usage: POST /api/alchemy-upload (file) and /api/alchemy-json (json)
import express from 'express';
import multer from 'multer';
import axios from 'axios';
import dotenv from 'dotenv';
import FormData from 'form-data';

dotenv.config();
const router = express.Router();
const upload = multer();

// Upload file to Alchemy IPFS
router.post('/alchemy-upload', upload.single('file'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ error: 'No file uploaded.' });
        const formData = new FormData();
        formData.append('file', file.buffer, file.originalname);
        const alchemyRes = await axios.post(
            'https://ipfs-api.alchemy.com/v2/' + process.env.ALCHEMY_API_KEY + '/upload',
            formData,
            { headers: { ...formData.getHeaders() }, maxBodyLength: Infinity, maxContentLength: Infinity }
        );
        res.json(alchemyRes.data);
    } catch (error) {
        console.error('Alchemy upload error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to upload to Alchemy.' });
    }
});

// Upload JSON metadata to Alchemy IPFS
router.post('/alchemy-json', async (req, res) => {
    try {
        const metadata = req.body;
        const alchemyRes = await axios.post(
            'https://ipfs-api.alchemy.com/v2/' + process.env.ALCHEMY_API_KEY + '/upload',
            metadata,
            { headers: { 'Content-Type': 'application/json' } }
        );
        res.json(alchemyRes.data);
    } catch (error) {
        console.error('Alchemy JSON upload error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to upload metadata to Alchemy.' });
    }
});

export default router;
