
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  CircleHelp,
  Building2,
  Droplets,
  FileText,
  HelpCircle,
  MapPin,
  MessageCircle,
  Monitor,
  Search,
  ShieldCheck,
  Users,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";
import PublicNavbar from "../../components/public/PublicNavbar";

const campusAddress =
  "Jl. Soekarno Hatta, RT.7/RW.7, Tlogosari Kulon, Kecamatan Pedurungan, Kota Semarang, Jawa Tengah 50196";

const campusMapUrl =
  "https://www.google.com/maps/search/?api=1&query=Universitas+Semarang+Jl.+Soekarno+Hatta+Semarang";

const campusMapEmbedUrl =
  "https://maps.google.com/maps?q=Universitas%20Semarang%20Jl.%20Soekarno%20Hatta%20Semarang&t=&z=16&ie=UTF8&iwloc=&output=embed";

const services = [
  {
    number: "01",
    icon: FileText,
    title: "Buat pengaduan",
    description:
      "Sampaikan kendala atau kerusakan fasilitas kampus melalui formulir laporan yang tersedia.",
    action: "Mulai membuat laporan",
  },
  {
    number: "02",
    icon: ClipboardCheck,
    title: "Pantau laporan",
    description:
      "Lihat informasi perkembangan laporan yang telah kamu kirim melalui akun SIGAP.",
    action: "Lihat laporan",
  },
  {
    number: "03",
    icon: MessageCircle,
    title: "Informasi penanganan",
    description:
      "Ikuti informasi status dan tindak lanjut laporan melalui sistem secara lebih terstruktur.",
    action: "Akses informasi",
  },
];

const facilities = [
  {
    icon: Building2,
    title: "Gedung dan ruangan",
    description: "Ruang kelas, laboratorium, toilet, dan area gedung.",
  },
  {
    icon: Zap,
    title: "Kelistrikan",
    description: "Lampu, stopkontak, sakelar, dan instalasi listrik.",
  },
  {
    icon: Droplets,
    title: "Air dan sanitasi",
    description: "Saluran air, keran, wastafel, dan fasilitas sanitasi.",
  },
  {
    icon: Wifi,
    title: "Jaringan internet",
    description: "Wi-Fi kampus dan konektivitas jaringan.",
  },
  {
    icon: Monitor,
    title: "Peralatan elektronik",
    description: "Komputer, proyektor, dan perangkat pendukung.",
  },
  {
    icon: Wrench,
    title: "Fasilitas umum",
    description: "Perabot, kebersihan, dan fasilitas pendukung lainnya.",
  },
];

const processSteps = [
  {
    number: "01",
    title: "Masuk ke SIGAP",
    description:
      "Gunakan akun yang telah terdaftar untuk mengakses layanan pengaduan.",
  },
  {
    number: "02",
    title: "Pilih kategori",
    description:
      "Tentukan jenis fasilitas atau kendala yang ingin kamu laporkan.",
  },
  {
    number: "03",
    title: "Lengkapi laporan",
    description:
      "Tuliskan deskripsi kendala dan lokasi kejadian secara jelas.",
  },
  {
    number: "04",
    title: "Kirim laporan",
    description:
      "Periksa kembali informasi sebelum mengirimkan laporan.",
  },
  {
    number: "05",
    title: "Proses penanganan",
    description:
      "Laporan dapat ditinjau dan ditindaklanjuti oleh petugas terkait.",
  },
  {
    number: "06",
    title: "Pantau perkembangan",
    description:
      "Periksa informasi status laporan melalui akun SIGAP.",
  },
];

const audiences = [
  {
    number: "01",
    title: "Mahasiswa",
    description:
      "Laporkan kendala fasilitas yang ditemukan selama kegiatan perkuliahan.",
  },
  {
    number: "02",
    title: "Dosen",
    description:
      "Sampaikan kendala fasilitas yang mendukung kegiatan belajar mengajar.",
  },
  {
    number: "03",
    title: "Tenaga kependidikan",
    description:
      "Sampaikan kebutuhan perbaikan fasilitas di lingkungan kampus.",
  },
];

