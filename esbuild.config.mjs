import * as esbuild from "esbuild";

// GANTI API KEY DI SINI
const MY_API_KEY = "AIzaSyBTxval0KKv3ErIi6rXz5FZihJHHJLFGsE"; //dari akun free haybeef.id

const ctx = await esbuild.context({
  entryPoints: ["index.tsx"], // File utama
  bundle: true, // Gabungkan semua file jadi satu
  outfile: "bundle.js", // Hasilnya disimpan sebagai bundle.js
  loader: { ".tsx": "tsx", ".ts": "ts" }, // Cara baca TypeScript
  define: {
    "process.env.API_KEY": JSON.stringify(MY_API_KEY), // Masukkan API Key ke dalam kode
    "process.env.NODE_ENV": '"development"',
  },
  sourcemap: true,
});

// Aktifkan mode Watch (Update otomatis saat save)
await ctx.watch();

// Jalankan Server Lokal
let { host, port } = await ctx.serve({
  servedir: ".", // Jalankan dari folder saat ini
});

console.log(`🚀 Aplikasi berjalan di: http://localhost:${port}`);
console.log(`⚡ Menggunakan Esbuild (Mode Cepat)`);
