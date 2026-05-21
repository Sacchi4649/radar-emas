"use client";

import {
  DollarOutlined,
  MenuOutlined,
  ReadOutlined,
  ReloadOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Drawer,
  Empty,
  InputNumber,
  List,
  Select,
  Segmented,
  Skeleton,
  Spin,
  Tag,
} from "antd";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { getHistory, getNews, getPrices, getSources, type NewsItem, type PriceItem, type SourceInfo } from "@/lib/api";
import { formatChartDate, formatCurrency, formatDate, formatNumber } from "@/lib/format";

type SimulationMode = "buy" | "sell";
type DashboardTabKey = "grafik" | "berita" | "kalkulator";

const DEFAULT_SOURCE = "emasku";
const NEWS_REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const VALID_TABS: DashboardTabKey[] = ["grafik", "berita", "kalkulator"];
const dashboardNavItems: { key: DashboardTabKey; label: string }[] = [
  { key: "berita", label: "Berita" },
  { key: "kalkulator", label: "Kalkulator" },
  { key: "grafik", label: "Grafik/Harga" },
];

export default function DashboardPage() {
  const [dashboardMenuOpen, setDashboardMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTabKey>("grafik");
  const [sources, setSources] = useState<SourceInfo[]>([]);
  const [sourceName, setSourceName] = useState(DEFAULT_SOURCE);
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [history, setHistory] = useState<PriceItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [materialType, setMaterialType] = useState("Gold");
  const [selectedWeight, setSelectedWeight] = useState(1);
  const [simulationMode, setSimulationMode] = useState<SimulationMode>("buy");
  const [simulationGram, setSimulationGram] = useState<number | null>(1);
  const [sourcesLoading, setSourcesLoading] = useState(true);
  const [pricesLoading, setPricesLoading] = useState(true);
  const [pricesRefreshing, setPricesRefreshing] = useState(false);
  const [pricesJustRefreshed, setPricesJustRefreshed] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsRefreshing, setNewsRefreshing] = useState(false);
  const [newsJustRefreshed, setNewsJustRefreshed] = useState(false);
  const [lastPricesRefresh, setLastPricesRefresh] = useState<Date | null>(null);
  const [lastNewsRefresh, setLastNewsRefresh] = useState<Date | null>(null);
  const [priceError, setPriceError] = useState("");
  const [newsError, setNewsError] = useState("");
  const newsRefreshInFlight = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");

    if (tab && VALID_TABS.includes(tab as DashboardTabKey)) {
      setActiveTab(tab as DashboardTabKey);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSources() {
      setSourcesLoading(true);
      try {
        const result = await getSources();
        if (!active) {
          return;
        }

        setSources(result);
        if (result.length && !result.some((source) => source.name === DEFAULT_SOURCE)) {
          setSourceName(result[0].name);
        }
      } finally {
        if (active) {
          setSourcesLoading(false);
        }
      }
    }

    async function loadNews() {
      setNewsLoading(true);
      setNewsError("");
      try {
        const result = await getNews();
        if (active) {
          setNews(result);
          setLastNewsRefresh(new Date());
        }
      } catch (error) {
        if (active) {
          setNewsError(error instanceof Error ? error.message : "Berita belum bisa dimuat.");
        }
      } finally {
        if (active) {
          setNewsLoading(false);
        }
      }
    }

    loadSources();
    loadNews();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadPrices() {
      setPricesLoading(true);
      setPriceError("");
      try {
        const result = await getPrices(sourceName);
        if (!active) {
          return;
        }

        const goldFirst = result.find((item) => item.material.toLowerCase() === "gold") ?? result[0];
        setPrices(result);
        if (goldFirst) {
          setMaterialType(goldFirst.materialType);
          setSelectedWeight(goldFirst.weight);
        }
        setLastPricesRefresh(new Date());
      } catch (error) {
        if (active) {
          setPrices([]);
          setPriceError(error instanceof Error ? error.message : "Harga belum bisa dimuat.");
        }
      } finally {
        if (active) {
          setPricesLoading(false);
        }
      }
    }

    loadPrices();

    return () => {
      active = false;
    };
  }, [sourceName]);

  const selectedSource = useMemo(
    () => sources.find((source) => source.name === sourceName),
    [sourceName, sources],
  );

  const materialTypes = useMemo(() => {
    const uniqueTypes = new Set(prices.map((item) => item.materialType).filter(Boolean));
    return Array.from(uniqueTypes);
  }, [prices]);

  const filteredPrices = useMemo(() => {
    const byType = prices.filter((item) => item.materialType === materialType);
    return (byType.length ? byType : prices)
      .slice()
      .sort((a, b) => a.weight - b.weight);
  }, [materialType, prices]);

  const selectedPrice = useMemo(() => {
    return (
      filteredPrices.find((item) => item.weight === selectedWeight) ??
      filteredPrices[0] ??
      prices[0]
    );
  }, [filteredPrices, prices, selectedWeight]);

  useEffect(() => {
    if (!filteredPrices.length) {
      return;
    }

    if (!filteredPrices.some((item) => item.weight === selectedWeight)) {
      setSelectedWeight(filteredPrices[0].weight);
    }
  }, [filteredPrices, selectedWeight]);

  useEffect(() => {
    if (!selectedPrice) {
      setHistory([]);
      return;
    }

    let active = true;

    async function loadHistory() {
      setHistoryLoading(true);
      try {
        const result = await getHistory(sourceName, {
          length: 30,
          weight: selectedPrice.weight,
          material: selectedPrice.material,
          materialType: selectedPrice.materialType,
        });
        if (active) {
          setHistory(result);
        }
      } catch {
        if (active) {
          setHistory([]);
        }
      } finally {
        if (active) {
          setHistoryLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, [selectedPrice, sourceName]);

  const chartData = useMemo(() => {
    const items = history.length ? history : selectedPrice ? [selectedPrice] : [];

    return items
      .slice()
      .sort((a, b) => new Date(a.recordedDate).getTime() - new Date(b.recordedDate).getTime())
      .map((item) => ({
        date: formatChartDate(item.recordedDate),
        rawDate: item.recordedDate,
        sell: item.sellPrice,
        buyback: item.buybackPrice ?? 0,
      }));
  }, [history, selectedPrice]);

  const spread = useMemo(() => {
    if (!selectedPrice?.buybackPrice) {
      return null;
    }

    return selectedPrice.sellPrice - selectedPrice.buybackPrice;
  }, [selectedPrice]);

  const unitSellPrice = selectedPrice ? selectedPrice.sellPrice / selectedPrice.weight : 0;
  const unitBuybackPrice = selectedPrice?.buybackPrice
    ? selectedPrice.buybackPrice / selectedPrice.weight
    : 0;
  const activeUnitPrice = simulationMode === "buy" ? unitSellPrice : unitBuybackPrice;
  const simulationValue = (simulationGram ?? 0) * activeUnitPrice;

  async function refreshCurrentSource() {
    if (pricesRefreshing) {
      return;
    }

    setPricesRefreshing(true);
    setPricesJustRefreshed(false);
    setPriceError("");
    const refreshCue = new Promise((resolve) => setTimeout(resolve, 700));

    try {
      const result = await getPrices(sourceName);
      const firstAvailableType = result[0]?.materialType;

      await refreshCue;
      setPrices(result);
      if (firstAvailableType && !result.some((item) => item.materialType === materialType)) {
        setMaterialType(firstAvailableType);
      }
      setLastPricesRefresh(new Date());
      setPricesJustRefreshed(true);
      window.setTimeout(() => setPricesJustRefreshed(false), 2200);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Harga belum bisa dimuat.";

      await refreshCue;
      setPriceError(errorMessage);
    } finally {
      setPricesRefreshing(false);
    }
  }

  async function refreshNews() {
    if (newsRefreshInFlight.current) {
      return;
    }

    newsRefreshInFlight.current = true;
    setNewsRefreshing(true);
    setNewsJustRefreshed(false);
    setNewsError("");
    const refreshCue = new Promise((resolve) => setTimeout(resolve, 700));

    try {
      const result = await getNews();

      await refreshCue;
      setNews(result);
      setLastNewsRefresh(new Date());
      setNewsJustRefreshed(true);
      window.setTimeout(() => setNewsJustRefreshed(false), 2200);
    } catch (error) {
      await refreshCue;
      setNewsError(error instanceof Error ? error.message : "Berita belum bisa dimuat.");
    } finally {
      newsRefreshInFlight.current = false;
      setNewsRefreshing(false);
    }
  }

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        refreshNews();
      }
    }, NEWS_REFRESH_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, []);

  function handleTabChange(tab: string) {
    const nextTab = VALID_TABS.includes(tab as DashboardTabKey) ? (tab as DashboardTabKey) : "grafik";
    setActiveTab(nextTab);

    const url = new URL(window.location.href);
    url.pathname = "/app";
    url.searchParams.set("tab", nextTab);
    window.history.replaceState(null, "", url);
  }

  const sourceOptions = sources.map((source) => ({
    value: source.name,
    label: source.displayName ?? source.name,
  }));

  const weightOptions = filteredPrices.map((item) => ({
    value: item.weight,
    label: `${formatNumber(item.weight)} ${item.weightUnit}`,
  }));

  const refreshStatusText = pricesRefreshing
    ? "Memperbarui data harga..."
    : lastPricesRefresh
      ? `Terakhir diperbarui ${lastPricesRefresh.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })}`
      : "Siap diperbarui";

  const newsRefreshStatusText = newsRefreshing
    ? "Memperbarui berita..."
    : lastNewsRefresh
      ? `Terakhir diperbarui ${lastNewsRefresh.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })}`
      : "Siap diperbarui";

  const graphTab = (
    <div className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
      <section className="soft-surface rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-honey">Grafik Harga</p>
            <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
              {selectedSource?.displayName ?? sourceName}
            </h2>
            <p className="mt-2 text-sm font-semibold text-ink-soft">
              {selectedPrice ? `${selectedPrice.materialType} ${formatNumber(selectedPrice.weight)} ${selectedPrice.weightUnit}` : "Pilih provider untuk melihat harga."}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[460px]">
            <Select
              loading={sourcesLoading}
              value={sourceName}
              options={sourceOptions}
              onChange={setSourceName}
              size="large"
              aria-label="Pilih provider"
            />
            <Select
              value={selectedWeight}
              options={weightOptions}
              onChange={setSelectedWeight}
              size="large"
              aria-label="Pilih gram"
              disabled={!weightOptions.length}
            />
          </div>
        </div>

        {priceError && <Alert className="mt-5" type="error" message={priceError} showIcon />}

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <MetricCard
            label="Harga Jual"
            value={formatCurrency(selectedPrice?.sellPrice)}
            tone="navy"
          />
          <MetricCard
            label="Buyback"
            value={formatCurrency(selectedPrice?.buybackPrice)}
            tone="gold"
          />
          <MetricCard
            label="Spread"
            value={formatCurrency(spread)}
            tone="soft"
          />
        </div>

        <div className="mt-6 h-[320px] rounded-3xl bg-paper px-2 pb-3 pt-5 sm:h-[400px] sm:px-4">
          {pricesLoading ? (
            <div className="flex h-full items-center justify-center">
              <Spin />
            </div>
          ) : chartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 14, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sellGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14213d" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#14213d" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="buybackGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f8b84e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f8b84e" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e5e9f0" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={16} tick={{ fill: "#6b7280", fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={72}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  tickFormatter={(value) => formatCurrency(Number(value), true)}
                />
                <Tooltip
                  formatter={(value, name) => [
                    formatCurrency(Number(value)),
                    name === "sell" ? "Harga Jual" : "Buyback",
                  ]}
                  labelFormatter={(label) => `Tanggal ${label}`}
                  contentStyle={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 16,
                    boxShadow: "0 16px 35px rgba(20,33,61,0.12)",
                  }}
                />
                <Area type="monotone" dataKey="sell" stroke="#14213d" strokeWidth={3} fill="url(#sellGradient)" dot={false} activeDot={{ r: 5 }} />
                <Area type="monotone" dataKey="buyback" stroke="#f8b84e" strokeWidth={3} fill="url(#buybackGradient)" dot={false} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <Empty description="Riwayat harga belum tersedia" />
          )}
        </div>
        {historyLoading && <p className="mt-3 text-sm font-semibold text-ink-soft">Memperbarui riwayat grafik...</p>}
      </section>

      <aside className="space-y-5">
        <section className="soft-surface rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-honey">Daftar Harga</p>
              <h3 className="mt-1 text-xl font-bold text-ink">Pecahan Gram</h3>
            </div>
            <Button
              icon={<ReloadOutlined className={pricesRefreshing ? "animate-spin" : undefined} />}
              loading={pricesRefreshing}
              disabled={pricesLoading}
              onClick={refreshCurrentSource}
            >
              {pricesRefreshing ? "Memperbarui" : "Refresh"}
            </Button>
          </div>
          <p
            aria-live="polite"
            className={clsx(
              "mt-3 text-sm font-bold text-ink-soft transition",
              pricesRefreshing && "animate-pulse text-amber-700",
            )}
          >
            {refreshStatusText}
          </p>

          <div className="mt-4">
            <Segmented
              block
              value={materialType}
              options={materialTypes.length ? materialTypes : ["Gold"]}
              onChange={(value) => setMaterialType(String(value))}
            />
          </div>

          <div
            className={clsx(
              "mt-5 max-h-[560px] space-y-3 overflow-auto rounded-2xl pr-1 transition duration-300",
              pricesRefreshing && "pointer-events-none animate-pulse opacity-60 ring-2 ring-honey/30",
              pricesJustRefreshed && "ring-2 ring-emerald-200",
            )}
          >
            {pricesLoading ? (
              <Skeleton active paragraph={{ rows: 8 }} />
            ) : filteredPrices.length ? (
              filteredPrices.map((item) => (
                <button
                  type="button"
                  key={`${item.materialType}-${item.weight}-${item.lineKey}`}
                  onClick={() => setSelectedWeight(item.weight)}
                  className={clsx(
                    "soft-surface grid w-full grid-cols-[84px_1fr] items-center gap-3 rounded-2xl border p-3 text-left transition sm:grid-cols-[92px_1fr]",
                    item.weight === selectedWeight
                      ? "border-honey bg-honey-soft shadow-sm"
                      : "border-slate-200 bg-white hover:border-honey/70 hover:bg-paper",
                  )}
                >
                  <GoldWeightBadge
                    active={item.weight === selectedWeight}
                    unit={item.weightUnit}
                    weight={formatNumber(item.weight)}
                  />
                  <span className="min-w-0">
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate font-bold text-ink">{item.materialType}</span>
                      <span className="text-right font-bold text-ink">{formatCurrency(item.sellPrice)}</span>
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-3 text-sm font-semibold text-ink-soft">
                      <span>{item.weightUnit}</span>
                      <span className="text-right text-amber-600">{formatCurrency(item.buybackPrice)}</span>
                    </span>
                  </span>
                </button>
              ))
            ) : (
              <Empty description="Harga belum tersedia" />
            )}
          </div>
        </section>

        <section className="soft-surface rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-honey">Simulasi</p>
              <h3 className="mt-1 text-xl font-bold text-ink">Jual atau Beli</h3>
            </div>
            <SwapOutlined className="text-2xl text-ink-soft" />
          </div>

          <div className="mt-5 space-y-4">
            <Segmented
              block
              value={simulationMode}
              options={[
                { label: "Beli", value: "buy" },
                { label: "Jual", value: "sell" },
              ]}
              onChange={(value) => setSimulationMode(value as SimulationMode)}
            />
            <InputNumber
              className="w-full"
              size="large"
              min={0}
              step={0.1}
              value={simulationGram}
              onChange={(value) => setSimulationGram(typeof value === "number" ? value : value ? Number(value) : null)}
              aria-label="Jumlah gram"
            />
            <p className="-mt-2 text-sm font-bold text-ink-soft">Jumlah dalam gram</p>
            <div className="rounded-2xl bg-ink p-5 text-white">
              <p className="text-sm font-bold text-white/65">Estimasi {simulationMode === "buy" ? "biaya beli" : "hasil jual"}</p>
              <p className="mt-2 text-3xl font-bold">{formatCurrency(simulationValue)}</p>
              <p className="mt-2 text-sm font-semibold text-white/65">
                Menggunakan harga per gram {formatCurrency(activeUnitPrice)} dari {selectedSource?.displayName ?? sourceName}.
              </p>
            </div>
          </div>
        </section>
      </aside>
    </div>
  );

  const newsTab = (
    <section className="soft-surface rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-honey">Berita</p>
          <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">Kabar Emas Terkini</h2>
          <p
            aria-live="polite"
            className={clsx(
              "mt-2 text-sm font-bold text-ink-soft transition",
              newsRefreshing && "animate-pulse text-amber-700",
            )}
          >
            {newsRefreshStatusText}
          </p>
        </div>
        <Button
          icon={<ReloadOutlined className={newsRefreshing ? "animate-spin" : undefined} />}
          disabled={newsLoading}
          onClick={refreshNews}
        >
          {newsRefreshing ? "Memperbarui" : "Refresh Berita"}
        </Button>
      </div>

      {newsError && <Alert className="mt-5" type="error" message={newsError} showIcon />}

      <div
        aria-busy={newsRefreshing}
        className={clsx(
          "mt-6 rounded-3xl transition duration-300",
          newsRefreshing && "animate-pulse opacity-60 ring-2 ring-honey/30",
          newsJustRefreshed && "ring-2 ring-emerald-200",
        )}
      >
        {newsLoading ? (
          <Skeleton active paragraph={{ rows: 10 }} />
        ) : news.length ? (
          <List
            grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2, xl: 3, xxl: 3 }}
            dataSource={news}
            renderItem={(item) => (
              <List.Item>
                <article className="soft-surface flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-paper hover:shadow-sm">
                  {item.cover ? (
                    <div className="relative h-44 w-full">
                      <Image src={item.cover} alt="" fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw" className="object-cover" />
                    </div>
                  ) : (
                    <div className="flex h-44 items-center justify-center bg-honey-soft text-4xl text-honey">
                      <ReadOutlined />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <Tag color="gold">{item.category ?? "Market"}</Tag>
                      <span className="text-xs font-bold text-ink-soft">{item.publishedAt}</span>
                    </div>
                    <h3 className="text-lg font-bold leading-snug text-ink">{item.title}</h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink-soft">{item.summary ?? "Buka artikel untuk membaca selengkapnya."}</p>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex font-bold text-ink hover:text-honey"
                    >
                      Baca artikel
                    </a>
                  </div>
                </article>
              </List.Item>
            )}
          />
        ) : (
          <Empty description="Berita belum tersedia" />
        )}
      </div>
    </section>
  );

  const calculatorTab = (
    <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
      <section className="soft-surface rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <p className="text-sm font-bold uppercase tracking-wide text-honey">Kalkulator</p>
        <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">Hitung Nilai Emas</h2>
        <p className="mt-3 leading-7 text-ink-soft">
          Pilih provider dan pecahan gram, lalu masukkan jumlah emas untuk menghitung estimasi beli atau jual.
        </p>

        <div className="mt-6 space-y-4">
          <Select
            className="w-full"
            loading={sourcesLoading}
            value={sourceName}
            options={sourceOptions}
            onChange={setSourceName}
            size="large"
            aria-label="Pilih provider kalkulator"
          />
          <Select
            className="w-full"
            value={selectedWeight}
            options={weightOptions}
            onChange={setSelectedWeight}
            size="large"
            aria-label="Pilih acuan gram kalkulator"
          />
          <InputNumber
            className="w-full"
            size="large"
            min={0}
            step={0.1}
            value={simulationGram}
            onChange={(value) => setSimulationGram(typeof value === "number" ? value : value ? Number(value) : null)}
          />
          <p className="-mt-2 text-sm font-bold text-ink-soft">Jumlah dalam gram</p>
          <Segmented
            block
            value={simulationMode}
            options={[
              { label: "Beli", value: "buy" },
              { label: "Jual", value: "sell" },
            ]}
            onChange={(value) => setSimulationMode(value as SimulationMode)}
          />
        </div>
      </section>

      <section className="soft-surface rounded-3xl border border-slate-200 bg-ink p-5 text-white shadow-sm sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-honey">Hasil Estimasi</p>
            <h3 className="mt-1 text-3xl font-bold sm:text-4xl">{formatCurrency(simulationValue)}</h3>
          </div>
          <DollarOutlined className="text-4xl text-white/45" />
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <ResultPill label="Provider" value={selectedSource?.displayName ?? sourceName} />
          <ResultPill label="Acuan" value={`${formatNumber(selectedPrice?.weight)} ${selectedPrice?.weightUnit ?? "gr"}`} />
          <ResultPill label="Harga Jual / gr" value={formatCurrency(unitSellPrice)} />
          <ResultPill label="Buyback / gr" value={formatCurrency(unitBuybackPrice)} />
        </div>
        <p className="mt-6 rounded-2xl bg-white/10 p-4 text-sm font-semibold leading-6 text-white/70">
          Nilai ini adalah simulasi berbasis harga provider yang sedang dipilih. Biaya admin, pajak, atau aturan transaksi masing-masing provider belum dihitung.
        </p>
      </section>
    </div>
  );

  const activeTabContent =
    activeTab === "berita"
      ? newsTab
      : activeTab === "kalkulator"
        ? calculatorTab
        : graphTab;

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-white bg-paper/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <div className="hidden items-center gap-1 text-sm font-bold md:flex">
            <Link
              href="/"
            className="whitespace-nowrap rounded-full px-4 py-2.5 text-ink-soft transition-all duration-200 ease-out hover:bg-white hover:text-ink"
            >
              Beranda
            </Link>
            {dashboardNavItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleTabChange(item.key)}
                className={clsx(
                  "whitespace-nowrap rounded-full px-4 py-2.5 transition-all duration-200 ease-out",
                  activeTab === item.key
                    ? "bg-ink text-white"
                    : "text-ink-soft hover:bg-white hover:text-ink",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <Button
            type="text"
            icon={<MenuOutlined />}
            aria-label="Buka menu navigasi"
            className="!flex !h-11 !w-11 !items-center !justify-center !rounded-full !text-ink md:!hidden"
            onClick={() => setDashboardMenuOpen(true)}
          />
        </nav>
      </header>

      <Drawer
        title={<BrandLogo href="" />}
        placement="right"
        width={288}
        open={dashboardMenuOpen}
        onClose={() => setDashboardMenuOpen(false)}
      >
        <div className="space-y-2">
          <Link
            href="/"
            onClick={() => setDashboardMenuOpen(false)}
            className="block rounded-2xl px-4 py-3 font-bold text-ink-soft transition-all duration-200 ease-out hover:bg-paper hover:text-ink"
          >
            Beranda
          </Link>
          {dashboardNavItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                handleTabChange(item.key);
                setDashboardMenuOpen(false);
              }}
              className={clsx(
                "block w-full rounded-2xl px-4 py-3 text-left font-bold transition-all duration-200 ease-out",
                activeTab === item.key
                  ? "bg-ink text-white"
                  : "text-ink-soft hover:bg-paper hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </Drawer>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="soft-enter mb-6 flex flex-col justify-between gap-4 rounded-3xl bg-ink p-5 text-white shadow-soft sm:p-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-honey">Dashboard Web</p>
            <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Pantau emas dari provider pilihan.</h1>
            <p className="mt-2 max-w-2xl leading-7 text-white/70">
              Lihat pergerakan harga, bandingkan pecahan emas, baca kabar terbaru, dan hitung estimasi beli-jual dalam satu tempat.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:min-w-[420px]">
            <ResultPill label="Provider" value={selectedSource?.displayName ?? sourceName} />
            <ResultPill label="Tanggal" value={formatDate(selectedPrice?.recordedDate)} />
            <ResultPill label="Pecahan" value={`${formatNumber(selectedWeight)}g`} />
          </div>
        </div>

        <div key={activeTab} className="soft-panel">
          {activeTabContent}
        </div>
      </div>
    </main>
  );
}

function MetricCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "navy" | "gold" | "soft";
}) {
  return (
    <div
      className={clsx(
        "rounded-2xl p-4",
        tone === "navy" && "bg-ink text-white",
        tone === "gold" && "bg-honey-soft text-ink",
        tone === "soft" && "bg-paper text-ink",
      )}
    >
      <p className={clsx("text-sm font-bold", tone === "navy" ? "text-white/65" : "text-ink-soft")}>{label}</p>
      <p className="mt-2 text-xl font-bold sm:text-2xl">{value}</p>
    </div>
  );
}

function GoldWeightBadge({
  active,
  unit,
  weight,
}: {
  active: boolean;
  unit: string;
  weight: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex h-12 w-full items-center justify-center gap-1 rounded-2xl border px-3 shadow-sm transition",
        active
          ? "border-amber-300 bg-gradient-to-b from-white to-amber-50 text-ink"
          : "border-slate-200 bg-gradient-to-b from-white to-slate-50 text-ink",
      )}
    >
      <span className="truncate text-base font-bold leading-none tracking-normal">
        {weight}
      </span>
      <span className="text-[11px] font-bold leading-none text-ink-soft">
        {unit}
      </span>
    </span>
  );
}

function ResultPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-white/55">{label}</p>
      <p className="mt-1 truncate text-sm font-bold text-white sm:text-base">{value}</p>
    </div>
  );
}
