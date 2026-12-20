import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  ImagePlus,
  FileText,
  MapPin,
  Tag,
  AlertCircle,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

function CreateReport() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    facility: "",
    categoryId: "",
    building: "",
    floor: "",
    room: "",
    description: "",
    photo: "",
  });

  // Mengambil kategori dari backend
  useEffect(() => {
    let active = true;

    async function fetchCategories() {
      try {
        const response = await api.get("/categories");

        if (active) {
          setCategories(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Gagal mengambil kategori laporan.",
          );
        }
      } finally {
        if (active) setLoadingCategories(false);
      }
    }

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.facility.trim()) {
      setError("Nama fasilitas wajib diisi.");
      return;
    }

    if (!form.categoryId) {
      setError("Silakan pilih kategori laporan.");
      return;
    }

    if (!form.building.trim() || !form.floor.trim() || !form.room.trim()) {
      setError("Gedung, lantai, dan ruang wajib diisi.");
      return;
    }

    if (!form.description.trim()) {
      setError("Deskripsi kerusakan wajib diisi.");
      return;
    }

    const location = [
      form.building.trim(),
      `Lantai ${form.floor.trim()}`,
      `Ruang ${form.room.trim()}`,
    ].join(", ");

    const payload = {
      facility: form.facility.trim(),
      location,
      description: form.description.trim(),
      categoryId: form.categoryId,
      ...(form.photo.trim() ? { photo: form.photo.trim() } : {}),
    };

    try {
      setSubmitting(true);

      await api.post("/reports", payload);

      setSuccess("Laporan berhasil dikirim!");

      setTimeout(() => {
        navigate("/mahasiswa/dashboard");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Laporan gagal dikirim. Silakan coba kembali.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardLayout role="MAHASISWA" userName={user?.name || "Mahasiswa"}>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div>
          <Link
            to="/mahasiswa/dashboard"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Kembali ke Dashboard
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Form Laporan Kerusakan
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Isi informasi fasilitas kampus yang mengalami kerusakan.
          </p>
        </div>

        {/* Informasi */}
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex gap-3">
            <AlertCircle className="mt-0.5 shrink-0 text-blue-600" size={20} />
            <div>
              <h3 className="text-sm font-semibold text-blue-800">
                Perhatikan sebelum mengirim laporan
              </h3>
              <p className="mt-1 text-sm text-blue-700">
                Pastikan informasi lokasi dan deskripsi kerusakan sudah benar
                agar petugas mudah menemukan fasilitas.
              </p>
            </div>
          </div>
        </div>

        {/* Pesan error dan sukses */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
        >
          {/* Nama fasilitas */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <FileText size={17} className="text-blue-600" />
              Nama Fasilitas
              <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="facility"
              value={form.facility}
              onChange={handleChange}
              placeholder="Contoh: Lampu Ruang Kelas"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>

          {/* Kategori */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Tag size={17} className="text-blue-600" />
              Kategori Kerusakan
              <span className="text-red-500">*</span>
            </label>

            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              disabled={loadingCategories}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
              required
            >
              <option value="">
                {loadingCategories
                  ? "Memuat kategori..."
                  : "Pilih kategori kerusakan"}
              </option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Lokasi */}
          <div>
            <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <MapPin size={17} className="text-blue-600" />
              Lokasi Kerusakan
              <span className="text-red-500">*</span>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-500">
                  Gedung
                </label>
                <input
                  type="text"
                  name="building"
                  value={form.building}
                  onChange={handleChange}
                  placeholder="Gedung A"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-gray-500">
                  Lantai
                </label>
                <input
                  type="text"
                  name="floor"
                  value={form.floor}
                  onChange={handleChange}
                  placeholder="2"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-gray-500">
                  Ruang
                </label>
                <input
                  type="text"
                  name="room"
                  value={form.room}
                  onChange={handleChange}
                  placeholder="203"
                  className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Deskripsi Kerusakan
              <span className="ml-1 text-red-500">*</span>
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={5}
              placeholder="Jelaskan kondisi kerusakan fasilitas secara detail..."
              className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />
            <p className="mt-1 text-xs text-gray-400">
              Jelaskan kerusakan agar petugas dapat memahami masalahnya.
            </p>
          </div>

          {/* Foto URL */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <ImagePlus size={17} className="text-blue-600" />
              URL Foto Bukti
              <span className="text-xs font-normal text-gray-400">
                (Opsional)
              </span>
            </label>

            <input
              type="url"
              name="photo"
              value={form.photo}
              onChange={handleChange}
              placeholder="https://contoh.com/foto-kerusakan.jpg"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-xs text-gray-400">
              Masukkan URL gambar yang dapat diakses secara publik. Upload file
              langsung belum didukung endpoint backend saat ini.
            </p>
          </div>

          {/* Tombol */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
            <Link
              to="/mahasiswa/dashboard"
              className="rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Batal
            </Link>

            <button
              type="submit"
              disabled={submitting || loadingCategories}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={17} />
              {submitting ? "Mengirim..." : "Kirim Laporan"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default CreateReport;
