export const menuByRole = {
  MAHASISWA: [
    {
      label: "Dashboard",
      path: "/mahasiswa/dashboard",
      icon: "LayoutDashboard",
    },
    {
      label: "Buat Laporan",
      path: "/mahasiswa/laporan/buat",
      icon: "FilePlus",
    },
    {
      label: "Laporan Saya",
      path: "/mahasiswa/laporan",
      icon: "ClipboardList",
    },
    { label: "Notifikasi", path: "/mahasiswa/notifikasi", icon: "Bell" },
    { label: "Profil Saya", path: "/mahasiswa/profil", icon: "UserRound" },
  ],

  PETUGAS: [
    { label: "Dashboard", path: "/petugas/dashboard", icon: "LayoutDashboard" },
    { label: "Proses Perbaikan", path: "/petugas/laporan", icon: "Wrench" },
    { label: "Riwayat Perbaikan", path: "/petugas/riwayat", icon: "History" },
    { label: "Notifikasi", path: "/petugas/notifikasi", icon: "Bell" },
    { label: "Profil Saya", path: "/petugas/profil", icon: "UserRound" },
  ],

  ADMIN: [
    { label: "Dashboard", path: "/admin/dashboard", icon: "LayoutDashboard" },
    { label: "Kelola Laporan", path: "/admin/laporan", icon: "ClipboardList" },
    { label: "Kelola Pengguna", path: "/admin/pengguna", icon: "Users" },
    {
      label: "Statistik Laporan",
      path: "/admin/statistik",
      icon: "ChartColumn",
    },
    { label: "Notifikasi", path: "/admin/notifikasi", icon: "Bell" },
    { label: "Profil Saya", path: "/admin/profil", icon: "UserRound" },
  ],
};
