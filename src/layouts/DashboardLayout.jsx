
import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function DashboardLayout({
  role = "MAHASISWA",
  userName = "Pengguna",
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* PEMICU SIDEBAR DESKTOP */}
      {!sidebarHovered && (
        <button
          type="button"
          aria-label="Tampilkan menu navigasi"
          onMouseEnter={() => setSidebarHovered(true)}
          onClick={() => setSidebarHovered(true)}
          className="fixed left-0 top-0 z-[60] hidden h-screen w-3 cursor-pointer bg-transparent lg:block"
        />
      )}

      {/* DESKTOP SIDEBAR */}
      <div className="hidden lg:block">
        <Sidebar
          role={role}
          userName={userName}
          isOpen={sidebarHovered}
          onClose={() => setSidebarHovered(false)}
          onMouseLeave={() => setSidebarHovered(false)}
          desktop
        />
      </div>

      {/* MOBILE SIDEBAR */}
      <div className="lg:hidden">
        <Sidebar
          role={role}
          userName={userName}
          isOpen={sidebarOpen}
          onClose={closeSidebar}
        />
      </div>

      {/* MAIN CONTENT */}
      <div
        className={`min-h-screen transition-[margin] duration-300 ease-in-out ${
          sidebarHovered ? "lg:ml-64" : "lg:ml-0"
        }`}
      >
        <Navbar
          role={role}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="min-h-[calc(100vh-64px)] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>
      </div>

      {/* PEMICU TAMBAHAN SIDEBAR */}
      {!sidebarHovered && (
        <button
          type="button"
          aria-label="Buka navigasi"
          onMouseEnter={() => setSidebarHovered(true)}
          onClick={() => setSidebarHovered(true)}
          className="fixed left-0 top-1/2 z-[55] hidden h-20 w-3 -translate-y-1/2 rounded-r-md bg-blue-700/20 transition hover:w-4 hover:bg-blue-700 lg:block"
        >
          <span className="sr-only">Buka menu</span>
        </button>
      )}
    </div>
  );
}

export default DashboardLayout;
