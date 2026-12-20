
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock3,
  FileText,
  RefreshCw,
  XCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

// ==========================================
// KONFIGURASI STATUS LAPORAN
// ==========================================

const STATUS_CONFIG = [
  {
    key: "MENUNGGU",
    label: "Menunggu",
    color: "#F59E0B",
    icon: Clock3,
  },
  {
    key: "DIPROSES",
    label: "Diproses",
    color: "#3B82F6",
    icon: Activity,
  },
  {
    key: "SELESAI",
    label: "Selesai",
    color: "#10B981",
    icon: CheckCircle2,
  },
  {
    key: "DITOLAK",
    label: "Ditolak",
    color: "#EF4444",
    icon: XCircle,
  },
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const CATEGORY_COLORS = [
  "#1D4ED8",
  "#0D9488",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#64748B",
];

// ==========================================
// HELPER
// ==========================================

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const getReportsFromResponse = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.reports)) return data.reports;

  return [];
};

const getStatusCounts = (summary, reports) => {
  const byStatus =
    summary?.byStatus ||
    summary?.data?.byStatus ||
    {};

  return STATUS_CONFIG.map((status) => {
    const matchingKey = Object.keys(byStatus).find(
      (key) => key.toUpperCase() === status.key
    );

    const value =
      matchingKey !== undefined
        ? Number(byStatus[matchingKey]) || 0
        : reports.filter(
            (report) =>
              String(report.status || "").toUpperCase() === status.key
          ).length;

    return {
      ...status,
      value,
    };
  });
};

// ==========================================
// KOMPONEN KARTU STATISTIK
// ==========================================

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-800">
            {formatNumber(value)}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `${color}15`,
            color,
          }}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

// ==========================================
// TOOLTIP GRAFIK
// ==========================================

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
      <p className="mb-2 text-sm font-semibold text-slate-700">
        {label}
      </p>

      {payload.map((item) => (
        <p
          key={item.dataKey}
          className="text-sm text-slate-600"
        >
          {item.name}:{" "}
          <span className="font-semibold text-slate-900">
            {formatNumber(item.value)}
          </span>
        </p>
      ))}
    </div>
  );
}

// ==========================================
// HALAMAN STATISTIK LAPORAN
// ==========================================

