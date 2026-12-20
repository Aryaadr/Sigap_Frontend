
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Wrench,
  MapPin,
  FileText,
  ChartColumn,
  AlertCircle,
  CircleCheck,
  XCircle,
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

function getReportsFromResponse(response) {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.reports)) return data.reports;

  return [];
}

function formatDate(date) {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatCard({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <Icon size={21} strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function StaffDashboard() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchReports = () => {
    setRefreshing(true);
    setError("");

    api
      .get("/reports")
      .then((response) => {
        setReports(getReportsFromResponse(response));
      })
      .catch((err) => {
        setError(
          err.response?.data?.message || "Gagal mengambil data laporan."
        );
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    let isMounted = true;

    api
      .get("/reports")
      .then((response) => {
        if (!isMounted) return;

        setReports(getReportsFromResponse(response));
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message || "Gagal mengambil data laporan."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(
    () => ({
      total: reports.length,
      MENUNGGU: reports.filter((report) => report.status === "MENUNGGU").length,
      DIPROSES: reports.filter((report) => report.status === "DIPROSES").length,
      SELESAI: reports.filter((report) => report.status === "SELESAI").length,
      DITOLAK: reports.filter((report) => report.status === "DITOLAK").length,
    }),
    [reports]
  );

  const chartData = useMemo(
    () =>
      Object.entries(statusConfig)
        .map(([key, config]) => ({
          key,
          name: config.label,
          value: stats[key],
          color: config.color,
        }))
        .filter((item) => item.value > 0),
    [stats]
  );

  const latestReports = useMemo(
    () =>
      [...reports]
        .sort(
          (a, b) =>
            new Date(b.createdAt || b.created_at || 0) -
            new Date(a.createdAt || a.created_at || 0)
        )
        .slice(0, 5),
    [reports]
  );

  const pendingTasks = stats.MENUNGGU + stats.DIPROSES;

  return (
    <DashboardLayout
      role="PETUGAS"
      userName={user?.name || "Petugas"}
    >
      <div className="space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-700">
              Dashboard Petugas
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Selamat datang, {user?.name || "Petugas"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Pantau laporan fasilitas kampus dan proses penanganannya.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchReports}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Perbarui Data
          </button>
        </div>

        {/* WELCOME PANEL */}
        <section className="overflow-hidden rounded-xl border border-blue-100 bg-white">
          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <ClipboardList size={21} />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Kelola Penanganan Laporan
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Pastikan setiap laporan kerusakan fasilitas kampus mendapatkan
                pemeriksaan dan penanganan yang tepat.
              </p>
            </div>

            <Link
              to="/petugas/laporan"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Proses Laporan
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>

            <button
              type="button"
              onClick={fetchReports}
              className="self-start text-sm font-semibold text-red-700 underline underline-offset-2 hover:text-red-800 sm:self-auto"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section>
          <SectionHeading
            title="Ringkasan Laporan"
            description="Ringkasan status laporan fasilitas kampus."
          />

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Laporan"
              value={loading ? "..." : stats.total}
              icon={ClipboardList}
              description="Seluruh laporan masuk"
            />
            <StatCard
              label="Menunggu"
              value={loading ? "..." : stats.MENUNGGU}
              icon={Clock3}
              description="Menunggu penanganan"
            />
            <StatCard
              label="Sedang Diproses"
              value={loading ? "..." : stats.DIPROSES}
              icon={Wrench}
              description="Dalam tahap perbaikan"
            />
            <StatCard
              label="Selesai"
              value={loading ? "..." : stats.SELESAI}
              icon={CircleCheck}
              description="Penanganan telah selesai"
            />
          </div>
        </section>

        {/* CHART AND LATEST REPORTS */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* STATUS CHART */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <SectionHeading
              title="Statistik Status"
              description="Distribusi laporan berdasarkan status."
            />

            {loading ? (
              <div className="flex h-64 items-center justify-center text-sm text-slate-400">
                Memuat grafik...
              </div>
            ) : chartData.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <ChartColumn size={30} className="text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  Belum ada data laporan.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-3 h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {chartData.map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [value, name]}
                        contentStyle={{
                          borderRadius: 10,
                          border: "1px solid #E2E8F0",
                          fontSize: 12,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-3">
                  {chartData.map((item) => (
                    <div key={item.key} className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-xs text-slate-500">
                        {item.name}
                      </span>
                      <span className="ml-auto text-xs font-bold text-slate-800">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* LATEST REPORTS */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-2">
            <SectionHeading
              title="Laporan Terbaru"
              description="Lima laporan yang terakhir masuk."
              action={
                <button
                  type="button"
                  onClick={fetchReports}
                  disabled={refreshing || loading}
                  title="Refresh data"
                  aria-label="Refresh data"
                  className="self-start rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
                >
                  <RefreshCw
                    size={17}
                    className={refreshing ? "animate-spin" : ""}
                  />
                </button>
              }
            />

            <div className="mt-4">
              {loading ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  Memuat laporan...
                </div>
              ) : latestReports.length === 0 ? (
                <div className="py-12 text-center">
                  <FileText size={30} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm text-slate-500">
                    Belum ada laporan.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {latestReports.map((report) => {
                    const status =
                      statusConfig[report.status] || statusConfig.MENUNGGU;

                    return (
                      <div
                        key={report.id}
                        className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {report.facility || report.title || "Laporan fasilitas"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {report.reporter?.name || "Pelapor tidak diketahui"}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={13} />
                              {report.location || "-"}
                            </span>
                            <span>{formatDate(report.createdAt || report.created_at)}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${status.badge}`}
                          >
                            {status.label}
                          </span>

                          <Link
                            to="/petugas/laporan"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 transition hover:text-blue-900"
                          >
                            Lihat
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* TASK SUMMARY */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Wrench size={20} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Tugas Penanganan
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {loading
                    ? "Menghitung laporan yang perlu ditangani..."
                    : `Terdapat ${pendingTasks} laporan yang belum selesai.`}
                </p>
              </div>
            </div>

            <Link
              to="/petugas/laporan"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Buka Proses Perbaikan
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default StaffDashboard;