const preparationItems = [
  "Tentukan lokasi fasilitas yang mengalami kendala.",
  "Jelaskan kondisi atau kerusakan secara spesifik.",
  "Sertakan foto pendukung jika tersedia.",
  "Gunakan informasi yang benar dan dapat dipertanggungjawabkan.",
];

const faqs = [
  {
    question: "Apa itu SIGAP?",
    answer:
      "SIGAP merupakan layanan pengaduan fasilitas kampus yang dirancang untuk membantu sivitas akademika menyampaikan laporan mengenai kendala fasilitas dan memantau informasi penanganannya.",
  },
  {
    question: "Siapa saja yang dapat menggunakan SIGAP?",
    answer:
      "SIGAP ditujukan untuk sivitas akademika yang memiliki akses akun sesuai ketentuan pengelolaan sistem, termasuk mahasiswa, dosen, dan tenaga kependidikan.",
  },
  {
    question: "Bagaimana cara membuat laporan?",
    answer:
      "Masuk ke sistem menggunakan akun, pilih kategori fasilitas, lengkapi informasi laporan, tambahkan bukti pendukung jika tersedia, kemudian kirim laporan.",
  },
  {
    question: "Apakah saya dapat memantau laporan?",
    answer:
      "Pengguna dapat melihat informasi perkembangan laporan melalui halaman laporan pada akun SIGAP.",
  },
  {
    question: "Laporan seperti apa yang dapat disampaikan?",
    answer:
      "Laporan dapat berkaitan dengan fasilitas gedung, kelistrikan, air dan sanitasi, jaringan internet, peralatan elektronik, serta fasilitas umum kampus.",
  },
  {
    question: "Apakah laporan harus disertai foto?",
    answer:
      "Foto pendukung dapat membantu memperjelas kondisi fasilitas yang dilaporkan. Pastikan informasi utama seperti lokasi dan deskripsi kendala tetap ditulis dengan jelas.",
  },
  {
    question: "Bagaimana jika saya salah mengisi laporan?",
    answer:
      "Periksa kembali informasi sebelum mengirimkan laporan. Jika laporan sudah terkirim dan terdapat kekeliruan, gunakan informasi atau mekanisme yang tersedia pada sistem untuk menindaklanjutinya.",
  },
  {
    question: "Di mana lokasi Universitas Semarang?",
    answer:
      "Universitas Semarang berlokasi di Jl. Soekarno Hatta, Tlogosari Kulon, Kecamatan Pedurungan, Kota Semarang, Jawa Tengah 50196.",
  },
];

function Reveal({ children, className = "", delay = 0 }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.65,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

function SectionEyebrow({ children, light = false }) {
  return (
    <div
      className={`mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] ${
        light ? "text-blue-200" : "text-blue-700"
      }`}
    >
      <span
        className={`h-px w-8 ${
          light ? "bg-blue-300" : "bg-blue-700"
        }`}
      />
      {children}
    </div>
  );
}

function SectionTitle({
  eyebrow,
  title,
  description,
  centered = false,
}) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <SectionEyebrow>{eyebrow}</SectionEyebrow>}
      <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-[2.8rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-5 text-base leading-8 text-slate-600">
          {description}
        </p>
      )}
    </div>
  );
}

