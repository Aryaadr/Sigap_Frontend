
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import Button from "../../components/ui/Button";

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const animation = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.55, ease: "easeOut" },
      };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const user = await login(email, password);

      const dashboardByRole = {
        MAHASISWA: "/mahasiswa/dashboard",
        PETUGAS: "/petugas/dashboard",
        ADMIN: "/admin/dashboard",
      };

      navigate(dashboardByRole[user.role] || "/login");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login gagal. Periksa email dan password."
      );
    }
  };

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-[30%_70%]">

      {/* LEFT PANEL */}
      <section className="relative hidden min-h-screen overflow-hidden bg-[#1D4ED8] px-10 py-12 text-white lg:flex lg:flex-col xl:px-12">

        {/* Abstract decorations */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-28 h-[420px] w-[420px] rounded-full border border-white/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-12 h-[290px] w-[290px] rounded-full border border-white/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-28 h-[390px] w-[390px] rounded-full border border-white/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-28 right-16 h-28 w-28 rotate-12 rounded-3xl border border-white/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-16 top-[43%] h-14 w-14 rotate-45 rounded-xl border border-white/10"
        />

        {/* Brand */}
        <motion.div
          {...animation}
          className="relative z-10 flex items-center gap-3"
        >
          <img
            src="/logo.png"
            alt="Logo SIGAP"
            className="h-12 w-12 object-contain"
          />

          <div>
            <h1 className="text-2xl font-extrabold tracking-[0.12em]">
              SIGAP
            </h1>

            <p className="text-xs font-medium tracking-wide text-blue-100">
              Sistem Informasi Pengaduan
            </p>
          </div>
        </motion.div>

        {/* Main message - vertically centered */}
        <div className="relative z-10 flex flex-1 items-center">
          <motion.div
            {...animation}
            className="w-full max-w-md"
          >
            <div className="mb-5 h-1 w-12 rounded-full bg-white/80" />

            <h2 className="text-4xl font-bold leading-[1.2] tracking-tight xl:text-[42px]">
              Kampus Lebih Baik,
              <br />
              Bersama SIGAP.
            </h2>

            <p className="mt-6 max-w-sm text-base leading-7 text-blue-100">
              Sampaikan laporan fasilitas kampus dengan lebih mudah.
            </p>
          </motion.div>
        </div>
      </section>

      {/* RIGHT PANEL */}
      <section className="relative flex min-h-screen flex-col bg-white px-6 py-7 sm:px-10 lg:px-12">

        {/* Mobile brand */}
        <div className="flex items-center gap-3 lg:hidden">
          <img
            src="/logo.png"
            alt="Logo SIGAP"
            className="h-10 w-10 object-contain"
          />

          <div>
            <p className="text-lg font-extrabold tracking-[0.12em] text-[#1D4ED8]">
              SIGAP
            </p>

            <p className="text-[11px] font-medium text-slate-500">
              Sistem Informasi Pengaduan
            </p>
          </div>
        </div>

        {/* Back button */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="group inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-colors duration-200 hover:bg-blue-50 hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-1"
            />
            Kembali
          </button>
        </div>

        {/* Login form */}
        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            {...animation}
            className="w-full max-w-[360px]"
          >
            <div className="mb-9">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#1D4ED8]">
                SIGAP
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Selamat Datang
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Masuk ke akun SIGAP Anda untuk melanjutkan.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email
                </label>

                <div className="group relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#1D4ED8]"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="username"
                    placeholder="Masukkan email Anda"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1D4ED8] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="group relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#1D4ED8]"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Masukkan password Anda"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-12 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1D4ED8] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-600"
                >
                  {error}
                </div>
              )}

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-blue-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Memproses..." : "Masuk"}

                {!loading && (
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                )}
              </Button>
            </form>
          </motion.div>
        </div>

        {/* Single footer */}
        <footer className="pt-5 text-center text-xs text-slate-400">
          © 2026 SIGAP — Sistem Informasi Pengaduan
        </footer>
      </section>
    </main>
  );
}

export default Login;
