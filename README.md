# Realtime WebSocket Server - Kelompok 1 (MyGudang)

Server **WebSocket (Node.js + `ws` + `express`)** untuk komunikasi realtime antar aplikasi pada sistem **MyGudang - Toko Delltha Tani**.

## Fitur Realtime yang Didukung
1. `produk_updated` — Sinkronisasi perubahan data produk & stok produk secara langsung antar client.
2. `kategori_updated` — Sinkronisasi perubahan data kategori produk & pembaruan pilihan ComboBox kategori.
3. `satuan_updated` — Sinkronisasi perubahan data satuan produk & pembaruan pilihan ComboBox satuan.
4. `barang_keluar_updated` — Sinkronisasi transaksi barang keluar baru/ubah/hapus, pembaruan stok otomatis, serta pembaruan ringkasan Dashboard.
5. `pemasok_updated` & `barang_masuk_updated` — Dukungan event modul anggota tim lainnya.

## Cara Menjalankan
```bash
npm install
node server.js
```
Server berjalan pada:
- WebSocket URL: `ws://localhost:3000`
- HTTP Notify Endpoint (dipanggil oleh Application-Tier PHP): `POST http://localhost:3000/notify`
- Health Check: `GET http://localhost:3000/health`
