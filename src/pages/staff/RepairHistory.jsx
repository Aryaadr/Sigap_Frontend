
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  History,
  MapPin,
  CalendarDays,
  UserRound,
  CheckCircle,
  XCircle,
  Eye,
  X,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function RepairHistory() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("SEMUA");
  const [selectedReport, setSelectedReport] = useState(null);

  // Mengambil data riwayat untuk refresh manual.
  const fetchHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/reports");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      const historyData = data.filter((report) =>
        ["SELESAI", "DITOLAK"].includes(report.status),
      );

      setReports(historyData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data riwayat perbaikan.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Mengambil data awal secara asynchronous.
  useEffect(() => {
    let isMounted = true;

    api
      .get("/reports")
      .then((response) => {
        if (!isMounted) return;

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        const historyData = data.filter((report) =>
          ["SELESAI", "DITOLAK"].includes(report.status),
        );

        setReports(historyData);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Gagal mengambil data riwayat perbaikan.",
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

  // Filter pencarian dan status.
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        (report.facility || report.title || "")
          .toLowerCase()
          .includes(keyword) ||
        (report.location || "").toLowerCase().includes(keyword) ||
        (report.reporter?.name || "")
          .toLowerCase()
          .includes(keyword);

      const matchesStatus =
        statusFilter === "SEMUA" ||
        report.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  const totalSelesai = reports.filter(
    (report) => report.status === "SELESAI",
  ).length;

  const totalDitolak = reports.filter(
    (report) => report.status === "DITOLAK",
  ).length;

  return (
    <DashboardLayout
      role="PETUGAS"
      userName={user?.name || "Petugas"}
    >
      <div className="space-y-6">
        <PageHeader
          title="Riwayat Perbaikan"
          description="Lihat laporan yang sudah selesai ditangani atau ditolak beserta riwayat penanganannya."
        />

        {/* Statistik riwayat */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Total Riwayat
                </p>
                <p className="mt-2 text-2xl font-bold text-gray-800">
                  {loading ? "..." : reports.length}
                </p>
              </div>
              <div className="rounded-xl bg-blue-50 p-3">
                <History
                  size={23}
                  className="text-blue-600"
                />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Selesai
                </p>
                <p className="mt-2 text-2xl font-bold text-green-600">
                  {loading ? "..." : totalSelesai}
                </p>
              </div>
              <div className="rounded-xl bg-green-50 p-3">
                <CheckCircle
                  size={23}
                  className="text-green-600"
                />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Ditolak
                </p>
                <p className="mt-2 text-2xl font-bold text-red-600">
                  {loading ? "..." : totalDitolak}
                </p>
              </div>
              <div className="rounded-xl bg-red-50 p-3">
                <XCircle
                  size={23}
                  className="text-red-600"
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Pencarian dan filter */}
        <Card>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari fasilitas, lokasi, atau pelapor..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="SEMUA">Semua Status</option>
                <option value="SELESAI">Selesai</option>
                <option value="DITOLAK">Ditolak</option>
              </select>

              <Button
                variant="outline"
                onClick={fetchHistory}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </Button>
            </div>
          </div>
        </Card>

        {/* Daftar riwayat */}
        <Card className="overflow-hidden">
          <div className="mb-5">
            <h3 className="font-semibold text-gray-800">
              Daftar Riwayat Penanganan
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              {filteredReports.length} riwayat ditemukan
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-12 text-center text-sm text-gray-400">
              Memuat riwayat perbaikan...
            </p>
          ) : filteredReports.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-400">
              Belum ada riwayat penanganan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                    <th className="px-4 py-3">Fasilitas</th>
                    <th className="px-4 py-3">Pelapor</th>
                    <th className="px-4 py-3">Lokasi</th>
                    <th className="px-4 py-3">
                      Tanggal Laporan
                    </th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">
                      Detail
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredReports.map((report) => (
                    <tr
                      key={report.id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-4 font-semibold text-gray-800">
                        {report.facility || report.title || "-"}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {report.reporter?.name || "-"}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {report.location || "-"}
                      </td>

                      <td className="px-4 py-4 text-gray-500">
                        {formatDate(report.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={report.status} />
                      </td>

                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedReport(report)}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                        >
                          <Eye size={15} />
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Modal detail riwayat */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
              <h3 className="text-lg font-bold text-gray-800">
                Detail Riwayat Perbaikan
              </h3>

              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs text-gray-500">
                  Nama Fasilitas
                </p>
                <h4 className="mt-1 text-lg font-bold text-gray-800">
                  {selectedReport.facility ||
                    selectedReport.title ||
                    "-"}
                </h4>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs text-gray-500">
                    Pelapor
                  </p>
                  <p className="flex items-center gap-2 text-sm text-gray-700">
                    <UserRound size={16} />
                    {selectedReport.reporter?.name || "-"}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs text-gray-500">
                    Lokasi
                  </p>
                  <p className="flex items-center gap-2 text-sm text-gray-700">
                    <MapPin size={16} />
                    {selectedReport.location || "-"}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs text-gray-500">
                    Kategori
                  </p>
                  <p className="text-sm text-gray-700">
                    {selectedReport.category?.name || "-"}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs text-gray-500">
                    Tanggal Laporan
                  </p>
                  <p className="flex items-center gap-2 text-sm text-gray-700">
                    <CalendarDays size={16} />
                    {formatDate(selectedReport.createdAt)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500">
                  Deskripsi Kerusakan
                </p>
                <p className="rounded-lg bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
                  {selectedReport.description || "-"}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500">
                  Status Akhir
                </p>
                <StatusBadge status={selectedReport.status} />
              </div>

              <div>
                <h4 className="mb-3 font-semibold text-gray-800">
                  Riwayat Perubahan Status
                </h4>

                {selectedReport.histories?.length > 0 ? (
                  <div className="space-y-3">
                    {selectedReport.histories.map((history) => (
                      <div
                        key={history.id}
                        className="rounded-lg border border-gray-100 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge status={history.status} />

                          <span className="text-xs text-gray-400">
                            {formatDate(history.createdAt)}
                          </span>
                        </div>

                        {history.note && (
                          <p className="mt-2 text-sm text-gray-600">
                            {history.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-400">
                    Belum ada data riwayat perubahan status dari API.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default RepairHistory;
