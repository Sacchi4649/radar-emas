# Radar Emas Web

Versi web Radar Emas berbasis Next.js, Ant Design, Tailwind CSS, axios, dan Recharts.

## Fitur

- Landing page fokus pada penjelasan aplikasi dan CTA.
- Dashboard `/app` dengan tab Grafik, Berita, dan Kalkulator.
- Client fetching menggunakan axios.
- Provider, harga terkini, histori harga, dan berita diambil dari Logam Mulia API.
- Responsive untuk mobile, tablet, dan desktop.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Route

- `/` - landing page
- `/app` - aplikasi utama

## API

Browser mengambil data dari path same-origin `/lm-api/...`, lalu Next.js me-rewrite request ke:

```text
https://logam-mulia-api.iamutaki.workers.dev
```

Pendekatan ini menjaga fetching tetap client-side sekaligus menghindari kendala CORS browser.
