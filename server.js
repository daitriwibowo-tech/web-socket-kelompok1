const WebSocket = require('ws');
const express = require('express');
const http = require('http');
const crypto = require('crypto');
const axios = require('axios');

const app = express();
const server = http.createServer(app);

// WebSocket Server murni
const wss = new WebSocket.Server({
    server,
    path: '/'
});

// Simpan semua client yang terkoneksi
const clients = new Set();

function broadcast(event, data = {}) {
    const message = JSON.stringify({ event, data });
    let sentCount = 0;

    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
            sentCount++;
        }
    });

    console.log(`Broadcasted "${event}" to ${sentCount} clients`);
    return sentCount;
}

wss.on('connection', (ws) => {
    clients.add(ws);
    console.log('Client connected. Total:', clients.size);

    ws.on('close', () => {
        clients.delete(ws);
        console.log('Client disconnected. Total:', clients.size);
    });

    ws.on('error', (err) => {
        console.error('WebSocket error:', err);
    });
});

// Endpoint untuk PHP mengirim notifikasi (persis referensi)
app.use(express.json());
app.post('/notify', (req, res) => {
    const { event = 'gudang_updated', data = {} } = req.body || {};
    const sentCount = broadcast(event, data);
    res.json({ success: true, sentTo: sentCount });
});

// Pemantau perubahan otomatis via REST API (agar edit langsung di HeidiSQL/phpMyAdmin juga realtime)
const API_BASE_URL = 'http://localhost/application-tier-delltha-tani/public';
let lastSnapshotHash = null;

async function watchApiChanges() {
    try {
        const [dashRes, stokRes, lapRes] = await Promise.all([
            axios.get(`${API_BASE_URL}/dashboard`, { timeout: 2000 }),
            axios.get(`${API_BASE_URL}/stok-menipis`, { timeout: 2000 }),
            axios.get(`${API_BASE_URL}/laporan-stok`, { timeout: 2000 }),
        ]);

        const combined = JSON.stringify([dashRes.data, stokRes.data, lapRes.data]);
        const currentHash = crypto.createHash('md5').update(combined).digest('hex');

        if (lastSnapshotHash === null) {
            lastSnapshotHash = currentHash;
            return;
        }

        if (currentHash !== lastSnapshotHash) {
            lastSnapshotHash = currentHash;
            broadcast('gudang_updated', {
                action: 'database_changed',
                timestamp: new Date().toISOString()
            });
        }
    } catch (_) {
        // Abaikan sementara jika Apache/MySQL belum aktif
    }
}

setInterval(watchApiChanges, 2000);

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Pure WebSocket server running on ws://localhost:${PORT}`);
    console.log(`HTTP notify endpoint: http://localhost:${PORT}/notify`);
});
