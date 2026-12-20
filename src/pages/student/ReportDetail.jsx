import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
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
  return new Date(dateString).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ReportDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchReport() {
      try {
        setLoading(true);
        setError("");

        // Menggunakan endpoint milik mahasiswa.
        const response = await api.get("/reports/my-reports");

        const reports = Array.isArray(response.data) ? response.data : [];

        const selectedReport = reports.find((item) => item.id === id);

        if (!selectedReport) {
          throw new Error("Laporan tidak ditemukan atau bukan milik akun ini.");
        }

        if (active) {
          setReport(selectedReport);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Gagal mengambil detail laporan.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchReport();

    return () => {
      active = false;
    };
  }, [id]);

  const histories = [...(report?.histories || [])].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  );

  const getHistoryIcon = (status) => {
    if (status === "SELESAI") return CheckCircle2;
    if (status === "DITOLAK") return XCircle;
    if (status === "DIPROSES") return Clock;
    return FileText;
  };

  return (
    <DashboardLayout role="MAHASISWA" userName={user?.name || "Mahasiswa"}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <Link
            to="/mahasiswa/laporan"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Kembali ke Daftar Laporan
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">Detail Laporan</h1>

          <p className="mt-1 text-sm text-gray-500">
            Informasi dan perkembangan penanganan laporan kamu.
          </p>
        </div>

        {loading && (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Memuat detail laporan...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && report && (
          <>
            {/* Informasi utama */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Nama Fasilitas
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    {report.facility || report.title}
                  </h2>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${
                    statusConfig[report.status]?.className ||
                    "bg-gray-100 text-gray-600"
                  }`}
                >
                  {statusConfig[report.status]?.label || report.status}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-400">Kategori</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {report.category?.name || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Lokasi</p>
                  <p className="mt-1 flex items-center gap-2 font-semibold text-gray-800">
                    <MapPin size={16} className="text-blue-600" />
                    {report.location}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Tanggal Laporan</p>
                  <p className="mt-1 flex items-center gap-2 font-semibold text-gray-800">
                    <CalendarDays size={16} className="text-blue-600" />
                    {formatDate(report.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Terakhir Diperbarui</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {formatDate(report.updatedAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Deskripsi */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 font-bold text-gray-900">
                <FileText size={19} className="text-blue-600" />
                Deskripsi Kerusakan
              </h3>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                {report.description || "Tidak ada deskripsi."}
              </p>
            </div>

            {/* Foto */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 font-bold text-gray-900">
                <ImageIcon size={19} className="text-blue-600" />
                Foto Bukti Kerusakan
              </h3>

              {report.photo ? (
                <img
                  src={report.photo}
                  alt="Foto bukti kerusakan"
                  className="mt-4 max-h-96 w-full rounded-lg border border-gray-100 object-contain"
                />
              ) : (
                <p className="mt-4 text-sm text-gray-500">
                  Tidak ada foto bukti yang dilampirkan.
                </p>
              )}
            </div>

            {/* Riwayat */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-gray-900">Riwayat Penanganan</h3>

              {histories.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">
                  Belum ada riwayat penanganan.
                </p>
              ) : (
                <div className="mt-6 space-y-6">
                  {histories.map((history, index) => {
                    const Icon = getHistoryIcon(history.status);
                    const status = statusConfig[history.status];

                    return (
                      <div key={history.id} className="relative flex gap-4">
                        {index !== histories.length - 1 && (
                          <div className="absolute bottom-0 left-4 top-9 w-px bg-gray-200" />
                        )}

                        <div className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                          <Icon size={17} />
                        </div>

                        <div className="flex-1 pb-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-semibold text-gray-900">
                              {status?.label || history.status}
                            </h4>

                            <span className="text-xs text-gray-400">
                              {formatDate(history.createdAt)}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-gray-600">
                            {history.note || "Status laporan diperbarui."}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default ReportDetail;
