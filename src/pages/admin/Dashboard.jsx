
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Clock3,
  Wrench,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Activity,
  ClipboardList,
  Building2,
  AlertCircle,
  BarChart3,
  CircleCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

const statusConfig = {
  MENUNGGU: {
    label: "Menunggu",
    color: "#64748B",
    badge: "bg-slate-100 text-slate-700",
    icon: Clock3,
  },
  DIPROSES: {
    label: "Diproses",
    color: "#1D4ED8",
    badge: "bg-blue-50 text-blue-700",
    icon: Wrench,
  },
  SELESAI: {
    label: "Selesai",
    color: "#059669",
    badge: "bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  DITOLAK: {
    label: "Ditolak",
    color: "#DC2626",
    badge: "bg-red-50 text-red-700",
    icon: XCircle,
  },
};

const initialSummary = {
  total: 0,
  byStatus: {
    MENUNGGU: 0,
    DIPROSES: 0,
    SELESAI: 0,
    DITOLAK: 0,
  },
};

function formatDate(dateString) {
  if (!dateString) return "-";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getReportsFromResponse(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.reports)) return data.reports;

  return [];
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";

  return "Selamat malam";
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  loading,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-200">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
          <Icon size={19} strokeWidth={1.9} />
        </div>
      </div>

      <div className="mt-4">
        <p className="text-3xl font-bold tracking-tight text-slate-900">
          {loading ? (
            <span className="inline-block h-9 w-14 animate-pulse rounded bg-slate-100" />
          ) : (
            value.toLocaleString("id-ID")
          )}
        </p>

        <p className="mt-2 text-xs text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <p className="text-xs text-slate-500">
        {payload[0].name}
      </p>

      <p className="mt-1 text-base font-bold text-slate-900">
        {payload[0].value} laporan
      </p>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Icon size={19} className="text-blue-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">
          {title}
        </h2>
      </div>

      {description && (
        <p className="mt-1.5 text-sm text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();

  const [summary, setSummary] = useState(initialSummary);
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [summaryResponse, reportsResponse] = await Promise.all([
        api.get("/reports/dashboard/summary"),
        api.get("/reports"),
      ]);

      const summaryData =
        summaryResponse.data?.data || summaryResponse.data || {};

      setSummary({
        total: Number(summaryData.total ?? 0),
        byStatus: {
          MENUNGGU: Number(summaryData.byStatus?.MENUNGGU ?? 0),
          DIPROSES: Number(summaryData.byStatus?.DIPROSES ?? 0),
          SELESAI: Number(summaryData.byStatus?.SELESAI ?? 0),
          DITOLAK: Number(summaryData.byStatus?.DITOLAK ?? 0),
        },
      });

      const reports = getReportsFromResponse(reportsResponse.data);

      const sortedReports = [...reports].sort(
        (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );

      setRecentReports(sortedReports.slice(0, 5));
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data Dashboard Admin.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  const chartData = useMemo(
    () =>
      Object.entries(summary.byStatus).map(([status, value]) => ({
        name: statusConfig[status].label,
        value,
        color: statusConfig[status].color,
      })),
    [summary.byStatus],
  );

  const statistics = [
    {
      title: "Total Laporan",
      value: summary.total,
      description: "Seluruh laporan masuk",
      icon: FileText,
    },
    {
      title: "Menunggu",
      value: summary.byStatus.MENUNGGU,
      description: "Belum ditindaklanjuti",
      icon: Clock3,
    },
    {
      title: "Diproses",
      value: summary.byStatus.DIPROSES,
      description: "Sedang ditangani",
      icon: Wrench,
    },
    {
      title: "Selesai",
      value: summary.byStatus.SELESAI,
      description: "Berhasil diselesaikan",
      icon: CheckCircle2,
    },
    {
      title: "Ditolak",
      value: summary.byStatus.DITOLAK,
      description: "Tidak dapat diproses",
      icon: XCircle,
    },
  ];

  const completionPercentage =
    summary.total > 0
      ? Math.round((summary.byStatus.SELESAI / summary.total) * 100)
      : 0;

  const pendingPercentage =
    summary.total > 0
      ? Math.round((summary.byStatus.MENUNGGU / summary.total) * 100)
      : 0;

  const hasChartData = chartData.some((item) => item.value > 0);

  return (
    <DashboardLayout
      role="ADMIN"
      userName={user?.name || "Administrator"}
    >
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* PAGE HEADING */}
        <section className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Administrator
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {getGreeting()},{" "}
              {user?.name?.split(" ")[0] || "Administrator"}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Ringkasan aktivitas dan pengelolaan pengaduan fasilitas kampus.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Perbarui Data
          </button>
        </section>

        {/* SYSTEM INFORMATION */}
        <section className="flex flex-col justify-between gap-5 rounded-xl border border-blue-100 bg-blue-50/70 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
              <Building2 size={21} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Sistem Informasi Pengaduan Fasilitas Kampus
              </h2>

              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600">
                Pantau laporan mahasiswa, kelola proses penanganan,
                dan pastikan setiap pengaduan mendapatkan tindak lanjut.
              </p>
            </div>
          </div>

          <Link
            to="/admin/laporan"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Kelola Laporan
            <ArrowRight size={16} />
          </Link>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
            <AlertCircle
              size={19}
              className="shrink-0 text-red-600"
            />

            <p className="flex-1 text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchDashboard}
              className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Ringkasan Laporan
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Jumlah laporan berdasarkan status penanganan.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {statistics.map((item) => (
              <StatCard
                key={item.title}
                {...item}
                loading={loading}
              />
            ))}
          </div>
        </section>

        {/* CHART AND PERFORMANCE */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

          {/* STATISTICS CHART */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 xl:col-span-2">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <SectionHeading
                icon={BarChart3}
                title="Statistik Pengaduan"
                description="Distribusi laporan berdasarkan status penanganan."
              />

              <span className="w-fit rounded-md bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                Seluruh Laporan
              </span>
            </div>

            {loading ? (
              <div className="flex h-72 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />
              </div>
            ) : hasChartData ? (
              <div className="mt-5 grid grid-cols-1 items-center gap-5 md:grid-cols-2">
                <div className="relative h-[250px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={72}
                        outerRadius={100}
                        paddingAngle={2}
                        stroke="none"
                      >
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />
                        ))}
                      </Pie>

                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-slate-900">
                      {summary.total.toLocaleString("id-ID")}
                    </span>

                    <span className="mt-1 text-xs text-slate-500">
                      Total Laporan
                    </span>
                  </div>
                </div>

                <div className="space-y-5">
                  {chartData.map((item) => {
                    const percentage =
                      summary.total > 0
                        ? (item.value / summary.total) * 100
                        : 0;

                    return (
                      <div key={item.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />

                            <span className="text-sm text-slate-600">
                              {item.name}
                            </span>
                          </div>

                          <span className="text-sm font-semibold text-slate-900">
                            {item.value.toLocaleString("id-ID")}
                          </span>
                        </div>

                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>

                        <p className="mt-1.5 text-right text-xs text-slate-400">
                          {percentage.toFixed(1)}%
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex h-72 flex-col items-center justify-center text-center">
                <BarChart3
                  size={30}
                  className="text-slate-300"
                  strokeWidth={1.6}
                />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  Belum ada data statistik
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Grafik akan ditampilkan setelah laporan masuk.
                </p>
              </div>
            )}
          </div>

          {/* PERFORMANCE */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <SectionHeading
              icon={Activity}
              title="Performa Penanganan"
              description="Persentase laporan yang berhasil diselesaikan."
            />

            <div className="mt-7">
              <div className="flex items-end gap-1.5">
                <span className="text-5xl font-bold tracking-tight text-slate-900">
                  {loading ? "..." : completionPercentage}
                </span>

                <span className="mb-1 text-xl font-semibold text-slate-400">
                  %
                </span>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-700"
                  style={{
                    width: `${loading ? 0 : completionPercentage}%`,
                  }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  Tingkat penyelesaian
                </span>

                <span className="font-semibold text-blue-700">
                  {loading ? "..." : `${completionPercentage}%`}
                </span>
              </div>
            </div>

            <div className="my-6 border-t border-slate-100" />

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <CircleCheck size={18} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Laporan Selesai
                    </p>

                    <p className="text-xs text-slate-400">
                      Berhasil ditangani
                    </p>
                  </div>
                </div>

                <span className="text-lg font-bold text-slate-900">
                  {loading
                    ? "..."
                    : summary.byStatus.SELESAI.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                    <Clock3 size={18} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Menunggu Tindakan
                    </p>

                    <p className="text-xs text-slate-400">
                      Belum ditindaklanjuti
                    </p>
                  </div>
                </div>

                <span className="text-lg font-bold text-slate-900">
                  {loading
                    ? "..."
                    : summary.byStatus.MENUNGGU.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-lg bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Proporsi laporan menunggu
                </span>

                <span className="text-sm font-bold text-slate-800">
                  {loading ? "..." : `${pendingPercentage}%`}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* RECENT REPORTS */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

          {/* TABLE HEADER */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:p-6">
            <SectionHeading
              icon={ClipboardList}
              title="Laporan Terbaru"
              description="Lima laporan terakhir yang masuk ke sistem."
            />

            <Link
              to="/admin/laporan"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              Lihat Semua
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="space-y-5 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="flex animate-pulse gap-4">
                  <div className="h-10 w-10 rounded-lg bg-slate-100" />

                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                <ClipboardList size={24} />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-slate-800">
                Belum ada laporan
              </h3>

              <p className="mt-1.5 text-sm text-slate-500">
                Laporan yang masuk akan ditampilkan di bagian ini.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">
                      Informasi Laporan
                    </th>

                    <th className="px-6 py-4">
                      Lokasi
                    </th>

                    <th className="px-6 py-4">
                      Tanggal
                    </th>

                    <th className="px-6 py-4">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {recentReports.map((report) => {
                    const status =
                      statusConfig[report.status] ||
                      statusConfig.MENUNGGU;

                    const StatusIcon = status.icon;

                    return (
                      <tr
                        key={report.id}
                        className="transition-colors hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                              <Building2 size={18} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-slate-800">
                                {report.facility || report.title || "-"}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {report.category?.name || "Tanpa kategori"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <MapPin
                              size={15}
                              className="shrink-0 text-slate-400"
                            />

                            <span>{report.location || "-"}</span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <CalendarDays
                              size={15}
                              className="shrink-0 text-slate-400"
                            />

                            {formatDate(report.createdAt)}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold ${status.badge}`}
                          >
                            <StatusIcon size={13} />
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TABLE FOOTER */}
          <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <p className="text-xs text-slate-500">
              Menampilkan maksimal 5 laporan terbaru.
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

              {lastUpdated
                ? `Diperbarui pukul ${lastUpdated.toLocaleTimeString(
                    "id-ID",
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                    },
                  )}`
                : "Belum diperbarui"}
            </div>
          </div>
        </section>

      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
