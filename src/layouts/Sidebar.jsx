import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  Bell,
  UserRound,
  Wrench,
  History,
  Users,
  ChartColumn,
  X,
  ShieldCheck,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import { menuByRole } from "../constants/menu";

const iconMap = {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  Bell,
  UserRound,
  Wrench,
  History,
  Users,
  ChartColumn,
};

const roleLabels = {
  MAHASISWA: "Mahasiswa",
  PETUGAS: "Petugas",
  ADMIN: "Administrator",
};

function Sidebar({
  role,
  userName = "Pengguna",
  isOpen,
  onClose,
  onMouseLeave,
  desktop = false,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Ambil role dari akun yang sedang login.
  // Prop role digunakan sebagai cadangan jika user.role belum tersedia.
  const activeRole = user?.role || role || "MAHASISWA";

  // Pastikan menu sesuai dengan role pengguna.
  const items = menuByRole[activeRole] || menuByRole.MAHASISWA;

  const handleLogout = () => {
    onClose?.();
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* MOBILE OVERLAY */}
      {!desktop && isOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        onMouseLeave={desktop ? onMouseLeave : undefined}
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col
          overflow-hidden bg-[#1D4ED8] text-white
          shadow-xl shadow-blue-950/10
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* BRAND DAN NAMA PENGGUNA */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/15 px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center">
              <img
                src="/logo.png"
                alt="Logo SIGAP"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-wide">
                SIGAP
              </h1>

              <p
                className="mt-0.5 max-w-36 truncate text-[11px] font-medium text-blue-100"
                title={userName}
              >
                {userName || user?.name || "Pengguna"}
              </p>
            </div>
          </div>

          {!desktop && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup sidebar"
              className="rounded-lg p-2 text-white transition hover:bg-white/15 lg:hidden"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* MENU LABEL */}
        <div className="px-6 pb-3 pt-7">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100/80">
            Menu Utama
          </p>
        </div>

        {/* MENU ITEMS */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {items.map((item) => {
            const Icon = iconMap[item.icon];

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={onClose}
                title={item.label}
                className={({ isActive }) => `
                  flex items-center gap-3 rounded-xl px-4 py-3.5
                  text-sm font-semibold transition-all duration-200
                  ${
                    isActive
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-blue-50 hover:bg-white/15 hover:text-white"
                  }
                `}
              >
                {Icon && <Icon size={19} className="shrink-0" />}

                <span className="truncate">
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* FOOTER DAN LOGOUT */}
        <div className="shrink-0 border-t border-white/15 p-4">
          <div className="mb-3 rounded-xl border border-white/15 bg-white/10 p-3">
            <div className="flex items-center gap-3">
              <ShieldCheck
                size={20}
                className="shrink-0 text-white"
              />

              <div className="min-w-0">
                <p className="text-xs font-bold">
                  SIGAP System
                </p>

                <p className="mt-0.5 text-[10px] text-blue-100">
                  {roleLabels[activeRole] || activeRole} · Version 1.0
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:border-white/20 hover:bg-white hover:text-red-600"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <p className="mt-3 text-center text-[10px] text-blue-100">
            Sistem Informasi Pengaduan Kampus
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
