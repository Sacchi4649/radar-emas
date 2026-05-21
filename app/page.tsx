"use client";

import {
  ArrowRightOutlined,
  BarChartOutlined,
  CalculatorOutlined,
  CloudSyncOutlined,
  LineChartOutlined,
  MenuOutlined,
  ReadOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { Button, Drawer } from "antd";
import Link from "next/link";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BrandLogo } from "@/components/BrandLogo";

const features = [
  {
    title: "Grafik Harga",
    description: "Pantau harga jual, buyback, spread, dan riwayat per gram dari provider pilihan.",
    icon: <LineChartOutlined />,
  },
  {
    title: "Berita Emas",
    description: "Ikuti kabar pasar logam mulia yang relevan untuk keputusan harian.",
    icon: <ReadOutlined />,
  },
  {
    title: "Kalkulator",
    description: "Simulasikan nilai beli atau jual emas berdasarkan harga provider saat ini.",
    icon: <CalculatorOutlined />,
  },
];

const highlights = [
  {
    label: "Provider",
    value: "18+",
  },
  {
    label: "Harga",
    value: "Real-time",
  },
  {
    label: "Mode",
    value: "Web",
  },
];

const landingNavItems = [
  { href: "#beranda", label: "Beranda", active: true },
  { href: "/app?tab=berita", label: "Berita" },
  { href: "/app?tab=kalkulator", label: "Kalkulator" },
  { href: "/app?tab=grafik", label: "Grafik/Harga" },
];

const landingChartData = [
  { date: "15 Mei", sell: 2648000, buyback: 2516000 },
  { date: "16 Mei", sell: 2654000, buyback: 2522000 },
  { date: "17 Mei", sell: 2649000, buyback: 2517000 },
  { date: "18 Mei", sell: 2657000, buyback: 2528000 },
  { date: "19 Mei", sell: 2669000, buyback: 2539000 },
  { date: "20 Mei", sell: 2661000, buyback: 2531000 },
  { date: "21 Mei", sell: 2679000, buyback: 2549000 },
];

function formatPreviewCurrency(value: number) {
  return `Rp ${(value / 1000000).toLocaleString("id-ID", {
    maximumFractionDigits: 2,
  })} jt`;
}

function formatPreviewAxisValue(value: number) {
  return `${(value / 1000000).toLocaleString("id-ID", {
    maximumFractionDigits: 2,
  })} jt`;
}

