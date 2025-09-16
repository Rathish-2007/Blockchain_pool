const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const dotenv = require('dotenv');
const FormData = require('form-data'); // <-- This is the fix
const path = require('path');

dotenv.config();

const app = express();
const upload = multer();
const port = 3000;


app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint to upload a file to Pinata via the backend
app.post('/api/pinata-upload', upload.single('file'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }
        
        const formData = new FormData(); // Now this object is correctly defined
        formData.append('file', file.buffer, {
            filename: file.originalname,
            contentType: file.mimetype,
        });

        const pinataRes = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${process.env.PINATA_JWT}`,
            },
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
        });

        res.json(pinataRes.data);
    } catch (error) {
        console.error('Pinata upload error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to upload to Pinata.' });
    }
});

// API endpoint to upload metadata JSON to Pinata via the backend
app.post('/api/pinata-json', async (req, res) => {
    try {
        const metadata = req.body;
        
        const pinataRes = await axios.post("https://api.pinata.cloud/pinning/pinJSONToIPFS", metadata, {
            headers: {
                'Authorization': `Bearer ${process.env.PINATA_JWT}`,
            },
        });

        res.json(pinataRes.data);
    } catch (error) {
        console.error('Pinata JSON upload error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to upload metadata to Pinata.' });
    }
});

// Serve index.html for the root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Catch-all for other GET requests - handle 404s
app.use((req, res) => {
    res.status(404).send('Not found. If you are looking for the app, go to /');
});

app.listen(port, () => {
    console.log(`Backend server listening at http://localhost:${port}`);
});