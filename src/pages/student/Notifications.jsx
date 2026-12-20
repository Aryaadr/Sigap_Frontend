
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Trash2,
  FileText,
  RefreshCw,
  Inbox,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Notifications() {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil notifikasi untuk refresh manual.
  async function fetchNotifications() {
    try {
      setLoading(true);
      setError("");

      const [notificationResponse, unreadResponse] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread-count"),
      ]);

      setNotifications(
        Array.isArray(notificationResponse.data?.data)
          ? notificationResponse.data.data
          : [],
      );

      setUnreadCount(unreadResponse.data?.unreadCount ?? 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal mengambil notifikasi.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Mengambil data awal tanpa memanggil fungsi yang melakukan setState.
  useEffect(() => {
    let isMounted = true;

    Promise.all([
      api.get("/notifications"),
      api.get("/notifications/unread-count"),
    ])
      .then(([notificationResponse, unreadResponse]) => {
        if (!isMounted) return;

        setNotifications(
          Array.isArray(notificationResponse.data?.data)
            ? notificationResponse.data.data
            : [],
        );

        setUnreadCount(unreadResponse.data?.unreadCount ?? 0);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message || "Gagal mengambil notifikasi.",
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

  // Mengambil jumlah notifikasi yang belum dibaca.
  async function fetchUnreadCount() {
    try {
      const response = await api.get("/notifications/unread-count");

      setUnreadCount(response.data?.unreadCount ?? 0);
    } catch {
      // Jumlah belum dibaca akan diperbarui saat halaman dimuat ulang.
    }
  }

  // Menandai satu notifikasi sebagai sudah dibaca.
  async function markAsRead(notificationId) {
    try {
      await api.patch(`/notifications/${notificationId}/read`);

      setNotifications((current) =>
        current.map((item) =>
          item.id === notificationId
            ? { ...item, isRead: true }
            : item,
        ),
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (err) {
      alert(
        err.response?.data?.message || "Gagal menandai notifikasi.",
      );
    }
  }

  // Menandai seluruh notifikasi sebagai sudah dibaca.
  async function markAllAsRead() {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((current) =>
        current.map((item) => ({ ...item, isRead: true })),
      );

      setUnreadCount(0);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Gagal menandai semua notifikasi.",
      );
    }
  }

  // Menghapus notifikasi.
  async function deleteNotification(notificationId) {
    const confirmed = window.confirm(
      "Yakin ingin menghapus notifikasi ini?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/notifications/${notificationId}`);

      setNotifications((current) =>
        current.filter((item) => item.id !== notificationId),
      );

      await fetchUnreadCount();
    } catch (err) {
      alert(
        err.response?.data?.message || "Gagal menghapus notifikasi.",
      );
    }
  }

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
              Notifikasi
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Informasi terbaru mengenai laporan fasilitas kampus.
            </p>
          </div>

          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={17} />
            Tandai Semua Dibaca
          </button>
        </div>

        {/* Statistik */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                <Bell size={21} />
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Total Notifikasi
                </p>

                <p className="text-2xl font-bold text-gray-900">
                  {notifications.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-100 p-3 text-amber-600">
                <Inbox size={21} />
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Belum Dibaca
                </p>

                <p className="text-2xl font-bold text-gray-900">
                  {unreadCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Judul dan refresh */}
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-900">
            Semua Pemberitahuan
          </h2>

          <button
            type="button"
            onClick={fetchNotifications}
            disabled={loading}
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500">
            Memuat notifikasi...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}

            <button
              type="button"
              onClick={fetchNotifications}
              className="ml-2 font-semibold underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* Kosong */}
        {!loading && !error && notifications.length === 0 && (
          <div className="rounded-xl border border-gray-100 bg-white p-10 text-center shadow-sm">
            <Bell size={40} className="mx-auto text-gray-300" />

            <h3 className="mt-3 font-semibold text-gray-800">
              Belum ada notifikasi
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Pemberitahuan akan muncul ketika ada aktivitas laporan.
            </p>
          </div>
        )}

        {/* Daftar notifikasi */}
        {!loading && !error && notifications.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            {notifications.map((notification, index) => (
              <div
                key={notification.id}
                className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-start ${
                  index !== notifications.length - 1
                    ? "border-b border-gray-100"
                    : ""
                } ${
                  !notification.isRead ? "bg-blue-50/50" : "bg-white"
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                  <FileText size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-gray-900">
                      {notification.title}
                    </h3>

                    {!notification.isRead && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                        Baru
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm leading-6 text-gray-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {formatDate(notification.createdAt)}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3">
                    {notification.reportId && (
                      <Link
                        to={`/mahasiswa/laporan/${notification.reportId}`}
                        onClick={() => {
                          if (!notification.isRead) {
                            markAsRead(notification.id);
                          }
                        }}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Lihat Laporan
                      </Link>
                    )}

                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(notification.id)}
                        className="text-xs font-semibold text-gray-600 hover:text-blue-600"
                      >
                        Tandai Dibaca
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        deleteNotification(notification.id)
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                    >
                      <Trash2 size={13} />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Notifications;
