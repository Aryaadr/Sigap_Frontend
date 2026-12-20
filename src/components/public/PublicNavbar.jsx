
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  X,
  ChevronDown,
  FileText,
  ClipboardList,
  HelpCircle,
  Info,
  ArrowRight,
  LogIn,
} from "lucide-react";

function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [activeSection, setActiveSection] = useState("beranda");
  const [navbarVisible, setNavbarVisible] = useState(true);

  const navbarRef = useRef(null);
  const hideTimeoutRef = useRef(null);

  // ==========================================
  // TIMER NAVBAR
  // ==========================================

  const clearHideTimer = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  }, []);

  const showNavbar = useCallback(() => {
    clearHideTimer();
    setNavbarVisible(true);
  }, [clearHideTimer]);

  const scheduleHideNavbar = useCallback(() => {
    clearHideTimer();

    // Auto-hide hanya untuk desktop.
    if (window.innerWidth < 1024) return;

    hideTimeoutRef.current = setTimeout(() => {
      setNavbarVisible(false);
      setActiveDropdown(null);
    }, 1000);
  }, [clearHideTimer]);

  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

  // ==========================================
  // NAVBAR MUNCUL KETIKA KURSOR KE ATAS
  // ==========================================

  useEffect(() => {
    const handleMouseMove = (event) => {
      if (event.clientY <= 15) {
        showNavbar();
      }
    };

    document.addEventListener("mousemove", handleMouseMove);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, [showNavbar]);

  // ==========================================
  // DETEKSI KLIK DI LUAR NAVBAR
  // ==========================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        setActiveDropdown(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setActiveDropdown(null);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // ==========================================
  // MENDETEKSI SECTION AKTIF SAAT SCROLL
  // ==========================================

  useEffect(() => {
    const sectionIds = [
      "beranda",
      "tentang",
      "layanan",
      "alur",
      "informasi",
      "faq",
    ];

    const updateActiveSection = () => {
      const scrollPosition = window.scrollY + 160;

      let currentSection = "beranda";

      sectionIds.forEach((id) => {
        const element = document.getElementById(id);

        if (element && element.offsetTop <= scrollPosition) {
          currentSection = id;
        }
      });

      // FAQ aktif ketika pengguna mencapai bagian bawah halaman.
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5
      ) {
        currentSection = "faq";
      }

      setActiveSection(currentSection);
    };

    let animationFrame;

    const handleScroll = () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      animationFrame = requestAnimationFrame(updateActiveSection);
    };

    // Memperbarui section awal setelah halaman siap.
    animationFrame = requestAnimationFrame(updateActiveSection);

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);

      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  // ==========================================
  // NAVIGASI SECTION
  // ==========================================

  const goToSection = (id) => {
    const element = document.getElementById(id);

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      window.history.replaceState(null, "", `/#${id}`);

      setActiveSection(id);
    }

    setActiveDropdown(null);
    setMobileOpen(false);
    clearHideTimer();
  };

  const handleSectionClick = (event, id) => {
    event.preventDefault();
    goToSection(id);
  };

  // ==========================================
  // DROPDOWN
  // ==========================================

  const toggleDropdown = (name) => {
    showNavbar();

    setActiveDropdown((current) =>
      current === name ? null : name
    );
  };

  const closeMenus = () => {
    setActiveDropdown(null);
    setMobileOpen(false);
    clearHideTimer();
  };

  // ==========================================
  // STYLE MENU UTAMA
  // ==========================================

  const getNavClass = (section) => {
    const isActive = activeSection === section;

    return `
      inline-flex items-center justify-center
      rounded-lg px-3 py-2
      text-[13px] font-semibold
      whitespace-nowrap
      transition-all duration-200
      ${
        isActive
          ? "bg-blue-700 text-white shadow-md shadow-blue-700/20"
          : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
      }
    `;
  };

  // ==========================================
  // STYLE TOMBOL DROPDOWN
  // ==========================================

  const getDropdownClass = (name) => {
    const isOpen = activeDropdown === name;

    return `
      flex h-9 w-8 shrink-0 items-center justify-center
      rounded-lg transition-all duration-200
      ${
        isOpen
          ? "bg-blue-700 text-white"
          : "text-slate-500 hover:bg-blue-50 hover:text-blue-700"
      }
    `;
  };

  // ==========================================
  // STYLE SUBMENU
  // ==========================================

  const submenuClass =
    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700";

  // ==========================================
  // FUNGSI LINK SECTION
  // Bukan komponen React di dalam komponen utama.
  // ==========================================

  const renderSectionLink = (id, children, className = "") => (
    <a
      href={`/#${id}`}
      onClick={(event) => handleSectionClick(event, id)}
      className={`${getNavClass(id)} ${className}`}
    >
      {children}
    </a>
  );

  // ==========================================
  // ITEM SUBMENU DESKTOP
  // ==========================================

  const renderSubmenuItem = (
    to,
    Icon,
    title,
    description
  ) => {
    const isSection = to.startsWith("/#");
    const sectionId = isSection ? to.replace("/#", "") : null;

    const content = (
      <>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <Icon size={19} />
        </div>

        <div className="min-w-0">
          <p className="font-bold text-slate-800">{title}</p>

          <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
            {description}
          </p>
        </div>
      </>
    );

    if (isSection) {
      return (
        <a
          key={title}
          href={to}
          onClick={(event) =>
            handleSectionClick(event, sectionId)
          }
          className={submenuClass}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        key={title}
        to={to}
        onClick={closeMenus}
        className={submenuClass}
      >
        {content}
      </Link>
    );
  };

  // ==========================================
  // DROPDOWN DESKTOP
  // ==========================================

  const renderDropdownNavigation = (
    name,
    label,
    children
  ) => {
    const isOpen = activeDropdown === name;

    return (
      <div className="relative flex items-center gap-0.5">
        {renderSectionLink(name, label)}

        <button
          type="button"
          onClick={() => toggleDropdown(name)}
          className={getDropdownClass(name)}
          aria-label={`Buka submenu ${label}`}
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          <ChevronDown
            size={15}
            className={`transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div className="absolute left-0 top-full z-[110] w-72 pt-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-slate-900/10">
              {children}
            </div>
          </div>
        )}
      </div>
    );
  };

  // ==========================================
  // TAMPILAN NAVBAR
  // ==========================================

  return (
    <>
      {/* AREA PEMICU NAVBAR */}
      <div
        onMouseEnter={showNavbar}
        className="fixed left-0 right-0 top-0 z-[99] h-4"
      />

      {/* NAVBAR UTAMA */}
      <header
        ref={navbarRef}
        onMouseEnter={showNavbar}
        onMouseLeave={scheduleHideNavbar}
        className={`
          fixed left-0 right-0 top-0 z-[100] px-3 pt-3
          transition-all duration-500 ease-in-out
          ${
            navbarVisible
              ? "translate-y-0 opacity-100"
              : "-translate-y-full pointer-events-none opacity-0"
          }
        `}
      >
        <nav className="mx-auto max-w-5xl rounded-2xl border border-white/70 bg-white/95 shadow-lg shadow-slate-900/5 backdrop-blur-xl">

          {/* HEADER NAVBAR */}
          <div className="flex h-16 items-center justify-between px-4 lg:px-5">

            {/* LOGO */}
            <Link
              to="/"
              onClick={closeMenus}
              className="flex shrink-0 items-center gap-2.5"
            >
              <img
                src="/logo.png"
                alt="Logo SIGAP"
                className="h-10 w-10 object-contain"
              />

              <div className="leading-tight">
                <p className="text-base font-extrabold tracking-wide text-blue-900">
                  SIGAP
                </p>

                <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Sistem Informasi Pengaduan
                </p>
              </div>
            </Link>

            {/* MENU DESKTOP */}
            <div className="hidden items-center gap-1 lg:flex">

              {renderSectionLink("beranda", "Beranda")}

              {renderSectionLink("tentang", "Tentang")}

              {/* MENU LAYANAN */}
              {renderDropdownNavigation(
                "layanan",
                "Layanan",
                <>
                  {renderSubmenuItem(
                    "/login",
                    FileText,
                    "Buat Pengaduan",
                    "Sampaikan laporan fasilitas kampus"
                  )}

                  {renderSubmenuItem(
                    "/login",
                    ClipboardList,
                    "Pantau Laporan",
                    "Lihat perkembangan pengaduan"
                  )}
                </>
              )}

              {renderSectionLink("alur", "Alur Pengaduan")}

              {/* MENU INFORMASI */}
              {renderDropdownNavigation(
                "informasi",
                "Informasi",
                <>
                  {renderSubmenuItem(
                    "/#informasi",
                    Info,
                    "Informasi SIGAP",
                    "Kenali layanan pengaduan kampus"
                  )}

                  {renderSubmenuItem(
                    "/login",
                    LogIn,
                    "Akses SIGAP",
                    "Masuk ke portal pengaduan kampus"
                  )}

                  {renderSubmenuItem(
                    "/#faq",
                    HelpCircle,
                    "Pusat Bantuan",
                    "Temukan jawaban pertanyaan umum"
                  )}
                </>
              )}

              {renderSectionLink("faq", "FAQ")}
            </div>

            {/* LOGIN DESKTOP */}
            <div className="hidden lg:block">
              <Link
                to="/login"
                onClick={closeMenus}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-xs font-bold text-white shadow-md shadow-blue-700/20 transition hover:-translate-y-0.5 hover:bg-blue-800"
              >
                Masuk Portal
                <ArrowRight size={15} />
              </Link>
            </div>

            {/* TOMBOL MOBILE */}
            <button
              type="button"
              onClick={() => {
                showNavbar();
                setMobileOpen((current) => !current);
                setActiveDropdown(null);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-800 transition hover:bg-blue-100 lg:hidden"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {/* MENU MOBILE */}
          {mobileOpen && (
            <div className="border-t border-slate-100 px-4 pb-4 pt-3 lg:hidden">
              <div className="flex flex-col gap-1">

                {renderSectionLink(
                  "beranda",
                  "Beranda",
                  "w-full justify-start"
                )}

                {renderSectionLink(
                  "tentang",
                  "Tentang",
                  "w-full justify-start"
                )}

                {/* LAYANAN MOBILE */}
                <div>
                  <div className="flex items-center gap-1">
                    {renderSectionLink(
                      "layanan",
                      "Layanan",
                      "flex-1 justify-start"
                    )}

                    <button
                      type="button"
                      onClick={() => toggleDropdown("layanan")}
                      className={getDropdownClass("layanan")}
                      aria-expanded={activeDropdown === "layanan"}
                    >
                      <ChevronDown
                        size={16}
                        className={`transition-transform ${
                          activeDropdown === "layanan"
                            ? "rotate-180"
                            : ""
                        }`}
                      />
                    </button>
                  </div>

                  {activeDropdown === "layanan" && (
                    <div className="ml-3 mt-2 flex flex-col gap-1 border-l-2 border-blue-100 pl-3">
                      <Link
                        to="/login"
                        onClick={closeMenus}
                        className={submenuClass}
                      >
                        <FileText size={18} />
                        <span className="font-semibold">
                          Buat Pengaduan
                        </span>
                      </Link>

                      <Link
                        to="/login"
                        onClick={closeMenus}
                        className={submenuClass}
                      >
                        <ClipboardList size={18} />
                        <span className="font-semibold">
                          Pantau Laporan
                        </span>
                      </Link>
                    </div>
                  )}
                </div>

                {renderSectionLink(
                  "alur",
                  "Alur Pengaduan",
                  "w-full justify-start"
                )}

                {/* INFORMASI MOBILE */}
                <div>
                  <div className="flex items-center gap-1">
                    {renderSectionLink(
                      "informasi",
                      "Informasi",
                      "flex-1 justify-start"
                    )}

                    <button
                      type="button"
                      onClick={() => toggleDropdown("informasi")}
                      className={getDropdownClass("informasi")}
                      aria-expanded={activeDropdown === "informasi"}
                    >
                      <ChevronDown
                        size={16}
                        className={`transition-transform ${
                          activeDropdown === "informasi"
                            ? "rotate-180"
                            : ""
                        }`}
                      />
                    </button>
                  </div>

                  {activeDropdown === "informasi" && (
                    <div className="ml-3 mt-2 flex flex-col gap-1 border-l-2 border-blue-100 pl-3">

                      <a
                        href="/#informasi"
                        onClick={(event) =>
                          handleSectionClick(event, "informasi")
                        }
                        className={submenuClass}
                      >
                        <Info size={18} />
                        <span className="font-semibold">
                          Informasi SIGAP
                        </span>
                      </a>

                      <Link
                        to="/login"
                        onClick={closeMenus}
                        className={submenuClass}
                      >
                        <LogIn size={18} />
                        <span className="font-semibold">
                          Akses SIGAP
                        </span>
                      </Link>

                      <a
                        href="/#faq"
                        onClick={(event) =>
                          handleSectionClick(event, "faq")
                        }
                        className={submenuClass}
                      >
                        <HelpCircle size={18} />
                        <span className="font-semibold">
                          Pusat Bantuan
                        </span>
                      </a>
                    </div>
                  )}
                </div>

                {renderSectionLink(
                  "faq",
                  "FAQ",
                  "w-full justify-start"
                )}

                {/* LOGIN MOBILE */}
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <Link
                    to="/login"
                    onClick={closeMenus}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 text-sm font-bold text-white shadow-md shadow-blue-700/20 transition hover:bg-blue-800"
                  >
                    Masuk Portal
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>
    </>
  );
}

export default PublicNavbar;
