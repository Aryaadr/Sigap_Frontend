
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  RefreshCw,
  GraduationCap,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

function Profile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil profil untuk refresh manual.
  async function fetchProfile() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/auth/profile");

      setProfile(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil informasi profil.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Mengambil profil pertama kali.
  useEffect(() => {
    let isMounted = true;

    api
      .get("/auth/profile")
      .then((response) => {
        if (!isMounted) return;

        setProfile(response.data);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Gagal mengambil informasi profil.",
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

  const displayName = profile?.name || user?.name || "Mahasiswa";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <DashboardLayout
      role="MAHASISWA"
      userName={displayName}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Profil Saya
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Informasi akun yang digunakan untuk mengakses SIGAP.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="rounded-xl bg-white p-10 text-center text-sm text-gray-500">
            Memuat profil...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}

            <button
              type="button"
              onClick={fetchProfile}
              className="ml-2 font-semibold underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* Informasi profil */}
        {!loading && profile && (
          <>
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="h-32 bg-gradient-to-r from-blue-700 to-blue-500" />

              <div className="px-6 pb-6">
                <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-3xl font-bold text-blue-700 shadow-sm">
                    {initials || "M"}
                  </div>

                  <div className="pb-1">
                    <h2 className="text-xl font-bold text-gray-900">
                      {profile.name}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Mahasiswa SIGAP
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Informasi akun */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900">
                    Informasi Akun
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Data identitas akun yang terdaftar.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fetchProfile}
                  disabled={loading}
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>
              </div>

              <div className="space-y-5">
                {/* Nama */}
                <div className="flex items-start gap-4 border-b border-gray-100 pb-5">
                  <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                    <UserRound size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-400">
                      Nama Lengkap
                    </p>

                    <p className="mt-1 font-semibold text-gray-800">
                      {profile.name}
                    </p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4 border-b border-gray-100 pb-5">
                  <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                    <Mail size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-400">
                      Email
                    </p>

                    <p className="mt-1 break-all font-semibold text-gray-800">
                      {profile.email}
                    </p>
                  </div>
                </div>

                {/* Role */}
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                    <ShieldCheck size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-400">
                      Hak Akses
                    </p>

                    <p className="mt-1 font-semibold text-gray-800">
                      {profile.role}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Informasi tambahan */}
            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <GraduationCap
                size={20}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <div>
                <p className="text-sm font-semibold text-blue-900">
                  Informasi Profil
                </p>

                <p className="mt-1 text-sm leading-6 text-blue-800">
                  Informasi profil ditampilkan sesuai data akun dari server.
                  Fitur mengubah nama atau email belum diaktifkan pada tahap
                  ini.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Profile;
