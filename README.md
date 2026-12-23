# web-socket-delltha-tani

WebSocket server real-time berbasis Node.js (`ws`, `express`, `axios`) mengikuti referensi 3-Tier Architecture Pattern untuk **Toko Delltha Tani**.

## Menjalankan di Laragon
1. Pindahkan folder `web-socket-delltha-tani` ke `E:\My\laragon\www\web-socket-delltha-tani`.
2. Jalankan sekali (jika `node_modules` belum ada):
   ```powershell
   npm install
   ```
3. Jalankan server:
   ```powershell
   node server.js
   ```
   - WebSocket URL: `ws://localhost:3000`
   - HTTP Notify Endpoint (untuk PHP): `POST http://localhost:3000/notify`
