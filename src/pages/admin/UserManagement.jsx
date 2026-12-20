
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserRound,
  ShieldCheck,
  ClipboardList,
  History,
  Eye,
  Pencil,
  X,
  Save,
  RefreshCw,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

const roles = ["MAHASISWA", "PETUGAS", "ADMIN"];

const roleLabels = {
  MAHASISWA: "Mahasiswa",
  PETUGAS: "Petugas",
  ADMIN: "Administrator",
};

const roleColors = {
  MAHASISWA: "bg-blue-100 text-blue-700",
  PETUGAS: "bg-amber-100 text-amber-700",
  ADMIN: "bg-purple-100 text-purple-700",
};

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function UserManagement() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("SEMUA");

  const [selectedUser, setSelectedUser] = useState(null);
  const [modalMode, setModalMode] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "MAHASISWA",
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [formError, setFormError] = useState("");

  // Mengambil data pengguna untuk refresh manual dan setelah perubahan data.
  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/users");

      setUsers(
        Array.isArray(response.data)
          ? response.data
          : response.data?.data || [],
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data pengguna.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Memuat data awal tanpa memanggil fungsi yang berisi setState
  // secara langsung dari badan useEffect.
  useEffect(() => {
    let isMounted = true;

    api
      .get("/users")
      .then((response) => {
        if (!isMounted) return;

        setUsers(
          Array.isArray(response.data)
            ? response.data
            : response.data?.data || [],
        );

        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Gagal mengambil data pengguna.",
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

  // Handler untuk tombol refresh dan coba lagi.
  const handleRefresh = () => {
    fetchUsers();
  };

  // Pencarian dan filter pengguna.
  const filteredUsers = useMemo(() => {
    return users.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        item.name?.toLowerCase().includes(keyword) ||
        item.email?.toLowerCase().includes(keyword);

      const matchesRole =
        roleFilter === "SEMUA" || item.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  // Statistik pengguna.
  const stats = useMemo(
    () => ({
      total: users.length,
      mahasiswa: users.filter(
        (item) => item.role === "MAHASISWA",
      ).length,
      petugas: users.filter(
        (item) => item.role === "PETUGAS",
      ).length,
      admin: users.filter(
        (item) => item.role === "ADMIN",
      ).length,
    }),
    [users],
  );

  // Membuka detail pengguna.
  const openDetail = async (item) => {
    setFormError("");
    setSuccess("");

    try {
      const response = await api.get(`/users/${item.id}`);
      const detail = response.data;

      setSelectedUser(detail);

      setForm({
        name: detail.name || "",
        email: detail.email || "",
        role: detail.role || "MAHASISWA",
      });

      setModalMode("detail");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil detail pengguna.",
      );
    }
  };

  // Membuka modal edit data pengguna.
  const openEdit = (item) => {
    setSelectedUser(item);

    setForm({
      name: item.name || "",
      email: item.email || "",
      role: item.role || "MAHASISWA",
    });

    setFormError("");
    setSuccess("");
    setModalMode("edit");
  };

  // Membuka modal perubahan role.
  const openRoleEdit = (item) => {
    setSelectedUser(item);

    setForm({
      name: item.name || "",
      email: item.email || "",
      role: item.role || "MAHASISWA",
    });

    setFormError("");
    setSuccess("");
    setModalMode("role");
  };

  // Menyimpan perubahan data pengguna.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedUser) return;

    setSaving(true);
    setFormError("");
    setSuccess("");

    try {
      if (modalMode === "edit") {
        await api.patch(`/users/${selectedUser.id}`, {
          name: form.name.trim(),
          email: form.email.trim(),
        });
      }

      if (modalMode === "role") {
        await api.patch(`/users/${selectedUser.id}/role`, {
          role: form.role,
        });
      }

      await fetchUsers();

      setSuccess("Data pengguna berhasil diperbarui.");
      setModalMode("");
      setSelectedUser(null);
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Gagal memperbarui data pengguna.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      role="ADMIN"
      userName={user?.name || "Administrator"}
    >
      <div className="space-y-6">
        <PageHeader
          title="Kelola Pengguna"
          description="Kelola akun mahasiswa, petugas, dan administrator SIGAP."
        />

        {/* Notifikasi berhasil */}
        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Notifikasi error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}

            <button
              type="button"
              onClick={handleRefresh}
              className="ml-2 font-semibold underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* Statistik pengguna */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Pengguna",
              value: stats.total,
              icon: Users,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "Mahasiswa",
              value: stats.mahasiswa,
              icon: UserRound,
              color: "text-indigo-600",
              bg: "bg-indigo-50",
            },
            {
              label: "Petugas",
              value: stats.petugas,
              icon: ClipboardList,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
            {
              label: "Administrator",
              value: stats.admin,
              icon: ShieldCheck,
              color: "text-purple-600",
              bg: "bg-purple-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Card key={item.label}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {item.label}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-800">
                      {item.value}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${item.bg}`}>
                    <Icon size={23} className={item.color} />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Daftar pengguna */}
        <Card>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">
                Daftar Pengguna
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {filteredUsers.length} pengguna ditemukan
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Pencarian */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau email..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
                />
              </div>

              {/* Filter role */}
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="SEMUA">Semua Role</option>

                {roles.map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
              </select>

              {/* Refresh */}
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </Button>
            </div>
          </div>

          {/* Tabel pengguna */}
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-500">
                  <th className="px-4 py-3 font-semibold">
                    Pengguna
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Role
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Laporan
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Riwayat
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Terdaftar
                  </th>

                  <th className="px-4 py-3 text-center font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-10 text-center text-gray-500"
                    >
                      Memuat data pengguna...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-10 text-center text-gray-500"
                    >
                      Tidak ada pengguna ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-800">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {item.email}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            roleColors[item.role] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {roleLabels[item.role] || item.role}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {item._count?.reports ?? 0}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {item._count?.histories ?? 0}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {formatDate(item.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-center gap-2">
                          {/* Detail */}
                          <button
                            type="button"
                            title="Detail"
                            onClick={() => openDetail(item)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Eye size={17} />
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            title="Edit data"
                            onClick={() => openEdit(item)}
                            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                          >
                            <Pencil size={17} />
                          </button>

                          {/* Ubah role */}
                          <button
                            type="button"
                            title="Ubah role"
                            onClick={() => openRoleEdit(item)}
                            disabled={item.id === user?.id}
                            className="rounded-lg p-2 text-purple-600 hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ShieldCheck size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Modal detail, edit, dan ubah role */}
        {modalMode && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
              {/* Header modal */}
              <div className="flex items-center justify-between border-b p-5">
                <div>
                  <h2 className="font-bold text-gray-800">
                    {modalMode === "detail"
                      ? "Detail Pengguna"
                      : modalMode === "edit"
                        ? "Edit Pengguna"
                        : "Ubah Role Pengguna"}
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    ID: {selectedUser.id}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setModalMode("");
                    setSelectedUser(null);
                  }}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Tampilan detail */}
              {modalMode === "detail" ? (
                <div className="space-y-4 p-5">
                  <div>
                    <p className="text-xs text-gray-500">
                      Nama
                    </p>

                    <p className="mt-1 font-semibold">
                      {selectedUser.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Email
                    </p>

                    <p className="mt-1 font-semibold">
                      {selectedUser.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Role
                    </p>

                    <span
                      className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        roleColors[selectedUser.role] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {roleLabels[selectedUser.role] ||
                        selectedUser.role}
                    </span>
                  </div>

                  {/* Statistik laporan dan riwayat */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-gray-50 p-3">
                      <ClipboardList
                        size={18}
                        className="text-blue-600"
                      />

                      <p className="mt-2 text-xl font-bold">
                        {selectedUser._count?.reports ?? 0}
                      </p>

                      <p className="text-xs text-gray-500">
                        Laporan
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3">
                      <History
                        size={18}
                        className="text-purple-600"
                      />

                      <p className="mt-2 text-xl font-bold">
                        {selectedUser._count?.histories ?? 0}
                      </p>

                      <p className="text-xs text-gray-500">
                        Riwayat
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Tanggal bergabung
                    </p>

                    <p className="mt-1 text-sm">
                      {formatDate(selectedUser.createdAt)}
                    </p>
                  </div>

                  <Button
                    block
                    onClick={() => {
                      setModalMode("");
                      setSelectedUser(null);
                    }}
                  >
                    Tutup
                  </Button>
                </div>
              ) : (
                /* Form edit dan ubah role */
                <form
                  onSubmit={handleSubmit}
                  className="space-y-4 p-5"
                >
                  {/* Edit nama dan email */}
                  {modalMode === "edit" && (
                    <>
                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Nama pengguna
                        </label>

                        <input
                          required
                          value={form.name}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              name: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Email
                        </label>

                        <input
                          required
                          type="email"
                          value={form.email}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              email: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    </>
                  )}

                  {/* Ubah role */}
                  {modalMode === "role" && (
                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Role pengguna
                      </label>

                      <select
                        value={form.role}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            role: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {roleLabels[role]}
                          </option>
                        ))}
                      </select>

                      <p className="mt-2 text-xs text-gray-500">
                        Perubahan role akan memengaruhi hak akses
                        pengguna saat login berikutnya.
                      </p>
                    </div>
                  )}

                  {/* Error form */}
                  {formError && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                      {Array.isArray(formError)
                        ? formError.join(", ")
                        : formError}
                    </p>
                  )}

                  {/* Tombol aksi */}
                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setModalMode("");
                        setSelectedUser(null);
                      }}
                      disabled={saving}
                    >
                      Batal
                    </Button>

                    <Button
                      type="submit"
                      disabled={saving}
                    >
                      <Save size={16} />

                      {saving
                        ? "Menyimpan..."
                        : "Simpan Perubahan"}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default UserManagement;
