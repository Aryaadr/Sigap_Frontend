
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  Hourglass,
  Plus,
  ArrowRight,
  MapPin,
  CalendarDays,
  FileText,
  AlertCircle,
  RefreshCw,
  Wrench,
  XCircle,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

const statusConfig = {
  MENUNGGU: {
    label: "Menunggu",
    className: "bg-slate-100 text-slate-700",
    icon: Hourglass,
  },
  DIPROSES: {
    label: "Dalam Perbaikan",
    className: "bg-blue-50 text-blue-700",
    icon: Wrench,
  },
  SELESAI: {
    label: "Selesai",
    className: "bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  DITOLAK: {
    label: "Ditolak",
    className: "bg-red-50 text-red-700",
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

function formatRelativeTime(dateString) {
  if (!dateString) return "-";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "-";

  const diff = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} jam lalu`;

  const days = Math.floor(hours / 24);

  if (days < 30) return `${days} hari lalu`;

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatisticCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h2>

          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <Icon size={21} strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Memuat laporan milik mahasiswa
  useEffect(() => {
    let isMounted = true;

    api
      .get("/reports/my-reports")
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

  // Refresh data laporan
  const fetchReports = () => {
    setRefreshing(true);
    setError("");

    api
      .get("/reports/my-reports")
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

  // Statistik laporan
  const statistics = useMemo(
    () => ({
      total: reports.length,
      diproses: reports.filter((report) => report.status === "DIPROSES").length,
      selesai: reports.filter((report) => report.status === "SELESAI").length,
      menunggu: reports.filter((report) => report.status === "MENUNGGU").length,
      ditolak: reports.filter((report) => report.status === "DITOLAK").length,
    }),
    [reports]
  );

  // Laporan terbaru
  const recentReports = useMemo(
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

  return (
    <DashboardLayout
      role="MAHASISWA"
      userName={user?.name || "Mahasiswa"}
    >
      <div className="space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-700">
              Dashboard Mahasiswa
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Selamat datang, {user?.name || "Mahasiswa"}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Pantau laporan dan perkembangan fasilitas kampus melalui SIGAP.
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
                <FileText size={21} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Ada Fasilitas Kampus yang Rusak?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Laporkan kerusakan fasilitas kampus agar dapat segera
                diperiksa dan ditangani oleh petugas.
              </p>
            </div>

            <Link
              to="/mahasiswa/laporan/buat"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <Plus size={17} />
              Buat Laporan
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
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Ringkasan Laporan
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Informasi perkembangan laporan yang telah kamu buat.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatisticCard
              title="Total Laporan"
              value={loading ? "..." : statistics.total}
              icon={ClipboardList}
              description="Seluruh laporan dibuat"
            />

            <StatisticCard
              title="Dalam Proses"
              value={loading ? "..." : statistics.diproses}
              icon={Clock3}
              description="Sedang ditangani petugas"
            />

            <StatisticCard
              title="Selesai"
              value={loading ? "..." : statistics.selesai}
              icon={CheckCircle2}
              description="Penanganan telah selesai"
            />

            <StatisticCard
              title="Menunggu"
              value={loading ? "..." : statistics.menunggu}
              icon={Hourglass}
              description="Menunggu pemeriksaan"
            />
          </div>
        </section>

        {/* LATEST REPORTS */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Laporan Terbaru
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Pantau perkembangan laporan fasilitas kampus.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchReports}
                disabled={refreshing || loading}
                title="Refresh data"
                aria-label="Refresh data"
                className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "animate-spin" : ""}
                />
              </button>

              <Link
                to="/mahasiswa/laporan"
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Lihat Semua
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {loading && (
              <div className="py-12 text-center text-sm text-slate-400">
                Memuat laporan...
              </div>
            )}

            {!loading && error && (
              <div className="flex flex-col items-center px-5 py-10 text-center">
                <AlertCircle size={30} className="text-red-400" />
                <p className="mt-3 text-sm text-red-600">
                  Data laporan belum dapat ditampilkan.
                </p>
              </div>
            )}

            {!loading && !error && recentReports.length === 0 && (
              <div className="flex flex-col items-center px-5 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                  <FileText size={24} />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-800">
                  Belum ada laporan
                </p>

                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Laporan yang kamu buat akan muncul di bagian ini.
                </p>

                <Link
                  to="/mahasiswa/laporan/buat"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  <Plus size={16} />
                  Buat laporan pertama
                </Link>
              </div>
            )}

            {!loading &&
              !error &&
              recentReports.map((report) => {
                const status =
                  statusConfig[report.status] || statusConfig.MENUNGGU;
                const StatusIcon = status.icon;

                return (
                  <div
                    key={report.id}
                    className="flex flex-col gap-4 p-5 transition duration-200 hover:bg-slate-50 sm:flex-row sm:items-center"
                  >
                    {/* REPORT IMAGE */}
                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                      <FileText
                        size={25}
                        className="text-slate-300"
                      />

                      {report.photo && (
                        <img
                          src={report.photo}
                          alt={report.title || "Foto laporan"}
                          className="absolute inset-0 h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>

                    {/* REPORT INFORMATION */}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {report.title || "Laporan fasilitas"}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={14} className="text-slate-400" />
                          {report.location || "-"}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} className="text-slate-400" />
                          {formatRelativeTime(
                            report.createdAt || report.created_at
                          )}
                        </span>
                      </div>
                    </div>

                    {/* STATUS AND DETAIL */}
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
                      >
                        <StatusIcon size={13} />
                        {status.label}
                      </span>

                      <Link
                        to={`/mahasiswa/laporan/${report.id}`}
                        title="Lihat detail laporan"
                        aria-label="Lihat detail laporan"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                      >
                        <ArrowRight size={18} />
                      </Link>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>

        {/* BOTTOM INFORMATION */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <ClipboardList size={20} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Pantau Laporanmu
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Kamu dapat melihat status dan perkembangan setiap laporan
                  melalui halaman laporan.
                </p>
              </div>
            </div>

            <Link
              to="/mahasiswa/laporan"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Riwayat Laporan
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
