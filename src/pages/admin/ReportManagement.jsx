
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  RefreshCw,
  ClipboardList,
  MapPin,
  CalendarDays,
  X,
  Image as ImageIcon,
  Save,
  Clock,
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
    label: "Diproses",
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

function StatusBadge({ status }) {
  const config = statusConfig[status] || {
    label: status || "Tidak diketahui",
    className: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  );
}

function ReportManagement() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("SEMUA");

  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("MENUNGGU");
  const [statusNote, setStatusNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data || response.data?.reports || [];

      setReports(data);
      return data;
    } catch (err) {
      console.error("Gagal mengambil laporan:", err);

      setError(
        err.response?.data?.message ||
          "Gagal mengambil data laporan. Periksa koneksi backend.",
      );

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

 useEffect(() => {
   // eslint-disable-next-line react-hooks/set-state-in-effect
   fetchReports();
 }, [fetchReports]);

  const filteredReports = useMemo(() => {
    return reports
      .filter((report) => {
        const keyword = search.toLowerCase();

        const matchesSearch =
          (report.title || "").toLowerCase().includes(keyword) ||
          (report.facility || "").toLowerCase().includes(keyword) ||
          (report.location || "").toLowerCase().includes(keyword) ||
          (report.reporter?.name || "").toLowerCase().includes(keyword) ||
          (report.reporter?.email || "").toLowerCase().includes(keyword);

        const matchesStatus =
          statusFilter === "SEMUA" || report.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [reports, search, statusFilter]);

  const statusCounts = useMemo(
    () => ({
      SEMUA: reports.length,
      MENUNGGU: reports.filter((report) => report.status === "MENUNGGU").length,
      DIPROSES: reports.filter((report) => report.status === "DIPROSES").length,
      SELESAI: reports.filter((report) => report.status === "SELESAI").length,
      DITOLAK: reports.filter((report) => report.status === "DITOLAK").length,
    }),
    [reports],
  );

  const openReportDetail = (report) => {
    setSelectedReport(report);
    setSelectedStatus(report.status);
    setStatusNote("");
    setUpdateError("");
    setUpdateSuccess("");
  };

  const handleStatusUpdate = async () => {
    if (!selectedReport) return;

    if (!statusNote.trim()) {
      setUpdateError("Catatan perubahan status wajib diisi.");
      return;
    }

    if (selectedStatus === selectedReport.status) {
      setUpdateError("Pilih status yang berbeda dari status saat ini.");
      return;
    }

    try {
      setUpdatingStatus(true);
      setUpdateError("");
      setUpdateSuccess("");

      await api.patch(`/reports/${selectedReport.id}/status`, {
        status: selectedStatus,
        note: statusNote.trim(),
      });

      const updatedReports = await fetchReports();

      if (updatedReports) {
        const updatedReport = updatedReports.find(
          (report) => report.id === selectedReport.id,
        );

        if (updatedReport) {
          setSelectedReport(updatedReport);
          setSelectedStatus(updatedReport.status);
        }
      } else {
        setSelectedReport((previous) => ({
          ...previous,
          status: selectedStatus,
        }));
      }

      setStatusNote("");
      setUpdateSuccess("Status laporan berhasil diperbarui.");
    } catch (err) {
      console.error("Gagal mengubah status:", err);

      const message = err.response?.data?.message;

      setUpdateError(
        Array.isArray(message)
          ? message.join(", ")
          : message || "Gagal mengubah status laporan.",
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <DashboardLayout role="ADMIN" userName={user?.name || "Administrator"}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Kelola Laporan</h1>
            <p className="mt-1 text-sm text-gray-500">
              Pantau dan kelola seluruh laporan fasilitas kampus.
            </p>
          </div>

          <button
            onClick={fetchReports}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Data
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[
            { key: "SEMUA", label: "Total Laporan", color: "text-gray-800" },
            { key: "MENUNGGU", label: "Menunggu", color: "text-amber-600" },
            { key: "DIPROSES", label: "Diproses", color: "text-blue-600" },
            { key: "SELESAI", label: "Selesai", color: "text-green-600" },
            { key: "DITOLAK", label: "Ditolak", color: "text-red-600" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setStatusFilter(item.key)}
              className={`rounded-xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                statusFilter === item.key
                  ? "border-blue-500 ring-2 ring-blue-100"
                  : "border-gray-100"
              }`}
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                {statusCounts[item.key]}
              </p>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-bold text-gray-800">
                  Daftar Seluruh Laporan
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredReports.length} laporan ditemukan
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari laporan atau pelapor..."
                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-72"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="SEMUA">Semua Status</option>
                  <option value="MENUNGGU">Menunggu</option>
                  <option value="DIPROSES">Diproses</option>
                  <option value="SELESAI">Selesai</option>
                  <option value="DITOLAK">Ditolak</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button
                onClick={fetchReports}
                className="ml-2 font-semibold underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Memuat data laporan...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Laporan</th>
                    <th className="px-5 py-4">Pelapor</th>
                    <th className="px-5 py-4">Kategori</th>
                    <th className="px-5 py-4">Tanggal</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredReports.map((report) => (
                    <tr key={report.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">
                          {report.title || report.facility}
                        </p>
                        <p className="mt-1 max-w-52 truncate text-xs text-gray-500">
                          {report.location}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-700">
                          {report.reporter?.name || "-"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {report.reporter?.email || "-"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {report.category?.name || "-"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {formatDate(report.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={report.status} />
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => openReportDetail(report)}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          <Eye size={15} />
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredReports.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-gray-500"
                      >
                        <ClipboardList
                          size={32}
                          className="mx-auto mb-3 text-gray-300"
                        />
                        Tidak ada laporan yang ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selectedReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!updatingStatus) setSelectedReport(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Detail Laporan
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Informasi lengkap laporan fasilitas
                </p>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
                disabled={updatingStatus}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="text-xl font-bold text-gray-800">
                    {selectedReport.title || selectedReport.facility}
                  </h3>
                  <StatusBadge status={selectedReport.status} />
                </div>
                <p className="text-sm text-gray-500">
                  {selectedReport.category?.name || "Tanpa kategori"}
                </p>
              </div>

              <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Pelapor</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {selectedReport.reporter?.name || "-"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {selectedReport.reporter?.email || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Lokasi</p>
                  <p className="mt-1 flex items-start gap-2 font-semibold text-gray-800">
                    <MapPin
                      size={16}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />
                    {selectedReport.location || "-"}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-500">Tanggal laporan</p>
                  <p className="mt-1 flex items-center gap-2 font-medium text-gray-800">
                    <CalendarDays size={16} className="text-blue-600" />
                    {formatDate(selectedReport.createdAt)}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-gray-800">
                  Deskripsi Kerusakan
                </h4>
                <p className="whitespace-pre-wrap rounded-xl border border-gray-100 p-4 text-sm leading-6 text-gray-600">
                  {selectedReport.description || "Tidak ada deskripsi."}
                </p>
              </div>

              <div>
                <h4 className="mb-2 font-semibold text-gray-800">
                  Foto Laporan
                </h4>

                {selectedReport.photo ? (
                  <img
                    src={selectedReport.photo}
                    alt="Foto laporan"
                    className="max-h-72 w-full rounded-xl border border-gray-200 object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-gray-400">
                    <ImageIcon size={32} />
                    <p className="mt-2 text-sm">Tidak ada foto laporan</p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-gray-200 p-5">
                <div className="flex items-center gap-2">
                  <Clock size={19} className="text-blue-600" />
                  <h4 className="font-semibold text-gray-800">
                    Perbarui Status Laporan
                  </h4>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  Ubah status penanganan dan berikan catatan kepada pelapor.
                </p>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Status Saat Ini
                    </label>
                    <StatusBadge status={selectedReport.status} />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Status Baru
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(event) => {
                        setSelectedStatus(event.target.value);
                        setUpdateError("");
                        setUpdateSuccess("");
                      }}
                      disabled={updatingStatus}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                    >
                      <option value="MENUNGGU">Menunggu</option>
                      <option value="DIPROSES">Diproses</option>
                      <option value="SELESAI">Selesai</option>
                      <option value="DITOLAK">Ditolak</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Catatan Penanganan
                    </label>
                    <textarea
                      value={statusNote}
                      onChange={(event) => {
                        setStatusNote(event.target.value);
                        setUpdateError("");
                        setUpdateSuccess("");
                      }}
                      disabled={updatingStatus}
                      rows={3}
                      placeholder="Contoh: Laporan sedang ditangani oleh petugas."
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  {updateError && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                      {updateError}
                    </p>
                  )}

                  {updateSuccess && (
                    <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                      {updateSuccess}
                    </p>
                  )}

                  <button
                    onClick={handleStatusUpdate}
                    disabled={
                      updatingStatus ||
                      !statusNote.trim() ||
                      selectedStatus === selectedReport.status
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Save size={17} />
                    {updatingStatus
                      ? "Menyimpan Perubahan..."
                      : "Simpan Perubahan Status"}
                  </button>
                </div>
              </div>

              <div className="flex justify-end border-t border-gray-100 pt-4">
                <button
                  onClick={() => setSelectedReport(null)}
                  disabled={updatingStatus}
                  className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ReportManagement;
