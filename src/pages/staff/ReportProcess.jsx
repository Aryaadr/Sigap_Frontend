
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  MapPin,
  CalendarDays,
  UserRound,
  Wrench,
  Save,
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

function ReportProcess() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("SEMUA");

  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");

  // Mengambil laporan untuk refresh manual.
  const fetchReports = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/reports");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setReports(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data laporan."
      );
    } finally {
      setLoading(false);
    }
  };

  // Mengambil laporan pertama kali.
  useEffect(() => {
    let isMounted = true;

    api
      .get("/reports")
      .then((response) => {
        if (!isMounted) return;

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        setReports(data);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Gagal mengambil data laporan."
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

  // Filter laporan berdasarkan pencarian dan status.
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        (report.facility || report.title || "")
          .toLowerCase()
          .includes(keyword) ||
        (report.location || "")
          .toLowerCase()
          .includes(keyword) ||
        (report.reporter?.name || "")
          .toLowerCase()
          .includes(keyword);

      const matchesStatus =
        statusFilter === "SEMUA" ||
        report.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  // Membuka detail laporan.
  const openDetail = (report) => {
    setSelectedReport(report);
    setSelectedStatus(report.status);
    setStatusNote("");
    setMessage("");
  };

  // Menutup detail laporan.
  const closeDetail = () => {
    setSelectedReport(null);
    setStatusNote("");
    setMessage("");
  };

  // Memperbarui status laporan.
  const handleUpdateStatus = async () => {
    if (!selectedReport || !selectedStatus) return;

    if (selectedStatus === selectedReport.status) {
      setMessage("Status belum diubah.");
      return;
    }

    setUpdating(true);
    setMessage("");

    try {
      await api.patch(
        `/reports/${selectedReport.id}/status`,
        {
          status: selectedStatus,
          note: statusNote.trim(),
        }
      );

      await fetchReports();

      setSelectedReport(null);
      setStatusNote("");
      setMessage("Status laporan berhasil diperbarui.");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Gagal memperbarui status laporan."
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <DashboardLayout
      role="PETUGAS"
      userName={user?.name || "Petugas"}
    >
      <div className="space-y-6">
        <PageHeader
          title="Proses Perbaikan"
          description="Kelola laporan kerusakan fasilitas kampus dan perbarui status penanganannya."
        />

        {message && !selectedReport && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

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
                <option value="MENUNGGU">Menunggu</option>
                <option value="DIPROSES">Diproses</option>
                <option value="SELESAI">Selesai</option>
                <option value="DITOLAK">Ditolak</option>
              </select>

              <Button
                variant="outline"
                onClick={fetchReports}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </Button>
            </div>
          </div>
        </Card>

        {/* Statistik laporan */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Menunggu",
              value: reports.filter(
                (r) => r.status === "MENUNGGU"
              ).length,
              color: "text-amber-600",
            },
            {
              label: "Diproses",
              value: reports.filter(
                (r) => r.status === "DIPROSES"
              ).length,
              color: "text-blue-600",
            },
            {
              label: "Selesai",
              value: reports.filter(
                (r) => r.status === "SELESAI"
              ).length,
              color: "text-green-600",
            },
          ].map((item) => (
            <Card key={item.label}>
              <p className="text-sm text-gray-500">
                {item.label}
              </p>

              <p
                className={`mt-2 text-2xl font-bold ${item.color}`}
              >
                {loading ? "..." : item.value}
              </p>
            </Card>
          ))}
        </div>

        {/* Daftar laporan */}
        <Card className="overflow-hidden">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">
                Daftar Laporan
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {filteredReports.length} laporan ditemukan
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-12 text-center text-sm text-gray-400">
              Memuat data laporan...
            </p>
          ) : filteredReports.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-400">
              Tidak ada laporan yang ditemukan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                    <th className="px-4 py-3">Fasilitas</th>
                    <th className="px-4 py-3">Pelapor</th>
                    <th className="px-4 py-3">Lokasi</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">
                      Aksi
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
                          onClick={() => openDetail(report)}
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

      {/* Modal detail dan penanganan */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
              <h3 className="text-lg font-bold text-gray-800">
                Detail dan Penanganan Laporan
              </h3>

              <button
                type="button"
                onClick={closeDetail}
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

              {selectedReport.photo && (
                <div>
                  <p className="mb-2 text-xs text-gray-500">
                    Foto Laporan
                  </p>

                  <img
                    src={selectedReport.photo}
                    alt="Foto kerusakan fasilitas"
                    className="max-h-64 w-full rounded-xl border object-contain"
                  />
                </div>
              )}

              <div className="border-t pt-5">
                <h4 className="mb-4 flex items-center gap-2 font-semibold text-gray-800">
                  <Wrench size={18} />
                  Update Penanganan
                </h4>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Status Laporan
                    </label>

                    <select
                      value={selectedStatus}
                      onChange={(e) =>
                        setSelectedStatus(e.target.value)
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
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
                      onChange={(e) =>
                        setStatusNote(e.target.value)
                      }
                      rows={3}
                      placeholder="Tuliskan catatan proses perbaikan..."
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  {message && (
                    <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                      {message}
                    </p>
                  )}

                  <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                    <Button
                      variant="outline"
                      onClick={closeDetail}
                    >
                      Batal
                    </Button>

                    <Button
                      onClick={handleUpdateStatus}
                      disabled={
                        updating ||
                        selectedStatus === selectedReport.status
                      }
                    >
                      <Save size={16} />
                      {updating
                        ? "Menyimpan..."
                        : "Simpan Perubahan"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ReportProcess;