function StatistikLaporan() {
  const [summary, setSummary] = useState({
    total: 0,
    byStatus: {},
  });

  const [reports, setReports] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ========================================
  // AMBIL DATA DARI BACKEND
  // ========================================

  const fetchStatistics = useCallback(async () => {
    try {
      const [summaryResponse, reportsResponse] =
        await Promise.all([
          api.get("/reports/dashboard/summary"),
          api.get("/reports"),
        ]);

      const summaryData =
        summaryResponse.data?.data ||
        summaryResponse.data ||
        {};

      const reportData =
        getReportsFromResponse(reportsResponse);

      setSummary(summaryData);
      setReports(reportData);
      setError("");
    } catch (err) {
      console.error(
        "Gagal mengambil statistik laporan:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Data statistik belum berhasil dimuat. Silakan coba kembali."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ========================================
  // LOAD AWAL
  // ========================================

  useEffect(() => {
  let isMounted = true;

  const loadStatistics = async () => {
    try {
      const [summaryResponse, reportsResponse] =
        await Promise.all([
          api.get("/reports/dashboard/summary"),
          api.get("/reports"),
        ]);

      if (!isMounted) return;

      const summaryData =
        summaryResponse.data?.data ||
        summaryResponse.data ||
        {};

      const reportData =
        getReportsFromResponse(reportsResponse);

      setSummary(summaryData);
      setReports(reportData);
      setError("");
    } catch (err) {
      if (!isMounted) return;

      console.error(
        "Gagal mengambil statistik laporan:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Data statistik belum berhasil dimuat. Silakan coba kembali."
      );
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  loadStatistics();

  return () => {
    isMounted = false;
  };
}, []);

  // ========================================
  // REFRESH DATA
  // ========================================

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchStatistics();
  };

  // ========================================
  // PERHITUNGAN STATISTIK
  // ========================================

  const statusCounts = useMemo(
    () => getStatusCounts(summary, reports),
    [summary, reports]
  );

  const totalReports = Number(
    summary.total ??
      summary.totalReports ??
      reports.length
  );

  const completedReports =
    statusCounts.find(
      (item) => item.key === "SELESAI"
    )?.value || 0;

  const completionRate =
    totalReports > 0
      ? Math.round(
          (completedReports / totalReports) * 100
        )
      : 0;

  // ========================================
  // DATA GRAFIK BULANAN
  // ========================================

  const monthlyData = useMemo(() => {
    const now = new Date();

    const months = Array.from(
      { length: 6 },
      (_, index) => {
        const date = new Date(
          now.getFullYear(),
          now.getMonth() - (5 - index),
          1
        );

        return {
          month: date.getMonth(),
          year: date.getFullYear(),
          name: MONTHS[date.getMonth()],
          jumlah: 0,
        };
      }
    );

    reports.forEach((report) => {
      const dateValue =
        report.createdAt ||
        report.created_at ||
        report.tanggal;

      if (!dateValue) return;

      const date = new Date(dateValue);

      if (Number.isNaN(date.getTime())) return;

      const monthData = months.find(
        (item) =>
          item.month === date.getMonth() &&
          item.year === date.getFullYear()
      );

      if (monthData) {
        monthData.jumlah += 1;
      }
    });

    return months;
  }, [reports]);

  // ========================================
  // DATA KATEGORI LAPORAN
  // ========================================

  const categoryData = useMemo(() => {
    const categories = {};

    reports.forEach((report) => {
      const category =
        report.category?.name ||
        report.categoryName ||
        report.kategori?.nama ||
        report.kategori ||
        "Lainnya";

      categories[category] =
        (categories[category] || 0) + 1;
    });

    return Object.entries(categories)
      .map(([name, jumlah]) => ({
        name,
        jumlah,
      }))
      .sort((a, b) => b.jumlah - a.jumlah)
      .slice(0, 6);
  }, [reports]);

  // ========================================
  // KARTU STATISTIK
  // ========================================

  const statCards = [
    {
      title: "Total Laporan",
      value: totalReports,
      icon: FileText,
      color: "#1D4ED8",
      description: "Seluruh laporan masuk",
    },
    {
      title: "Menunggu",
      value: statusCounts[0]?.value || 0,
      icon: Clock3,
      color: "#F59E0B",
      description: "Belum ditindaklanjuti",
    },
    {
      title: "Diproses",
      value: statusCounts[1]?.value || 0,
      icon: Activity,
      color: "#3B82F6",
      description: "Sedang ditangani",
    },
    {
      title: "Selesai",
      value: completedReports,
      icon: CheckCircle2,
      color: "#10B981",
      description: "Berhasil diselesaikan",
    },
    {
      title: "Ditolak",
      value: statusCounts[3]?.value || 0,
      icon: XCircle,
      color: "#EF4444",
      description: "Laporan tidak diterima",
    },
  ];

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-7">

          {/* HEADER */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-700">
                <BarChart3 size={17} />
                <span>Analisis dan Pelaporan</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Statistik Laporan
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Pantau perkembangan dan ringkasan laporan
                fasilitas kampus Universitas Semarang.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              <RefreshCw
                size={16}
                className={
                  refreshing ? "animate-spin" : ""
                }
              />

              {refreshing ? "Memuat..." : "Muat Ulang"}
            </button>
          </div>

          {/* ERROR */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0"
              />

              <div>
                <p className="font-semibold">
                  Gagal memuat statistik
                </p>

                <p className="mt-1">{error}</p>

                <button
                  type="button"
                  onClick={handleRefresh}
                  className="mt-2 font-semibold underline"
                >
                  Coba lagi
                </button>
              </div>
            </div>
          )}

          {/* KARTU STATISTIK */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {statCards.map((item) => (
              <StatCard
                key={item.title}
                {...item}
              />
            ))}
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-blue-700"
              />

              <p className="mt-4 text-sm text-slate-500">
                Sedang mengambil data statistik...
              </p>
            </div>
          ) : (
            <>
              {/* GRAFIK UTAMA */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                {/* TREN BULANAN */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
                  <div className="mb-6">
                    <h2 className="text-lg font-bold text-slate-800">
                      Tren Laporan Bulanan
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Jumlah laporan yang masuk dalam enam
                      bulan terakhir.
                    </p>
                  </div>

                  <div className="h-72 w-full">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <BarChart
                        data={monthlyData}
                        margin={{
                          top: 10,
                          right: 10,
                          left: -20,
                          bottom: 0,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#E2E8F0"
                        />

                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fill: "#64748B",
                            fontSize: 12,
                          }}
                        />

                        <YAxis
                          allowDecimals={false}
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fill: "#64748B",
                            fontSize: 12,
                          }}
                        />

                        <Tooltip
                          content={<ChartTooltip />}
                        />

                        <Bar
                          dataKey="jumlah"
                          name="Jumlah laporan"
                          fill="#1D4ED8"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={48}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                {/* KOMPOSISI STATUS */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="text-lg font-bold text-slate-800">
                    Komposisi Status
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Distribusi laporan berdasarkan status.
                  </p>

                  <div className="relative mt-4 h-52">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <PieChart>
                        <Pie
                          data={statusCounts}
                          dataKey="value"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          innerRadius={58}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {statusCounts.map((item) => (
                            <Cell
                              key={item.key}
                              fill={item.color}
                              stroke="none"
                            />
                          ))}
                        </Pie>

                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-slate-800">
                        {formatNumber(totalReports)}
                      </span>

                      <span className="text-xs text-slate-400">
                        Total laporan
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-3">
                    {statusCounts.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: item.color,
                            }}
                          />

                          <span className="text-sm text-slate-600">
                            {item.label}
                          </span>
                        </div>

                        <span className="text-sm font-bold text-slate-800">
                          {formatNumber(item.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* DETAIL STATISTIK */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                {/* KATEGORI */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="text-lg font-bold text-slate-800">
                    Laporan Berdasarkan Kategori
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Kategori laporan yang paling sering
                    disampaikan.
                  </p>

                  {categoryData.length > 0 ? (
                    <div className="mt-6 space-y-5">
                      {categoryData.map((item, index) => {
                        const percentage =
                          reports.length > 0
                            ? (item.jumlah / reports.length) *
                              100
                            : 0;

                        return (
                          <div key={item.name}>
                            <div className="mb-2 flex items-center justify-between gap-3">
                              <span className="text-sm font-medium text-slate-700">
                                {item.name}
                              </span>

                              <span className="text-sm font-semibold text-slate-800">
                                {formatNumber(item.jumlah)}
                              </span>
                            </div>

                            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${percentage}%`,
                                  backgroundColor:
                                    CATEGORY_COLORS[
                                      index %
                                        CATEGORY_COLORS.length
                                    ],
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-sm text-slate-400">
                      Belum ada data kategori laporan.
                    </div>
                  )}
                </section>

                {/* TINGKAT PENYELESAIAN */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="text-lg font-bold text-slate-800">
                    Tingkat Penyelesaian
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Persentase laporan yang telah diselesaikan.
                  </p>

                  <div className="mt-8 flex flex-col items-center justify-center">
                    <div
                      className="relative flex h-44 w-44 items-center justify-center rounded-full"
                      style={{
                        background: `conic-gradient(#10B981 ${completionRate}%, #E2E8F0 ${completionRate}% 100%)`,
                      }}
                    >
                      <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white">
                        <span className="text-4xl font-bold text-slate-800">
                          {completionRate}%
                        </span>

                        <span className="mt-1 text-xs text-slate-400">
                          Penyelesaian
                        </span>
                      </div>
                    </div>

                    <div className="mt-7 grid w-full grid-cols-2 gap-4">
                      <div className="rounded-xl bg-emerald-50 p-4 text-center">
                        <p className="text-2xl font-bold text-emerald-700">
                          {formatNumber(completedReports)}
                        </p>

                        <p className="mt-1 text-xs text-emerald-700">
                          Laporan selesai
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-100 p-4 text-center">
                        <p className="text-2xl font-bold text-slate-700">
                          {formatNumber(
                            Math.max(
                              totalReports - completedReports,
                              0
                            )
                          )}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Belum selesai
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* INFORMASI */}
              <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <BarChart3
                  size={20}
                  className="mt-0.5 shrink-0 text-blue-700"
                />

                <div>
                  <p className="text-sm font-semibold text-blue-900">
                    Informasi Statistik
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-blue-800">
                    Statistik ditampilkan berdasarkan data laporan
                    yang diterima dari sistem SIGAP. Grafik bulanan
                    menggunakan tanggal pembuatan laporan,
                    sedangkan kategori mengikuti data kategori
                    yang tersedia pada laporan.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default StatistikLaporan;
