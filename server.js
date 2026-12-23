const WebSocket = require('ws');
const express = require('express');
const http = require('http');

const app = express();
const server = http.createServer(app);

// WebSocket Server murni pada path '/'
const wss = new WebSocket.Server({
    server,
    path: '/'
});

// Simpan semua client Swing yang terkoneksi
const clients = new Set();

wss.on('connection', (ws, req) => {
    clients.add(ws);
    const clientIp = req.socket.remoteAddress || 'unknown';
    console.log(`[${new Date().toLocaleTimeString()}] Client connected (${clientIp}). Total: ${clients.size}`);

    // Kirim pesan sambutan koneksi berhasil ke client
    ws.send(JSON.stringify({
        event: 'connected',
        data: {
            message: 'Connected to MyGudang Realtime WebSocket Server',
            activeClients: clients.size,
            timestamp: new Date().toISOString()
        }
    }));

    ws.on('close', () => {
        clients.delete(ws);
        console.log(`[${new Date().toLocaleTimeString()}] Client disconnected. Total: ${clients.size}`);
    });

    ws.on('error', (err) => {
        console.error('WebSocket error:', err.message);
    });
});

app.use(express.json());

// Health-check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        service: 'web-socket-kelompok1',
        activeClients: clients.size,
        uptimeSeconds: Math.floor(process.uptime())
    });
});

// Endpoint HTTP untuk Application-Tier (PHP) mengirim notifikasi perubahan data
// Mendukung multi-event: produk_updated, kategori_updated, satuan_updated,
// barang_keluar_updated, pemasok_updated, barang_masuk_updated
app.post('/notify', (req, res) => {
    const { event, data } = req.body || {};
    if (!event) {
        return res.status(400).json({
            success: false,
            message: 'Field "event" wajib diisi'
        });
    }

    const payload = JSON.stringify({
        event,
        data: data || {},
        timestamp: new Date().toISOString()
    });

    let sentCount = 0;
    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(payload);
            sentCount++;
        }
    });

    console.log(`[${new Date().toLocaleTimeString()}] Broadcasted "${event}" to ${sentCount} clients`);
    res.json({
        success: true,
        event,
        sentTo: sentCount
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Pure WebSocket server running on ws://localhost:${PORT}`);
    console.log(`HTTP notify endpoint: http://localhost:${PORT}/notify`);
});
