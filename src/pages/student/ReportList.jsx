
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  FileText,
  MapPin,
  CalendarDays,
  Eye,
  Plus,
  RefreshCw,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

const statusConfig = {
  MENUNGGU: {
    label: "Menunggu",
    className: "bg-amber-100 text-amber-700",
  },
  DIPROSES: {
    label: "Dalam Perbaikan",
    className: "bg-blue-100 text-blue-700",
  },
  SELESAI: {
    label: "Selesai",
    className: "bg-green-100 text-green-700",
  },
  DITOLAK: {
    label: "Ditolak",
    className: "bg-red-100 text-red-700",
  },
};

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function ReportList() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("SEMUA");

  // Refresh laporan secara manual.
  async function fetchReports() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports/my-reports");

      setReports(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil daftar laporan.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Mengambil laporan ketika halaman pertama kali dibuka.
  useEffect(() => {
    let isMounted = true;

    api
      .get("/reports/my-reports")
      .then((response) => {
        if (!isMounted) return;

        setReports(
          Array.isArray(response.data) ? response.data : [],
        );
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Gagal mengambil daftar laporan.",
        );
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Pencarian dan filter laporan.
  const filteredReports = useMemo(() => {
    return reports
      .filter((report) => {
        const keyword = search.toLowerCase();

        const matchesSearch =
          report.facility?.toLowerCase().includes(keyword) ||
          report.title?.toLowerCase().includes(keyword) ||
          report.location?.toLowerCase().includes(keyword);

        const matchesStatus =
          statusFilter === "SEMUA" ||
          report.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt),
      );
  }, [reports, search, statusFilter]);

  return (
    <DashboardLayout
      role="MAHASISWA"
      userName={user?.name || "Mahasiswa"}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Daftar Laporan Saya
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Lihat dan pantau semua laporan kerusakan fasilitas kampus.
            </p>
          </div>

          <Link
            to="/mahasiswa/laporan/buat"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Buat Laporan
          </Link>
        </div>

        {/* Filter */}
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama fasilitas atau lokasi..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="SEMUA">Semua Status</option>
              <option value="MENUNGGU">Menunggu</option>
              <option value="DIPROSES">Dalam Proses</option>
              <option value="SELESAI">Selesai</option>
              <option value="DITOLAK">Ditolak</option>
            </select>
          </div>
        </div>

        {/* Jumlah laporan */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Menampilkan{" "}
            <span className="font-bold text-gray-900">
              {filteredReports.length}
            </span>{" "}
            dari {reports.length} laporan
          </p>

          <button
            type="button"
            onClick={fetchReports}
            disabled={loading}
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* Daftar laporan */}
        <div className="space-y-4">
          {loading && (
            <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500">
              Memuat daftar laporan...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {error}

              <button
                type="button"
                onClick={fetchReports}
                className="ml-2 font-semibold underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!loading && !error && filteredReports.length === 0 && (
            <div className="rounded-xl border border-gray-100 bg-white p-10 text-center shadow-sm">
              <FileText
                size={42}
                className="mx-auto text-gray-300"
              />

              <h3 className="mt-3 font-semibold text-gray-800">
                Tidak ada laporan ditemukan
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Coba ubah kata kunci atau filter status.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            filteredReports.map((report) => {
              const status =
                statusConfig[report.status] ||
                statusConfig.MENUNGGU;

              return (
                <div
                  key={report.id}
                  className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center"
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                    {report.photo ? (
                      <img
                        src={report.photo}
                        alt={report.facility}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FileText
                        size={30}
                        className="text-gray-400"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-gray-900">
                        {report.facility || report.title}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                      {report.category?.name || "Tanpa kategori"}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {report.location}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        {formatDate(report.createdAt)}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/mahasiswa/laporan/${report.id}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    <Eye size={16} />
                    Detail
                  </Link>
                </div>
              );
            })}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ReportList;