function PrimaryLink({ to = "/login", children, className = "" }) {
  return (
    <Link
      to={to}
      className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition duration-200 hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200 ${className}`}
    >
      {children}
      <ArrowUpRight
        size={17}
        className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

function SecondaryLink({ to = "#tentang", children, light = false }) {
  return (
    <a
      href={to}
      className={`group inline-flex min-h-12 items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
        light
          ? "text-white hover:bg-white/10"
          : "text-slate-700 hover:bg-slate-100"
      }`}
    >
      {children}
      <ArrowRight
        size={16}
        className="transition-transform group-hover:translate-x-1"
      />
    </a>
  );
}

function LandingPage() {
  const [activeFaq, setActiveFaq] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen overflow-hidden bg-white font-sans text-slate-900">
      <PublicNavbar />

      <main>
        {/* HERO */}
        <section
          id="beranda"
          className="relative isolate min-h-[680px] overflow-hidden bg-[#071a35] text-white"
        >
          <div className="absolute inset-0 -z-20">
            <img
              src="/Kampus.jpg"
              alt="Lingkungan kampus Universitas Semarang"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06152c]/95 via-[#071a35]/85 to-[#071a35]/35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06152c]/65 via-transparent to-[#06152c]/15" />

          <div className="mx-auto grid min-h-[680px] max-w-7xl items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[1.12fr_0.88fr] lg:px-12">
            <div className="max-w-2xl">
              <Reveal>
                <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  LAYANAN PENGADUAN FASILITAS KAMPUS
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <h1 className="max-w-3xl text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[4.25rem]">
                  Fasilitas kampus lebih baik,{" "}
                  <span className="text-blue-300">
                    dimulai dari kepedulian kita.
                  </span>
                </h1>
              </Reveal>

              <Reveal delay={0.16}>
                <p className="mt-7 max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
                  SIGAP membantu sivitas akademika menyampaikan pengaduan
                  fasilitas kampus dan mengikuti informasi penanganannya
                  melalui satu layanan.
                </p>
              </Reveal>

              <Reveal delay={0.24}>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <PrimaryLink>Mulai buat pengaduan</PrimaryLink>
                  <SecondaryLink light>Kenali SIGAP</SecondaryLink>
                </div>
              </Reveal>

              <Reveal delay={0.32}>
                <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/20 pt-6 text-sm text-slate-300">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={17} className="text-blue-300" />
                    Layanan terintegrasi
                  </div>
                  <div className="flex items-center gap-2">
                    <ClipboardCheck size={17} className="text-blue-300" />
                    Informasi laporan
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={17} className="text-blue-300" />
                    Untuk sivitas akademika
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.2} className="hidden lg:block">
              <div className="relative ml-auto max-w-[440px]">
                <div className="absolute -right-5 -top-5 h-32 w-32 border-r border-t border-blue-300/50" />
                <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-white p-7 text-slate-900 shadow-2xl shadow-black/20">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                        SIGAP
                      </p>
                      <h2 className="mt-1 text-xl font-bold">
                        Pusat layanan kampus
                      </h2>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <ClipboardList size={22} />
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-slate-500">
                    Pilih layanan yang ingin kamu akses.
                  </p>

                  <div className="mt-5 space-y-3">
                    <Link
                      to="/login"
                      className="group flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/60"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                        <FileText size={21} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900">
                          Buat pengaduan
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Sampaikan kendala fasilitas
                        </p>
                      </div>
                      <ArrowUpRight
                        size={18}
                        className="text-slate-400 transition group-hover:text-blue-700"
                      />
                    </Link>

                    <Link
                      to="/login"
                      className="group flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/60"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Search size={21} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900">
                          Pantau laporan
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Periksa informasi perkembangan
                        </p>
                      </div>
                      <ArrowUpRight
                        size={18}
                        className="text-slate-400 transition group-hover:text-blue-700"
                      />
                    </Link>
                  </div>

                  <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <div className="flex items-start gap-3">
                      <ShieldCheck
                        size={19}
                        className="mt-0.5 shrink-0 text-blue-700"
                      />
                      <p className="text-xs leading-5 text-slate-600">
                        Gunakan akun yang telah terdaftar untuk mengakses
                        layanan SIGAP.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-5 -left-5 -z-10 h-28 w-28 bg-blue-500/30 blur-2xl" />
              </div>
            </Reveal>
          </div>

          <a
            href="#tentang"
            className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs font-medium text-white/70 transition hover:text-white md:flex"
          >
            Gulir untuk mengenal SIGAP
            <ArrowDown size={15} />
          </a>
        </section>

        {/* INTRODUCTION */}
        <section id="tentang" className="scroll-mt-24 bg-white py-24 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-24 lg:px-12">
            <Reveal className="relative">
              <div className="relative overflow-hidden rounded-2xl">
                <img
                  src="/Gerbang.jpg"
                  alt="Gerbang Universitas Semarang"
                  className="h-[390px] w-full object-cover sm:h-[470px]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071a35]/55 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 text-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
                    UNIVERSITAS SEMARANG
                  </p>
                  <p className="mt-2 text-xl font-semibold">
                    Lingkungan kampus yang lebih baik
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-5 -right-4 -z-10 h-32 w-32 border-b-2 border-r-2 border-blue-700/30" />
            </Reveal>

            <div>
              <Reveal>
                <SectionTitle
                  eyebrow="Mengenal SIGAP"
                  title="Satu ruang untuk menyampaikan kepedulian."
                  description="Kondisi fasilitas kampus berpengaruh terhadap kenyamanan berbagai aktivitas. Karena itu, diperlukan saluran komunikasi yang membantu pengguna menyampaikan kendala secara lebih terarah."
                />
              </Reveal>

              <Reveal delay={0.1}>
                <p className="mt-5 text-base leading-8 text-slate-600">
                  SIGAP hadir sebagai sarana pengaduan fasilitas kampus.
                  Melalui sistem ini, laporan dapat disampaikan dengan
                  informasi yang lebih terstruktur dan perkembangan
                  penanganannya dapat dipantau melalui akun pengguna.
                </p>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="mt-9 border-l-2 border-blue-700 pl-5">
                  <p className="text-lg font-semibold leading-8 text-slate-900">
                    Bukan hanya menyampaikan masalah, tetapi ikut
                    berkontribusi menjaga lingkungan kampus.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.24}>
                <Link
                  to="/login"
                  className="mt-9 inline-flex items-center gap-3 text-sm font-bold text-blue-700 transition hover:gap-4"
                >
                  Akses layanan SIGAP
                  <ArrowRight size={17} />
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section id="layanan" className="scroll-mt-24 bg-slate-50 py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <Reveal>
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <SectionTitle
                  eyebrow="Layanan utama"
                  title="Apa yang bisa dilakukan melalui SIGAP?"
                  description="Fokus pada kebutuhan utama pengguna: menyampaikan laporan, melihat perkembangannya, dan memperoleh informasi penanganan."
                />
                <Link
                  to="/login"
                  className="inline-flex shrink-0 items-center gap-2 pb-2 text-sm font-bold text-blue-700 transition hover:gap-3"
                >
                  Masuk ke SIGAP
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </Reveal>

            <div className="mt-14 grid gap-0 border-y border-slate-200 md:grid-cols-3 md:divide-x md:divide-slate-200">
              {services.map((service, index) => {
                const Icon = service.icon;

                return (
                  <Reveal key={service.number} delay={index * 0.08}>
                    <article className="group h-full px-5 py-9 transition hover:bg-white sm:px-7 md:py-10">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold tabular-nums text-blue-700">
                          {service.number}
                        </span>
                        <Icon
                          size={25}
                          strokeWidth={1.7}
                          className="text-slate-400 transition group-hover:text-blue-700"
                        />
                      </div>
                      <h3 className="mt-9 text-xl font-bold text-slate-900">
                        {service.title}
                      </h3>
                      <p className="mt-4 min-h-[78px] text-sm leading-7 text-slate-600">
                        {service.description}
                      </p>
                      <Link
                        to="/login"
                        className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-blue-700 transition group-hover:gap-3"
                      >
                        {service.action}
                        <ArrowRight size={16} />
                      </Link>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* FACILITIES */}
        <section
          id="kategori"
          className="scroll-mt-24 bg-white py-24 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
              <Reveal>
                <SectionTitle
                  eyebrow="Ruang lingkup laporan"
                  title="Berbagai fasilitas yang dapat menjadi perhatian."
                  description="Pilih kategori yang paling sesuai dengan kondisi fasilitas yang ditemukan agar informasi laporan lebih mudah dipahami."
                />
                <div className="mt-8">
                  <PrimaryLink>Laporkan kendala</PrimaryLink>
                </div>
              </Reveal>

              <div className="grid gap-x-8 sm:grid-cols-2">
                {facilities.map((facility, index) => {
                  const Icon = facility.icon;

                  return (
                    <Reveal key={facility.title} delay={index * 0.05}>
                      <div className="flex gap-4 border-b border-slate-200 py-6">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          <Icon size={21} strokeWidth={1.8} />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900">
                            {facility.title}
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-slate-500">
                            {facility.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* PROCESS */}
        <section
          id="alur"
          className="scroll-mt-24 bg-[#081b36] py-24 text-white sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <Reveal>
              <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
                <div>
                  <SectionEyebrow light>Alur pengaduan</SectionEyebrow>
                  <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.8rem]">
                    Dari laporan hingga informasi penanganan.
                  </h2>
                </div>
                <p className="max-w-xl text-sm leading-8 text-slate-300 lg:justify-self-end">
                  Proses pengaduan disusun dalam tahapan yang mudah dipahami.
                  Lengkapi informasi sejak awal agar laporan dapat ditinjau
                  dengan lebih jelas.
                </p>
              </div>
            </Reveal>

            <div className="mt-16 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {processSteps.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.06}>
                  <article className="relative border-t border-white/20 pt-6">
                    <div className="flex items-start justify-between">
                      <span className="text-4xl font-light tracking-tight text-blue-300">
                        {step.number}
                      </span>
                      {index === 5 && (
                        <CheckCircle2
                          size={22}
                          className="text-emerald-300"
                        />
                      )}
                    </div>
                    <h3 className="mt-7 text-lg font-bold">{step.title}</h3>
                    <p className="mt-3 max-w-sm text-sm leading-7 text-slate-300">
                      {step.description}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.2}>
              <div className="mt-16 flex flex-col justify-between gap-6 border-t border-white/15 pt-8 sm:flex-row sm:items-center">
                <p className="max-w-xl text-sm leading-7 text-slate-300">
                  Pastikan laporan berisi informasi yang jelas dan sesuai
                  dengan kondisi sebenarnya.
                </p>
                <PrimaryLink className="shrink-0">
                  Mulai pengaduan
                </PrimaryLink>
              </div>
            </Reveal>
          </div>
        </section>

        {/* PREPARATION GUIDE */}
        <section className="bg-slate-50 py-24 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:px-12">
            <Reveal>
              <SectionTitle
                eyebrow="Sebelum membuat laporan"
                title="Laporan yang jelas membantu proses peninjauan."
                description="Luangkan waktu sejenak untuk menyiapkan informasi. Detail yang tepat membantu menjelaskan kondisi fasilitas yang ingin disampaikan."
              />

              <div className="mt-9 space-y-5">
                {preparationItems.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <Check size={14} strokeWidth={2.5} />
                    </span>
                    <p className="text-sm leading-7 text-slate-700">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="relative overflow-hidden rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-200 sm:p-10">
                <div className="flex items-center justify-between border-b border-slate-100 pb-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                      Panduan singkat
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-slate-900">
                      Susun laporan
                    </h3>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <ClipboardList size={24} />
                  </div>
                </div>

                <div className="mt-7 space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Lokasi
                    </p>
                    <p className="mt-2 font-semibold text-slate-800">
                      Sebutkan gedung, lantai, atau ruangan.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Deskripsi
                    </p>
                    <p className="mt-2 font-semibold text-slate-800">
                      Jelaskan kendala dan kondisi yang ditemukan.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Bukti pendukung
                    </p>
                    <p className="mt-2 font-semibold text-slate-800">
                      Tambahkan foto jika tersedia dan relevan.
                    </p>
                  </div>
                </div>

                <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="flex gap-3">
                    <ShieldCheck
                      size={20}
                      className="mt-0.5 shrink-0 text-blue-700"
                    />
                    <p className="text-xs leading-6 text-blue-900">
                      Sampaikan laporan secara objektif. Hindari memasukkan
                      data pribadi yang tidak diperlukan.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* USERS */}
        <section className="bg-white py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <Reveal>
              <SectionTitle
                eyebrow="Pengguna layanan"
                title="Kepedulian seluruh sivitas akademika."
                description="Lingkungan kampus merupakan tanggung jawab bersama. SIGAP menjadi salah satu sarana untuk menyampaikan kondisi fasilitas yang perlu diperhatikan."
              />
            </Reveal>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {audiences.map((audience, index) => (
                <Reveal key={audience.number} delay={index * 0.08}>
                  <article className="border-t-2 border-slate-200 pt-6 transition hover:border-blue-700">
                    <span className="text-sm font-bold text-blue-700">
                      {audience.number}
                    </span>
                    <h3 className="mt-5 text-xl font-bold text-slate-900">
                      {audience.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {audience.description}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* INFORMATION CENTER */}
        <section
          id="informasi"
          className="scroll-mt-24 bg-slate-50 py-24 sm:py-28"
        >
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-12">
            <Reveal className="order-2 lg:order-1">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src="/Gelora.jpg"
                  alt="Area dan fasilitas Universitas Semarang"
                  className="h-[330px] w-full object-cover sm:h-[420px]"
                  loading="lazy"
                />
              </div>
            </Reveal>

            <div className="order-1 lg:order-2">
              <Reveal>
                <SectionTitle
                  eyebrow="Pusat informasi"
                  title="Butuh bantuan sebelum menggunakan SIGAP?"
                  description="Temukan informasi dasar mengenai layanan, panduan pengaduan, dan hal-hal yang perlu diperhatikan sebelum mengirim laporan."
                />
              </Reveal>

              <div className="mt-9 divide-y divide-slate-200 border-y border-slate-200">
                <Reveal>
                  <Link
                    to="/login"
                    className="group flex items-center gap-4 py-5"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 ring-1 ring-slate-200">
                      <FileText size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900">
                        Panduan pengaduan
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Akses sistem untuk memulai laporan.
                      </p>
                    </div>
                    <ArrowUpRight
                      size={19}
                      className="text-slate-400 transition group-hover:text-blue-700"
                    />
                  </Link>
                </Reveal>

                <Reveal delay={0.06}>
                  <a href="#faq" className="group flex items-center gap-4 py-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 ring-1 ring-slate-200">
                      <CircleHelp size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900">
                        Pertanyaan umum
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Temukan jawaban seputar SIGAP.
                      </p>
                    </div>
                    <ArrowUpRight
                      size={19}
                      className="text-slate-400 transition group-hover:text-blue-700"
                    />
                  </a>
                </Reveal>

                <Reveal delay={0.12}>
                  <a
                    href="#lokasi"
                    className="group flex items-center gap-4 py-5"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 ring-1 ring-slate-200">
                      <MapPin size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900">
                        Lokasi kampus
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Lihat alamat Universitas Semarang.
                      </p>
                    </div>
                    <ArrowUpRight
                      size={19}
                      className="text-slate-400 transition group-hover:text-blue-700"
                    />
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 bg-white py-24 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20 lg:px-12">
            <Reveal>
              <SectionEyebrow>FAQ</SectionEyebrow>
              <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                Pertanyaan yang sering diajukan.
              </h2>
              <p className="mt-5 text-sm leading-7 text-slate-600">
                Masih memiliki pertanyaan tentang penggunaan SIGAP? Temukan
                informasi dasarnya di sini.
              </p>
              <div className="mt-8 rounded-xl bg-slate-50 p-5">
                <div className="flex items-start gap-3">
                  <HelpCircle
                    size={21}
                    className="mt-0.5 shrink-0 text-blue-700"
                  />
                  <div>
                    <p className="font-semibold text-slate-900">
                      Belum menemukan jawaban?
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Masuk ke layanan SIGAP untuk melihat akses dan informasi
                      yang tersedia pada akun.
                    </p>
                    <Link
                      to="/login"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-700"
                    >
                      Masuk ke SIGAP
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="border-t border-slate-200">
              {faqs.map((faq, index) => {
                const isOpen = activeFaq === index;
                const answerId = `faq-answer-${index}`;

                return (
                  <div
                    key={faq.question}
                    className="border-b border-slate-200"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() => setActiveFaq(isOpen ? -1 : index)}
                      className="flex w-full items-center justify-between gap-5 py-5 text-left"
                    >
                      <span className="text-sm font-semibold leading-7 text-slate-900 sm:text-base">
                        {faq.question}
                      </span>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                          isOpen
                            ? "bg-blue-700 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <ChevronDown
                          size={17}
                          className={`transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    <motion.div
                      id={answerId}
                      initial={false}
                      animate={{
                        height: isOpen ? "auto" : 0,
                        opacity: isOpen ? 1 : 0,
                      }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.25,
                      }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-6 pr-10 text-sm leading-7 text-slate-600">
                        {faq.answer}
                        {index === 7 && (
                          <>
                            {" "}
                            <a
                              href={campusMapUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-blue-700 underline underline-offset-4"
                            >
                              Lihat lokasi di Google Maps.
                            </a>
                          </>
                        )}
                      </p>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CAMPUS LOCATION */}
        <section
          id="lokasi"
          className="scroll-mt-24 bg-slate-50 py-24 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
              <Reveal>
                <SectionEyebrow>Lokasi kampus</SectionEyebrow>
                <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                  Temukan Universitas Semarang.
                </h2>
                <p className="mt-5 text-sm leading-7 text-slate-600">
                  SIGAP merupakan layanan yang berkaitan dengan lingkungan
                  Universitas Semarang. Berikut informasi lokasi kampus.
                </p>

                <div className="mt-8 flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                    <MapPin size={21} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Alamat Universitas Semarang
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      {campusAddress}
                    </p>
                  </div>
                </div>

                <a
                  href={campusMapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Buka Google Maps
                  <ArrowUpRight size={17} />
                </a>
              </Reveal>

              <Reveal delay={0.12}>
                <div className="h-[350px] overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-200 sm:h-[430px]">
                  <iframe
                    title="Peta lokasi Universitas Semarang"
                    src={campusMapEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="relative overflow-hidden bg-blue-700 py-20 text-white sm:py-24">
          <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border border-white/10" />

          <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-10 px-5 sm:px-8 lg:flex-row lg:items-center lg:px-12">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                Mulai dari sekarang
              </p>
              <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Ada fasilitas kampus yang perlu diperhatikan?
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
                Sampaikan laporan melalui SIGAP. Kepedulian kecil dapat
                menjadi bagian dari upaya menjaga lingkungan kampus.
              </p>
            </Reveal>

            <Reveal delay={0.12}>
              <Link
                to="/login"
                className="group inline-flex min-h-14 shrink-0 items-center justify-center gap-3 rounded-lg bg-white px-7 py-4 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
              >
                Masuk ke SIGAP
                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </Reveal>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#06152c] text-white">
        <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8 lg:px-12">
          <div className="grid gap-12 border-b border-white/15 pb-12 md:grid-cols-[1.2fr_0.8fr_1fr]">
            <div>
              <Link to="/" className="inline-flex items-center gap-3">
                <img
                  src="/logo.png"
                  alt="Logo SIGAP"
                  className="h-10 w-10 object-contain"
                />
                <div>
                  <p className="text-xl font-bold tracking-wide">SIGAP</p>
                  <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-blue-200">
                    Sistem Informasi Pengaduan
                  </p>
                </div>
              </Link>
              <p className="mt-6 max-w-sm text-sm leading-7 text-slate-400">
                Layanan pengaduan fasilitas kampus untuk mendukung
                penyampaian informasi dan pemantauan laporan di lingkungan
                Universitas Semarang.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold">Navigasi</h3>
              <div className="mt-6 flex flex-col items-start gap-4 text-sm text-slate-400">
                <a href="#tentang" className="transition hover:text-white">
                  Tentang SIGAP
                </a>
                <a href="#layanan" className="transition hover:text-white">
                  Layanan
                </a>
                <a href="#alur" className="transition hover:text-white">
                  Alur pengaduan
                </a>
                <a href="#faq" className="transition hover:text-white">
                  Pertanyaan umum
                </a>
                <a href="#lokasi" className="transition hover:text-white">
                  Lokasi kampus
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold">Universitas Semarang</h3>
              <div className="mt-6 flex items-start gap-3 text-sm leading-7 text-slate-400">
                <MapPin size={18} className="mt-1 shrink-0 text-blue-300" />
                <p>{campusAddress}</p>
              </div>
              <a
                href={campusMapUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 transition hover:text-white"
              >
                Petunjuk lokasi
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} SIGAP — Universitas Semarang.
            </p>
            <p>Sistem Informasi Pengaduan Fasilitas Kampus</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
