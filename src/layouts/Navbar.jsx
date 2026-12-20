
import { Menu, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Navbar({ role, onMenuClick }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu"
          className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 lg:hidden"
        >
          <Menu size={20} />
        </button>

        {/* BRAND */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="hidden h-10 w-10 shrink-0 items-center justify-center sm:flex">
            <img
              src="/logo.png"
              alt="Logo SIGAP"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-extrabold tracking-wide text-slate-900 sm:text-base">
              SIGAP
            </h2>

            <p className="hidden truncate text-[11px] text-slate-500 sm:block">
              Sistem Informasi Pengaduan Fasilitas Kampus
            </p>
          </div>
        </div>
      </div>

      {/* NOTIFICATION */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(`/${role.toLowerCase()}/notifikasi`)}
          title="Notifikasi"
          aria-label="Notifikasi"
          className="rounded-xl p-2.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <Bell size={20} />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
