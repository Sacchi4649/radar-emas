import axios from "axios";

export const API_BASE_URL = "/lm-api";

export type SourceInfo = {
  name: string;
  displayName?: string;
  logo?: string;
  favicon?: string | null;
  cover?: string | null;
  url: string;
  urlHomepage?: string;
};

export type PriceItem = {
  source: string;
  material: string;
  materialType: string;
  weight: number;
  weightUnit: string;
  sellPrice: number;
  buybackPrice: number | null;
  currency: string;
  recordedDate: string;
  lineKey: string;
  url?: string;
  displayName?: string;
  logo?: string;
  favicon?: string | null;
  cover?: string | null;
  urlHomepage?: string;
};

export type NewsItem = {
  source?: string;
  title: string;
  url: string;
  publishedAt: string;
  summary?: string;
  category?: string;
  displayName?: string;
  logo?: string;
  favicon?: string | null;
  cover?: string | null;
  urlHomepage?: string;
};

type PriceResponse = {
  success: boolean;
  data?: PriceItem[];
  count?: number;
  timestamp: string;
  cached?: boolean;
  source?: string;
  currency?: string;
  error?: string;
};

type SourceResponse = {
  data: SourceInfo[];
};

type HistoryResponse = {
  success: boolean;
  data?: PriceItem[];
  pagination?: {
    page: number;
    length: number;
    total: number;
    totalPages: number;
  };
  error?: string;
};

type NewsResponse = {
  success: boolean;
  data?: NewsItem[];
  count?: number;
  timestamp: string;
  cached?: boolean;
  error?: string;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

export async function getSources() {
  const { data } = await api.get<SourceResponse>("/api/prices");
  return data.data ?? [];
}

export async function getPrices(source: string) {
  const { data } = await api.get<PriceResponse>(`/api/prices/${source}`);

  if (!data.success) {
    throw new Error(data.error ?? "Gagal mengambil harga emas.");
  }

  return data.data ?? [];
}

export async function getHistory(
  source: string,
  params: {
    weight?: number;
    material?: string;
    materialType?: string;
    length?: number;
  },
) {
  const { data } = await api.get<HistoryResponse>(`/api/prices/${source}/history`, {
    params: {
      page: 1,
      length: params.length ?? 30,
      weight: params.weight,
      material: params.material,
      materialType: params.materialType,
    },
  });

  if (!data.success) {
    throw new Error(data.error ?? "Gagal mengambil riwayat harga.");
  }

  return data.data ?? [];
}

export async function getNews() {
  const { data } = await api.get<NewsResponse>("/api/news/investor-id");

  if (!data.success) {
    throw new Error(data.error ?? "Gagal mengambil berita.");
  }

  return data.data ?? [];
}