export default function LandingPage() {
  const [landingMenuOpen, setLandingMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-white/70 bg-paper/85 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <div className="hidden items-center gap-1 text-sm font-bold md:flex">
            {landingNavItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={
                  item.active
                    ? "whitespace-nowrap rounded-full bg-ink px-4 py-2.5 text-white transition-all duration-200 ease-out"
                    : "whitespace-nowrap rounded-full px-4 py-2.5 text-ink-soft transition-all duration-200 ease-out hover:bg-white hover:text-ink"
                }
              >
                {item.label}
              </Link>
            ))}
          </div>
          <Button
            type="text"
            icon={<MenuOutlined />}
            aria-label="Buka menu navigasi"
            className="!flex !h-11 !w-11 !items-center !justify-center !rounded-full !text-ink md:!hidden"
            onClick={() => setLandingMenuOpen(true)}
          />
        </nav>
      </header>

      <Drawer
        title={<BrandLogo href="" />}
        placement="right"
        width={288}
        open={landingMenuOpen}
        onClose={() => setLandingMenuOpen(false)}
      >
        <div className="space-y-2">
          {landingNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setLandingMenuOpen(false)}
              className={
                item.active
                  ? "block rounded-2xl bg-ink px-4 py-3 font-bold text-white transition-all duration-200 ease-out"
                  : "block rounded-2xl px-4 py-3 font-bold text-ink-soft transition-all duration-200 ease-out hover:bg-paper hover:text-ink"
              }
            >
              {item.label}
            </Link>
          ))}
        </div>
      </Drawer>

      <section id="beranda" className="soft-enter mx-auto grid min-h-[calc(100vh-78px)] max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-4 py-2 text-sm font-bold text-ink shadow-sm">
            <CloudSyncOutlined className="text-honey" />
            Data harga emas Indonesia dalam satu dashboard
          </div>
          <h1 className="text-5xl font-bold leading-tight tracking-normal text-ink sm:text-6xl lg:text-7xl">
            Radar Emas
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-ink-soft sm:text-xl">
            Versi web untuk memantau harga emas, membaca berita pasar, dan menghitung simulasi beli-jual dari provider pilihan.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button type="primary" size="large" icon={<ArrowRightOutlined />} href="/app?tab=grafik" className="h-12 px-7">
              Mulai Pantau Harga
            </Button>
            <Button size="large" icon={<SafetyCertificateOutlined />} className="h-12 px-7">
              <Link href="#fitur">Lihat Fitur</Link>
            </Button>
          </div>

          <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
            {highlights.map((item) => (
              <div key={item.label} className="soft-surface rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xl font-bold text-ink sm:text-2xl">{item.value}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ink-soft">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[620px]">
          <div className="absolute left-8 top-8 h-40 w-40 rounded-full bg-honey/25 blur-3xl" />
          <div className="soft-surface relative rounded-[2rem] border border-white bg-white p-4 shadow-soft sm:p-6">
            <div className="rounded-[1.5rem] border border-slate-200 bg-paper p-4 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <BrandLogo href="" compact />
                <div className="rounded-full bg-white px-4 py-2 text-sm font-bold text-ink-soft shadow-sm">
                  21 Mei 2026
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-honey-soft p-4">
                  <p className="text-sm font-bold text-amber-700">Buyback</p>
                  <p className="mt-2 text-2xl font-bold text-ink">IDR 2,54 jt</p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-sm font-bold text-ink-soft">Sell</p>
                  <p className="mt-2 text-2xl font-bold text-ink">IDR 2,67 jt</p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-honey">Tren 7 Hari</p>
                    <p className="mt-1 text-sm font-bold text-ink-soft">Gold 1 gr</p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-bold text-ink-soft">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5">
                      <span className="size-2 rounded-full bg-ink" />
                      Sell
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-honey-soft px-3 py-1.5">
                      <span className="size-2 rounded-full bg-honey" />
                      Buyback
                    </span>
                  </div>
                </div>

                <div className="mt-5 h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={landingChartData} margin={{ top: 16, right: 12, left: 14, bottom: 14 }}>
                      <defs>
                        <linearGradient id="landingSellGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#14213d" stopOpacity={0.24} />
                          <stop offset="95%" stopColor="#14213d" stopOpacity={0.03} />
                        </linearGradient>
                        <linearGradient id="landingBuybackGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f8b84e" stopOpacity={0.34} />
                          <stop offset="95%" stopColor="#f8b84e" stopOpacity={0.04} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#e7ebf2" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        minTickGap={12}
                        tick={{ fill: "#718096", fontSize: 11, fontWeight: 700 }}
                        tickMargin={12}
                      />
                      <YAxis
                        width={64}
                        tickLine={false}
                        axisLine={false}
                        domain={[2480000, 2700000]}
                        tickFormatter={(value) => formatPreviewAxisValue(Number(value))}
                        tick={{ fill: "#718096", fontSize: 11, fontWeight: 700 }}
                        tickMargin={10}
                      />
                      <Tooltip
                        formatter={(value, name) => [
                          formatPreviewCurrency(Number(value)),
                          name === "sell" ? "Sell" : "Buyback",
                        ]}
                        contentStyle={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 16,
                          boxShadow: "0 16px 35px rgba(20,33,61,0.12)",
                          fontWeight: 700,
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="sell"
                        stroke="#14213d"
                        strokeWidth={3}
                        fill="url(#landingSellGradient)"
                        dot={{ r: 2, strokeWidth: 2, fill: "#ffffff" }}
                        activeDot={{ r: 5 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="buyback"
                        stroke="#f8b84e"
                        strokeWidth={3}
                        fill="url(#landingBuybackGradient)"
                        dot={{ r: 2, strokeWidth: 2, fill: "#ffffff" }}
                        activeDot={{ r: 5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {[1, 5, 25].map((gram) => (
                  <div key={gram} className="flex items-center justify-between rounded-2xl bg-white p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-honey text-sm font-bold text-white">
                        {gram}g
                      </span>
                      <span className="font-bold text-ink-soft">Gold</span>
                    </div>
                    <span className="text-right text-lg font-bold text-ink">{gram === 1 ? "2.679.000" : gram === 5 ? "13.215.000" : "65.600.000"}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="fitur" className="border-t border-white bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wide text-honey">Fitur Utama</p>
            <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">
              Semua kebutuhan awal aplikasi mobile dibawa ke web.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="soft-surface rounded-2xl border border-slate-200 bg-paper p-6">
                <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-white text-2xl text-ink shadow-sm">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-ink">{feature.title}</h3>
                <p className="mt-3 leading-7 text-ink-soft">{feature.description}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[1.5rem] bg-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-sm font-bold text-white/65">Siap cek harga hari ini?</p>
              <p className="mt-1 text-2xl font-bold">Masuk ke dashboard Radar Emas.</p>
            </div>
            <Button type="primary" size="large" icon={<BarChartOutlined />} href="/app?tab=grafik" className="bg-honey text-ink hover:!bg-amber-400">
              Buka Dashboard
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
