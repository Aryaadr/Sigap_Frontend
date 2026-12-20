
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  RefreshCw,
  Wrench,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function Profile({ role = "PETUGAS" }) {
  const { user } = useAuth();

  const [profile, setProfile] = useState(user || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Digunakan untuk refresh profil secara manual.
  const fetchProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/auth/profile");

      const data = response.data;
      const profileData = data.user || data.data || data;

      setProfile(profileData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data profil."
      );
    } finally {
      setLoading(false);
    }
  };

  // Mengambil data profil pertama kali.
  useEffect(() => {
    let isMounted = true;

    api
      .get("/auth/profile")
      .then((response) => {
        if (!isMounted) return;

        const data = response.data;
        const profileData = data.user || data.data || data;

        setProfile(profileData);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Gagal mengambil data profil."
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

  const roleLabels = {
    MAHASISWA: "Mahasiswa",
    PETUGAS: "Petugas",
    ADMIN: "Administrator",
  };

  return (
    <DashboardLayout
      role={role}
      userName={
        profile?.name ||
        user?.name ||
        (role === "ADMIN" ? "Administrator" : "Petugas")
      }
    >
      <div className="space-y-6">
        <PageHeader
          title="Profil Saya"
          description="Informasi akun dan identitas Petugas SIGAP."
        />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Card>
          <div className="flex flex-col items-center gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              <UserRound size={38} />
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-gray-800">
                {loading
                  ? "Memuat profil..."
                  : profile?.name || "Petugas"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {profile?.email || "-"}
              </p>

              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                <Wrench size={13} />
                {roleLabels[profile?.role] || "Petugas"}
              </span>
            </div>

            <div className="sm:ml-auto">
              <Button
                variant="outline"
                onClick={fetchProfile}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </Button>
            </div>
          </div>

          <div className="pt-6">
            <h3 className="mb-4 font-semibold text-gray-800">
              Informasi Akun
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-gray-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-2">
                    <UserRound
                      size={19}
                      className="text-blue-600"
                    />
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Nama Lengkap
                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {profile?.name || "-"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-2">
                    <Mail
                      size={19}
                      className="text-blue-600"
                    />
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Email
                    </p>

                    <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                      {profile?.email || "-"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-green-50 p-2">
                    <ShieldCheck
                      size={19}
                      className="text-green-600"
                    />
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Hak Akses
                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {roleLabels[profile?.role] ||
                        profile?.role ||
                        "-"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-50 p-2">
                    <CalendarDays
                      size={19}
                      className="text-purple-600"
                    />
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Tanggal Bergabung
                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {formatDate(profile?.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default Profile;
