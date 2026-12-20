
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  RefreshCw,
  ClipboardList,
  Info,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/ui/Card";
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

function Notifications({ role = "PETUGAS" }) {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Mengambil notifikasi untuk refresh manual dan setelah perubahan data.
  const fetchNotifications = async () => {
    setLoading(true);
    setError("");

    try {
      const [notificationResponse, countResponse] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread-count"),
      ]);

      const data = notificationResponse.data;

      const list = Array.isArray(data)
        ? data
        : data.data || data.notifications || [];

      setNotifications(list);

      const countData = countResponse.data;

      setUnreadCount(
        countData.unreadCount ??
          countData.count ??
          countData.data?.unreadCount ??
          0,
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil notifikasi.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Memuat notifikasi awal tanpa memanggil fungsi yang berisi setState
  // secara langsung dari badan useEffect.
  useEffect(() => {
    let isMounted = true;

    Promise.all([
      api.get("/notifications"),
      api.get("/notifications/unread-count"),
    ])
      .then(([notificationResponse, countResponse]) => {
        if (!isMounted) return;

        const data = notificationResponse.data;

        const list = Array.isArray(data)
          ? data
          : data.data || data.notifications || [];

        setNotifications(list);

        const countData = countResponse.data;

        setUnreadCount(
          countData.unreadCount ??
            countData.count ??
            countData.data?.unreadCount ??
            0,
        );

        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Gagal mengambil notifikasi.",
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

  // Menandai satu notifikasi sudah dibaca.
  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await fetchNotifications();

      setSuccess("Notifikasi berhasil ditandai sudah dibaca.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal memperbarui notifikasi.",
      );
    }
  };

  // Menandai seluruh notifikasi sudah dibaca.
  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      await fetchNotifications();

      setSuccess(
        "Semua notifikasi berhasil ditandai sudah dibaca.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal memperbarui notifikasi.",
      );
    }
  };

  // Menghapus satu notifikasi.
  const deleteNotification = async (id) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus notifikasi ini?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/notifications/${id}`);
      await fetchNotifications();

      setSuccess("Notifikasi berhasil dihapus.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal menghapus notifikasi.",
      );
    }
  };

  // Menentukan ikon berdasarkan jenis notifikasi.
  const getIcon = (type) => {
    if (type === "STATUS_UPDATED") return CheckCircle;
    if (type === "REPORT_CREATED") return ClipboardList;

    return Info;
  };

  return (
    <DashboardLayout
      role={role}
      userName={
        user?.name ||
        (role === "ADMIN" ? "Administrator" : "Petugas")
      }
    >
      <div className="space-y-6">
        <PageHeader
          title="Notifikasi"
          description="Informasi terbaru mengenai laporan dan aktivitas penanganan fasilitas kampus."
        />

        {/* Statistik notifikasi */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Total Notifikasi
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-800">
                  {loading ? "..." : notifications.length}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3">
                <Bell size={23} className="text-blue-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Belum Dibaca
                </p>

                <p className="mt-2 text-2xl font-bold text-amber-600">
                  {loading ? "..." : unreadCount}
                </p>
              </div>

              <div className="rounded-xl bg-amber-50 p-3">
                <AlertCircle
                  size={23}
                  className="text-amber-600"
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Pesan error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Pesan berhasil */}
        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Daftar notifikasi */}
        <Card>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">
                Semua Notifikasi
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Notifikasi khusus akun Petugas yang sedang login
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={fetchNotifications}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </Button>

              <Button
                variant="secondary"
                onClick={markAllAsRead}
                disabled={loading || unreadCount === 0}
              >
                <CheckCheck size={16} />
                Baca Semua
              </Button>
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-gray-400">
              Memuat notifikasi...
            </p>
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center">
              <Bell
                size={36}
                className="mx-auto text-gray-300"
              />

              <p className="mt-3 text-sm font-medium text-gray-600">
                Belum ada notifikasi.
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Notifikasi baru akan muncul ketika ada aktivitas
                terkait akunmu.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((item) => {
                const Icon = getIcon(item.type);
                const isRead = Boolean(item.isRead);

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-4 rounded-lg p-4 sm:flex-row sm:items-start sm:justify-between ${
                      isRead ? "bg-white" : "bg-blue-50/60"
                    }`}
                  >
                    <div className="flex min-w-0 gap-3">
                      <div className="rounded-xl bg-white p-3 shadow-sm">
                        <Icon
                          size={20}
                          className="text-blue-600"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-gray-800">
                            {item.title || "Notifikasi SIGAP"}
                          </h4>

                          {!isRead && (
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                              Baru
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm leading-relaxed text-gray-600">
                          {item.message || item.body || "-"}
                        </p>

                        <p className="mt-2 text-xs text-gray-400">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                      {!isRead && (
                        <button
                          type="button"
                          onClick={() => markAsRead(item.id)}
                          className="rounded-lg px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                        >
                          Tandai dibaca
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteNotification(item.id)}
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                        title="Hapus notifikasi"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default Notifications;
