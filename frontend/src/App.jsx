import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Search,
  Eye,
  Home,
  GraduationCap,
  FileText,
  Newspaper,
  Cpu,
  Landmark,
  Scale,
  Palette,
  Languages,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowLeft,
  Calendar,
  User,
  Upload,
  Image as ImageIcon,
  Pencil,
  Trash2,
  Users,
  BookMarked,
  CheckCircle2,
  Lock,
  Unlock,
  Plus,
  LogOut,
  KeyRound,
  Mail,
  ExternalLink,
  File,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const SLIDES = [
  {
    id: 1,
    badge: "BỘ SƯU TẬP NỔI BẬT",
    title: "HỒ CHÍ MINH - TIỂU SỬ & TƯ TƯỞNG",
    subtitle:
      "Tuyển tập sách chuyên khảo, tư liệu lịch sử và tài liệu tham khảo chọn lọc phục vụ học tập, nghiên cứu.",
    cta: "ĐỌC NGAY",
    coverMain: "HỒ CHÍ MINH",
    coverSub: "TIỂU SỬ & TƯ TƯỞNG",
  },
  {
    id: 2,
    badge: "TÀI LIỆU ĐƯỢC QUAN TÂM",
    title: "KIẾN TRÚC HỆ THỐNG & CƠ SỞ DỮ LIỆU HIỆN ĐẠI",
    subtitle:
      "Tổng hợp tài liệu thực hành phát triển ứng dụng web, tối ưu truy vấn và triển khai hệ thống.",
    cta: "ĐỌC NGAY",
    coverMain: "KIẾN TRÚC",
    coverSub: "HỆ THỐNG SỐ",
  },
  {
    id: 3,
    badge: "HƯỚNG DẪN NGHIÊN CỨU",
    title: "PHƯƠNG PHÁP VIẾT BÁO CÁO & LUẬN VĂN KHOA HỌC",
    subtitle:
      "Tài liệu tham khảo chuẩn hóa bố cục, trích dẫn và trình bày kết quả nghiên cứu.",
    cta: "ĐỌC NGAY",
    coverMain: "NGHIÊN CỨU",
    coverSub: "KHOA HỌC",
  },
];

const BOOK_COVER_STYLES = [
  {
    bg: "from-[#8f261d] via-[#7a1e16] to-[#4d110c]",
    border: "border-amber-300/60",
    accent: "text-amber-200",
  },
  {
    bg: "from-[#f5efe4] via-[#ede4d3] to-[#dfd3be]",
    border: "border-[#c49a6c]/60",
    accent: "text-[#7a2e1d]",
    lightPaper: true,
  },
  {
    bg: "from-[#d97b38] via-[#c46327] to-[#6e3523]",
    border: "border-amber-200/60",
    accent: "text-amber-100",
  },
  {
    bg: "from-[#182c4c] via-[#213f6e] to-[#122038]",
    border: "border-sky-300/50",
    accent: "text-sky-200",
  },
  {
    bg: "from-[#13293d] via-[#1c4463] to-[#0e1f30]",
    border: "border-cyan-300/50",
    accent: "text-cyan-200",
  },
  {
    bg: "from-[#173e35] via-[#235c4e] to-[#102b24]",
    border: "border-emerald-300/50",
    accent: "text-emerald-200",
  },
];

function getCategoryIcon(slug = "") {
  if (slug.includes("dien-tu")) return BookOpen;
  if (slug.includes("nghien-cuu")) return FileText;
  if (slug.includes("giao-trinh")) return GraduationCap;
  if (slug.includes("luan-van")) return Sparkles;
  if (slug.includes("tap-chi")) return Newspaper;
  if (slug.includes("cong-nghe")) return Cpu;
  if (slug.includes("lich-su")) return Landmark;
  if (slug.includes("luat")) return Scale;
  if (slug.includes("van-hoc")) return Palette;
  if (slug.includes("ngoai-ngu")) return Languages;
  return BookOpen;
}

function formatViews(num = 0) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace(".", ",")}M lượt xem`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(".", ",")}K lượt xem`;
  return `${num} lượt xem`;
}

function formatBytes(bytes = 0) {
  if (!bytes) return "0 MB";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function BrandLogo() {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        width="34"
        height="30"
        viewBox="0 0 36 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path
          d="M17.5 6.5C13.5 4.2 8.2 3.8 3 4.8V25.5C8.2 24.5 13.5 24.9 17.5 27.2V6.5Z"
          fill="#234d3e"
        />
        <path
          d="M18.5 6.5C22.5 4.2 27.8 3.8 33 4.8V25.5C27.8 24.5 22.5 24.9 18.5 27.2V6.5Z"
          fill="#d69a3f"
        />
        <path
          d="M1.5 7.5V27.5C7.2 26.5 13 27 18 29.5C23 27 28.8 26.5 34.5 27.5V7.5"
          stroke="#1f4739"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div>
        <div className="font-bold text-[17px] text-[#1f4739] leading-tight tracking-tight">
          Thư viện Số
        </div>
        <div className="text-[11px] text-stone-500">Kho tài liệu trực tuyến</div>
      </div>
    </div>
  );
}

function BookCoverArt({ doc, index = 0, size = "card", coverVersion }) {
  const style = BOOK_COVER_STYLES[index % BOOK_COVER_STYLES.length];
  const dims = size === "detail" ? "w-36 h-48" : "w-[78px] h-[112px]";

  if (doc.cover_key) {
    return (
      <img
        src={`${API_URL}/documents/${doc.id}/cover?v=${coverVersion}`}
        alt={doc.title}
        className={`${dims} object-cover rounded-lg shrink-0 border border-stone-200 shadow-xs group-hover:scale-105 transition-transform duration-300`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-lg bg-gradient-to-br ${style.bg} p-2.5 flex flex-col justify-between shrink-0 shadow-sm relative overflow-hidden group-hover:scale-105 transition-transform duration-300`}
    >
      <div className={`w-full h-full border ${style.border} rounded-xs p-1.5 flex flex-col justify-between`}>
        <span
          className={`text-[8px] uppercase tracking-widest font-bold ${
            style.lightPaper ? "text-stone-500" : "text-white/75"
          }`}
        >
          Thư Viện Số
        </span>
        <div
          className={`font-extrabold leading-tight line-clamp-3 ${
            size === "detail" ? "text-sm" : "text-[10.5px]"
          } ${style.lightPaper ? "text-[#5c2316]" : "text-white"}`}
        >
          {doc.title}
        </div>
        <div className={`text-[8px] truncate font-semibold ${style.accent}`}>
          {doc.author_name}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // 'home' | 'read' | 'login' | 'admin'
  const [page, setPage] = useState("home");

  const [categories, setCategories] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [users, setUsers] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [slideIndex, setSlideIndex] = useState(0);
  const [readingDoc, setReadingDoc] = useState(null);
  const [coverVersion, setCoverVersion] = useState(Date.now());

  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem("lib_admin_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [adminTab, setAdminTab] = useState("books");
  const [editingDocId, setEditingDocId] = useState(null);
  const [savingBook, setSavingBook] = useState(false);
  const [bookForm, setBookForm] = useState({
    title: "",
    author_name: "",
    category_id: "",
    published_year: new Date().getFullYear(),
    abstract: "",
    coverFile: null,
    coverPreview: "",
    pdfFile: null,
    pdfFileName: "",
  });

  const [userForm, setUserForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "reader",
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [selectedCategory, searchQuery]);

  async function fetchCategories() {
    try {
      const res = await fetch(`${API_URL}/categories`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setCategories(data);
        if (data.length && !bookForm.category_id) {
          setBookForm((prev) => ({ ...prev, category_id: String(data[0].id) }));
        }
      }
    } catch {}
  }

  async function fetchDocuments() {
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append("q", searchQuery.trim());
      if (selectedCategory !== "all") params.append("category_id", selectedCategory);
      const res = await fetch(`${API_URL}/documents?${params}`);
      const data = await res.json();
      if (Array.isArray(data)) setDocuments(data);
    } catch {}
  }

  async function fetchUsers() {
    try {
      const res = await fetch(`${API_URL}/users`);
      const data = await res.json();
      if (Array.isArray(data)) setUsers(data);
    } catch {}
  }

  async function openReadingPage(doc) {
    try {
      const res = await fetch(`${API_URL}/documents/${doc.id}/view`, { method: "POST" });
      const updated = await res.json();
      const nextViews = updated.view_count ?? doc.view_count + 1;
      setReadingDoc({ ...doc, view_count: nextViews });
    } catch {
      setReadingDoc(doc);
    }
    setPage("read");
    window.scrollTo({ top: 0, behavior: "smooth" });
    fetchDocuments();
  }

  function goToAdminPortal() {
    if (adminUser) {
      fetchUsers();
      setPage("admin");
    } else {
      setLoginError("");
      setPage("login");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Đăng nhập thất bại.");
        return;
      }
      setAdminUser(data);
      localStorage.setItem("lib_admin_user", JSON.stringify(data));
      setLoginForm({ email: "", password: "" });
      fetchUsers();
      setPage("admin");
    } catch {
      setLoginError("Không kết nối được tới máy chủ Backend.");
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    setAdminUser(null);
    localStorage.removeItem("lib_admin_user");
    setPage("home");
  }

  function handleCoverSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBookForm((prev) => ({
      ...prev,
      coverFile: file,
      coverPreview: URL.createObjectURL(file),
    }));
  }

  function handlePdfSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBookForm((prev) => ({
      ...prev,
      pdfFile: file,
      pdfFileName: file.name,
    }));
  }

  function startEditBook(doc) {
    setEditingDocId(doc.id);
    setBookForm({
      title: doc.title,
      author_name: doc.author_name,
      category_id: doc.category_id ? String(doc.category_id) : "",
      published_year: doc.published_year || new Date().getFullYear(),
      abstract: doc.abstract || "",
      coverFile: null,
      coverPreview: doc.cover_key ? `${API_URL}/documents/${doc.id}/cover?v=${coverVersion}` : "",
      pdfFile: null,
      pdfFileName: doc.file_name,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetBookForm() {
    setEditingDocId(null);
    setBookForm({
      title: "",
      author_name: "",
      category_id: categories[0] ? String(categories[0].id) : "",
      published_year: new Date().getFullYear(),
      abstract: "",
      coverFile: null,
      coverPreview: "",
      pdfFile: null,
      pdfFileName: "",
    });
  }

  async function handleSaveBook(e) {
    e.preventDefault();
    if (!bookForm.title.trim() || !bookForm.author_name.trim()) return;
    if (!editingDocId && !bookForm.pdfFile) {
      return alert("Vui lòng chọn tệp PDF khi đăng sách mới.");
    }

    setSavingBook(true);
    try {
      const fd = new FormData();
      fd.append("title", bookForm.title);
      fd.append("author_name", bookForm.author_name);
      if (bookForm.category_id) fd.append("category_id", bookForm.category_id);
      if (bookForm.published_year) fd.append("published_year", bookForm.published_year);
      fd.append("abstract", bookForm.abstract);
      if (bookForm.coverFile) fd.append("cover", bookForm.coverFile);
      if (bookForm.pdfFile) fd.append("file", bookForm.pdfFile);

      const url = editingDocId ? `${API_URL}/documents/${editingDocId}` : `${API_URL}/documents`;
      const method = editingDocId ? "PUT" : "POST";

      const res = await fetch(url, { method, body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lưu được sách.");

      setCoverVersion(Date.now());
      resetBookForm();
      await fetchDocuments();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingBook(false);
    }
  }

  async function handleDeleteBook(id) {
    if (!confirm("Bạn chắc chắn muốn xóa cuốn sách này?")) return;
    await fetch(`${API_URL}/documents/${id}`, { method: "DELETE" });
    if (editingDocId === id) resetBookForm();
    if (readingDoc?.id === id) setReadingDoc(null);
    fetchDocuments();
  }

  async function handleAddUser(e) {
    e.preventDefault();
    if (!userForm.full_name.trim() || !userForm.email.trim()) return;
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tạo được tài khoản.");
      setUserForm({ full_name: "", email: "", password: "", role: "reader" });
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleUpdateUser(id, patch) {
    await fetch(`${API_URL}/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    fetchUsers();
  }

  async function handleDeleteUser(id) {
    if (!confirm("Xóa người dùng này?")) return;
    await fetch(`${API_URL}/users/${id}`, { method: "DELETE" });
    fetchUsers();
  }

  const currentSlide = SLIDES[slideIndex];

  // ==================== TRANG ĐĂNG NHẬP QUẢN TRỊ ====================
  if (page === "login") {
    return (
      <div className="min-h-screen bg-[#f6f4ef] text-stone-800 flex flex-col justify-between">
        <header className="h-16 bg-[#f6f4ef] border-b border-[#e5e0d5] px-6 flex items-center justify-between">
          <button
            onClick={() => setPage("home")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f4739] hover:text-[#143026]"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Thư viện số
          </button>
          <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
            Cổng quản trị hệ thống
          </span>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#e5e0d5] shadow-md p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <BrandLogo />
              <h1 className="text-xl font-bold text-[#1f4739] pt-2">Đăng nhập Quản trị</h1>
              <p className="text-xs text-stone-500">
                Khu vực dành riêng cho quản trị viên và biên tập viên thư viện
              </p>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Email tài khoản
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 border border-stone-300 rounded-xl outline-none focus:border-[#1f4739]"
                    placeholder="Nhập email tài khoản"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">Mật khẩu</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 border border-stone-300 rounded-xl outline-none focus:border-[#1f4739]"
                    placeholder="Nhập mật khẩu"
                  />
                </div>
              </div>

              <button
                disabled={loggingIn}
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#234d3e] hover:bg-[#19382d] text-white font-semibold transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" />
                {loggingIn ? "Đang xác thực..." : "Đăng nhập hệ thống"}
              </button>
            </form>
          </div>
        </main>

        <footer className="bg-[#f6f4ef] border-t border-[#e5e0d5] py-4 px-6">
          <div className="max-w-6xl mx-auto text-xs text-stone-500">
            <span>© 2026 Thư Viện Số Trực Tuyến</span>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== CỔNG QUẢN TRỊ TÁCH RỜI ====================
  if (page === "admin" && adminUser) {
    return (
      <div className="min-h-screen bg-[#f6f4ef] text-stone-800 flex flex-col justify-between">
        <div>
          <header className="h-16 bg-[#234d3e] text-white px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 text-amber-200 flex items-center justify-center">
                <BookMarked className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm tracking-tight">
                  Hệ Thống Quản Trị Thư Viện Số
                </div>
                <div className="text-[11px] text-emerald-100/90">
                  Xin chào, {adminUser.full_name} ({adminUser.role})
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setPage("home")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-xl transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Xem trang chủ
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-2 rounded-xl transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Đăng xuất
              </button>
            </div>
          </header>

          <main className="max-w-6xl w-full mx-auto px-6 py-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-[#1f4739]">Quản trị nội dung & hệ thống</h1>
                <p className="text-xs text-stone-500 mt-1">
                  Đăng tải sách mới, cập nhật ảnh bìa, tệp PDF và phân quyền người dùng
                </p>
              </div>

              <div className="inline-flex bg-[#fbfaf7] p-1 rounded-xl border border-[#e5e0d5]">
                <button
                  onClick={() => setAdminTab("books")}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                    adminTab === "books"
                      ? "bg-[#234d3e] text-white"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <BookMarked className="w-4 h-4" />
                  Quản lý Sách ({documents.length})
                </button>
                <button
                  onClick={() => {
                    setAdminTab("users");
                    fetchUsers();
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                    adminTab === "users"
                      ? "bg-[#234d3e] text-white"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Quản lý User ({users.length})
                </button>
              </div>
            </div>

            {adminTab === "books" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveBook}
                  className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e0d5] p-6 shadow-xs space-y-4 text-sm"
                >
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h2 className="font-bold text-stone-900">
                      {editingDocId ? "Cập nhật thông tin sách" : "Đăng sách mới lên thư viện"}
                    </h2>
                    {editingDocId && (
                      <button
                        type="button"
                        onClick={resetBookForm}
                        className="text-xs text-[#1f4739] hover:underline font-semibold"
                      >
                        + Tạo mới
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Tên sách / Tài liệu *
                    </label>
                    <input
                      required
                      type="text"
                      value={bookForm.title}
                      onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                      placeholder="VD: Giáo trình Hệ quản trị Cơ sở dữ liệu"
                      className="w-full border border-stone-300 rounded-xl px-3.5 py-2 outline-none focus:border-[#1f4739]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Tác giả *
                      </label>
                      <input
                        required
                        type="text"
                        value={bookForm.author_name}
                        onChange={(e) => setBookForm({ ...bookForm, author_name: e.target.value })}
                        placeholder="TS. Nguyễn Văn A"
                        className="w-full border border-stone-300 rounded-xl px-3.5 py-2 outline-none focus:border-[#1f4739]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Năm xuất bản
                      </label>
                      <input
                        type="number"
                        value={bookForm.published_year}
                        onChange={(e) =>
                          setBookForm({ ...bookForm, published_year: e.target.value })
                        }
                        className="w-full border border-stone-300 rounded-xl px-3.5 py-2 outline-none focus:border-[#1f4739]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Danh mục
                    </label>
                    <select
                      value={bookForm.category_id}
                      onChange={(e) => setBookForm({ ...bookForm, category_id: e.target.value })}
                      className="w-full border border-stone-300 rounded-xl px-3.5 py-2 bg-white outline-none focus:border-[#1f4739]"
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Mô tả nội dung
                    </label>
                    <textarea
                      rows="3"
                      value={bookForm.abstract}
                      onChange={(e) => setBookForm({ ...bookForm, abstract: e.target.value })}
                      placeholder="Tóm tắt nội dung chính của cuốn sách..."
                      className="w-full border border-stone-300 rounded-xl px-3.5 py-2 outline-none focus:border-[#1f4739]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                      Ảnh bìa sách (JPG, PNG, WEBP)
                    </label>
                    <div className="flex items-center gap-3">
                      {bookForm.coverPreview ? (
                        <img
                          src={bookForm.coverPreview}
                          alt="Preview bìa"
                          className="w-14 h-20 object-cover rounded-lg border border-stone-200 shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-20 rounded-lg bg-[#f6f4ef] border border-dashed border-stone-300 flex items-center justify-center text-stone-400 shrink-0">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                      <label className="flex-1 cursor-pointer border border-dashed border-stone-300 hover:border-[#1f4739] rounded-xl p-3 text-center text-xs text-stone-600 hover:bg-[#fbfaf7] transition">
                        <span className="font-semibold text-[#1f4739] block">
                          {editingDocId ? "Chọn ảnh bìa mới để thay thế" : "Bấm để tải ảnh bìa lên"}
                        </span>
                        <span className="text-[11px] text-stone-400">Hỗ trợ tỉ lệ dọc 3:4</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCoverSelect}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                      Tệp sách (PDF) {editingDocId ? "(Tùy chọn cập nhật)" : "*"}
                    </label>
                    <label className="flex items-center justify-between gap-2 cursor-pointer border border-stone-300 hover:border-[#1f4739] rounded-xl px-3.5 py-2.5 text-xs bg-[#fbfaf7] hover:bg-white transition">
                      <span className="truncate text-stone-700 font-medium">
                        {bookForm.pdfFileName || "Chưa chọn tệp PDF..."}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#1f4739] font-semibold shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        {editingDocId ? "Cập nhật file" : "Chọn file"}
                      </span>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handlePdfSelect}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    {editingDocId && (
                      <button
                        type="button"
                        onClick={resetBookForm}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100"
                      >
                        Hủy sửa
                      </button>
                    )}
                    <button
                      disabled={savingBook}
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#234d3e] hover:bg-[#19382d] text-white text-xs font-bold tracking-wide uppercase transition disabled:opacity-60"
                    >
                      {savingBook
                        ? "Đang lưu dữ liệu..."
                        : editingDocId
                        ? "Lưu cập nhật sách"
                        : "Đăng sách lên thư viện"}
                    </button>
                  </div>
                </form>

                <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e5e0d5] shadow-xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                    <h2 className="font-bold text-sm text-stone-900">Danh sách sách hiện có</h2>
                    <span className="text-xs text-stone-500">{documents.length} đầu sách</span>
                  </div>

                  <div className="divide-y divide-stone-100">
                    {documents.map((doc, idx) => (
                      <div
                        key={doc.id}
                        className="p-4 flex items-center justify-between gap-4 hover:bg-[#fbfaf7] transition"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <BookCoverArt doc={doc} index={idx} coverVersion={coverVersion} />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-stone-900 truncate">
                              {doc.title}
                            </div>
                            <div className="text-xs text-stone-500 truncate mt-0.5">
                              {doc.author_name} • {doc.category_name || "Chung"} •{" "}
                              {formatViews(doc.view_count)}
                            </div>
                            <div className="text-[11px] text-[#1f4739] font-medium mt-0.5 truncate">
                              File: {doc.file_name} ({formatBytes(doc.file_size)})
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => openReadingPage(doc)}
                            title="Mở trang đọc"
                            className="p-2 rounded-lg text-stone-500 hover:text-[#1f4739] hover:bg-emerald-50 transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => startEditBook(doc)}
                            title="Sửa thông tin / cập nhật file"
                            className="p-2 rounded-lg text-stone-500 hover:text-[#1f4739] hover:bg-stone-100 transition"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBook(doc.id)}
                            title="Xóa sách"
                            className="p-2 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleAddUser}
                  className="lg:col-span-4 bg-white rounded-2xl border border-[#e5e0d5] p-6 shadow-xs space-y-4 text-sm"
                >
                  <h2 className="font-bold text-stone-900 border-b border-stone-100 pb-3">
                    Thêm người dùng mới
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Họ và tên *
                    </label>
                    <input
                      required
                      type="text"
                      value={userForm.full_name}
                      onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                      placeholder="Nhập họ và tên"
                      className="w-full border border-stone-300 rounded-xl px-3.5 py-2 outline-none focus:border-[#1f4739]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                      placeholder="Nhập địa chỉ email"
                      className="w-full border border-stone-300 rounded-xl px-3.5 py-2 outline-none focus:border-[#1f4739]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Mật khẩu khởi tạo
                    </label>
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      placeholder="Nhập mật khẩu"
                      className="w-full border border-stone-300 rounded-xl px-3.5 py-2 outline-none focus:border-[#1f4739]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Vai trò
                    </label>
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                      className="w-full border border-stone-300 rounded-xl px-3.5 py-2 bg-white outline-none focus:border-[#1f4739]"
                    >
                      <option value="reader">Độc giả (Reader)</option>
                      <option value="editor">Biên tập viên (Editor)</option>
                      <option value="admin">Quản trị viên (Admin)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#234d3e] hover:bg-[#19382d] text-white text-xs font-bold uppercase tracking-wide inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Tạo tài khoản
                  </button>
                </form>

                <div className="lg:col-span-8 bg-white rounded-2xl border border-[#e5e0d5] shadow-xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                    <h2 className="font-bold text-sm text-stone-900">Danh sách tài khoản</h2>
                    <span className="text-xs text-stone-500">{users.length} người dùng</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#fbfaf7] text-stone-500 uppercase border-b border-stone-100">
                        <tr>
                          <th className="px-5 py-3 font-semibold">Người dùng</th>
                          <th className="px-4 py-3 font-semibold">Vai trò</th>
                          <th className="px-4 py-3 font-semibold">Trạng thái</th>
                          <th className="px-5 py-3 font-semibold text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {users.map((u) => (
                          <tr key={u.id} className="hover:bg-[#fbfaf7]">
                            <td className="px-5 py-3.5">
                              <div className="font-bold text-stone-900 text-sm">{u.full_name}</div>
                              <div className="text-stone-500">{u.email}</div>
                            </td>
                            <td className="px-4 py-3.5">
                              <select
                                value={u.role}
                                onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                                className="border border-stone-200 rounded-lg px-2.5 py-1 bg-white font-medium text-stone-700"
                              >
                                <option value="admin">Admin</option>
                                <option value="editor">Editor</option>
                                <option value="reader">Reader</option>
                              </select>
                            </td>
                            <td className="px-4 py-3.5">
                              {u.status === "active" ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Hoạt động
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 font-semibold">
                                  <Lock className="w-3.5 h-3.5" /> Đã khóa
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right space-x-1">
                              <button
                                onClick={() =>
                                  handleUpdateUser(u.id, {
                                    status: u.status === "active" ? "locked" : "active",
                                  })
                                }
                                title={u.status === "active" ? "Khóa tài khoản" : "Mở khóa"}
                                className="p-2 rounded-lg text-stone-500 hover:text-amber-700 hover:bg-amber-50"
                              >
                                {u.status === "active" ? (
                                  <Lock className="w-4 h-4" />
                                ) : (
                                  <Unlock className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                title="Xóa tài khoản"
                                className="p-2 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>

        <footer className="bg-[#f6f4ef] border-t border-[#e5e0d5] py-4 px-6 mt-10">
          <div className="max-w-6xl mx-auto text-xs text-stone-500">
            <span>Cổng Quản Trị Thư Viện Số</span>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== TRANG ĐỌC SÁCH RIÊNG BIỆT ====================
  if (page === "read" && readingDoc) {
    const relatedDocs = documents.filter((d) => d.id !== readingDoc.id).slice(0, 4);

    return (
      <div className="min-h-screen bg-[#f6f4ef] text-stone-800 flex flex-col justify-between">
        <div>
          <header className="h-16 bg-[#f6f4ef] border-b border-[#e5e0d5] px-6 flex items-center justify-between sticky top-0 z-30">
            <button
              onClick={() => setPage("home")}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f4739] hover:text-[#143026] transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại thư viện
            </button>

            <div className="flex items-center gap-2 text-xs text-stone-500">
              <BookOpen className="w-4 h-4 text-[#1f4739]" />
              <span className="font-semibold text-stone-700 truncate max-w-xs md:max-w-md">
                {readingDoc.title}
              </span>
            </div>

            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#e9efe9] text-[#1f4739]">
              {readingDoc.category_name || "Tài liệu số"}
            </span>
          </header>

          <main className="max-w-6xl w-full mx-auto px-6 py-8 space-y-8">
            <section className="bg-white rounded-2xl border border-[#e5e0d5] p-6 md:p-8 shadow-xs flex flex-col md:flex-row gap-7 items-start">
              <BookCoverArt
                doc={readingDoc}
                index={0}
                size="detail"
                coverVersion={coverVersion}
              />

              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1f4739] bg-[#e9efe9] px-2.5 py-1 rounded-full">
                    <Eye className="w-3.5 h-3.5" />
                    {formatViews(readingDoc.view_count)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> {readingDoc.author_name}
                  </span>
                  {readingDoc.published_year && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Năm XB: {readingDoc.published_year}
                    </span>
                  )}
                  <span>• {formatBytes(readingDoc.file_size)}</span>
                </div>

                <h1 className="text-2xl md:text-3xl font-bold text-stone-900 leading-tight">
                  {readingDoc.title}
                </h1>

                {readingDoc.abstract && (
                  <p className="text-sm text-stone-600 leading-relaxed">{readingDoc.abstract}</p>
                )}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-[#e5e0d5] shadow-xs overflow-hidden">
              <div className="bg-[#234d3e] text-white px-5 py-3 flex items-center justify-between text-xs">
                <span className="font-semibold truncate">
                  Trình đọc trực tuyến • {readingDoc.file_name}
                </span>
                <a
                  href={`${API_URL}/documents/${readingDoc.id}/file`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-200 hover:underline font-semibold"
                >
                  Mở toàn màn hình ↗
                </a>
              </div>

              <iframe
                src={`${API_URL}/documents/${readingDoc.id}/file#toolbar=1`}
                title={readingDoc.title}
                className="w-full h-[78vh] bg-stone-100 border-none"
              />
            </section>

            {relatedDocs.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#1f4739]">
                  Tài liệu khác trong thư viện
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {relatedDocs.map((item, idx) => (
                    <div
                      key={item.id}
                      onClick={() => openReadingPage(item)}
                      className="group bg-white rounded-xl border border-[#e5e0d5] hover:border-[#1f4739]/40 p-3.5 flex items-center gap-3 cursor-pointer hover:shadow-md transition"
                    >
                      <BookCoverArt doc={item} index={idx + 1} coverVersion={coverVersion} />
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-stone-900 line-clamp-2">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-stone-500 truncate mt-1">
                          {item.author_name}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>

        <footer className="bg-[#f6f4ef] border-t border-[#e5e0d5] py-5 px-6 mt-10">
          <div className="max-w-6xl mx-auto text-xs text-stone-500">
            <span>© 2026 Thư Viện Số Trực Tuyến • Nền tảng tra cứu & đọc tài liệu học thuật</span>
          </div>
        </footer>
      </div>
    );
  }

  // ==================== TRANG CHỦ ĐỘC GIẢ (OPTION A) ====================
  return (
    <div className="min-h-screen bg-[#f6f4ef] text-stone-800 flex">
      {/* MENU CỐ ĐỊNH BÊN TRÁI */}
      <aside className="w-64 shrink-0 bg-[#f6f4ef] border-r border-[#e5e0d5] sticky top-0 h-screen flex flex-col justify-between">
        <div>
          <div className="h-[68px] px-5 flex items-center">
            <BrandLogo />
          </div>

          <nav className="overflow-y-auto px-3 py-2 space-y-1 max-h-[calc(100vh-9rem)]">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`group relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-200 ease-out text-left ${
                selectedCategory === "all"
                  ? "bg-[#234d3e] text-white shadow-xs"
                  : "text-stone-700 hover:bg-[#e6ece6] hover:text-[#1f4739] hover:translate-x-1"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Home
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    selectedCategory === "all"
                      ? "text-white"
                      : "text-stone-500 group-hover:text-[#1f4739] group-hover:scale-110"
                  }`}
                />
                <span className="truncate">Trang chủ</span>
              </span>
              {selectedCategory === "all" && (
                <span className="w-2.5 h-2.5 rounded-full bg-[#e3b261] shrink-0" />
              )}
            </button>

            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.slug);
              const isActive = selectedCategory === String(cat.id);
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(String(cat.id))}
                  className={`group relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-200 ease-out text-left ${
                    isActive
                      ? "bg-[#234d3e] text-white shadow-xs"
                      : "text-stone-700 hover:bg-[#e6ece6] hover:text-[#1f4739] hover:translate-x-1"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isActive
                          ? "text-white"
                          : "text-stone-500 group-hover:text-[#1f4739] group-hover:scale-110"
                      }`}
                    />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  {isActive && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#e3b261] shrink-0" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* NÚT ĐĂNG NHẬP ĐÓNG KHUNG GỌN Ở ĐÁY SIDEBAR TRÁI */}
        <div className="p-3.5 border-t border-[#e5e0d5]">
          <button
            onClick={goToAdminPortal}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[13.5px] font-semibold text-stone-700 bg-[#f6f4ef] hover:bg-[#e6ece6] hover:text-[#1f4739] border border-[#dcd6c8] transition text-left"
          >
            <KeyRound className="w-4 h-4 shrink-0 text-stone-500" />
            <span className="truncate">{adminUser ? "Trang quản trị" : "Đăng nhập"}</span>
          </button>
        </div>
      </aside>

      {/* NỘI DUNG CHÍNH */}
      <div className="flex-1 min-w-0 flex flex-col justify-between bg-[#fbfaf7]">
        <div>
          {/* THANH TÌM KIẾM THẲNG HÀNG VỚI MÉP TRÁI NỘI DUNG */}
          <header className="h-[68px] bg-[#fbfaf7]/95 backdrop-blur border-b border-[#ece7dc] sticky top-0 z-20 px-7 flex items-center">
            <div className="w-full max-w-[1520px] mx-auto">
              <div className="w-full max-w-lg relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm tài liệu, sách, tác giả..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#e2ddd2] focus:border-[#234d3e] rounded-xl outline-none transition"
                />
              </div>
            </div>
          </header>

          <main className="w-full px-7 py-6 space-y-7 max-w-[1520px] mx-auto">
            {/* SLIDE NGANG TRẢI DÀI TỪ TRÁI QUA PHẢI */}
            <section className="relative w-full rounded-2xl bg-[#244e3f] text-white overflow-hidden shadow-sm">
              {/* Họa tiết cành lá mảnh trang trí góc phải */}
              <svg
                className="w-56 h-56 text-white/10 absolute -right-4 -top-4 pointer-events-none"
                viewBox="0 0 200 200"
                fill="none"
              >
                <path
                  d="M190 10C140 45 105 95 85 160M155 42C135 35 118 40 108 52M135 72C115 65 98 70 88 82M118 105C98 98 82 103 72 115M155 42C162 62 157 78 145 88M135 72C142 92 137 108 125 118"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>

              <div className="px-14 md:px-20 py-8 md:py-9 flex flex-col md:flex-row items-center gap-10 min-h-[240px]">
                {/* Bìa sách đỏ viền vàng nổi bật bên trái */}
                <div className="w-36 md:w-40 h-48 md:h-52 rounded-lg bg-gradient-to-br from-[#8c271e] via-[#751d15] to-[#4a100b] p-2.5 shadow-2xl shrink-0 -rotate-3 hover:rotate-0 transition-transform duration-300 border border-amber-300/30">
                  <div className="w-full h-full border border-amber-300/65 rounded-xs p-3 flex flex-col justify-between text-center">
                    <div className="text-[9px] tracking-widest uppercase text-amber-200/80 font-semibold">
                      Tủ Sách Tinh Hoa
                    </div>
                    <div>
                      <div className="font-extrabold text-sm leading-snug text-amber-100">
                        {currentSlide.coverMain}
                      </div>
                      <div className="text-[10px] text-amber-300 mt-1 font-semibold">
                        {currentSlide.coverSub}
                      </div>
                    </div>
                    <div className="w-8 h-0.5 bg-amber-300/70 mx-auto" />
                  </div>
                </div>

                {/* Nội dung slide */}
                <div className="flex-1 text-center md:text-left space-y-3">
                  <span className="inline-block text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-[#b86535] text-white">
                    {currentSlide.badge}
                  </span>
                  <h1 className="text-2xl md:text-[32px] font-extrabold tracking-tight leading-snug">
                    {currentSlide.title}
                  </h1>
                  <p className="text-sm text-emerald-50/90 max-w-2xl leading-relaxed">
                    {currentSlide.subtitle}
                  </p>
                  <div className="pt-1">
                    <button
                      onClick={() => {
                        if (documents.length > 0) openReadingPage(documents[0]);
                      }}
                      className="inline-flex items-center gap-2 bg-[#f3efe6] text-[#1f4739] hover:bg-white font-bold text-xs tracking-wide uppercase px-5 py-2.5 rounded-lg shadow-xs transition"
                    >
                      <BookOpen className="w-4 h-4" />
                      {currentSlide.cta}
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSlideIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setSlideIndex((prev) => (prev + 1) % SLIDES.length)}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="pb-4 flex items-center justify-center gap-2">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === slideIndex ? "w-5 bg-[#f3efe6]" : "w-2 bg-white/35 hover:bg-white/65"
                    }`}
                  />
                ))}
              </div>
            </section>

            {/* DANH SÁCH SÁCH PHỔ BIẾN NHẤT (KHÔNG ĐÁNH SỐ) */}
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#1f4739]">Sách phổ biến nhất</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Sắp xếp theo lượt xem giảm dần • {documents.length} tài liệu
                </p>
              </div>

              {documents.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e5e0d5] p-12 text-center space-y-2">
                  <p className="text-sm font-semibold text-stone-700">
                    Chưa có sách nào hiển thị ở mục này.
                  </p>
                  <p className="text-xs text-stone-500">
                    Hãy bấm <strong>Đăng nhập</strong> ở cuối menu bên trái để vào cổng quản trị và
                    đăng sách mới.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {documents.map((doc, idx) => (
                    <article
                      key={doc.id}
                      onClick={() => openReadingPage(doc)}
                      className="group bg-white rounded-2xl border border-[#e5e0d5] hover:border-[#234d3e]/45 p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer"
                    >
                      <div className="flex gap-3.5 items-start">
                        <BookCoverArt doc={doc} index={idx} coverVersion={coverVersion} />

                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-stone-900 text-[15px] leading-snug line-clamp-2 group-hover:text-[#1f4739]">
                            {doc.title}
                          </h3>
                          <p className="text-xs text-stone-500 mt-1 truncate">{doc.author_name}</p>
                          <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#e9efe9] text-[#1f4739] mt-2">
                            {doc.category_name || "Tài liệu"}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2 text-xs text-stone-500">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Eye className="w-3.5 h-3.5 text-stone-400" />
                          {formatViews(doc.view_count)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-stone-500">
                          <File className="w-3.5 h-3.5 text-stone-400" />
                          {formatBytes(doc.file_size)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </main>
        </div>

        <footer className="bg-[#f6f4ef] border-t border-[#e5e0d5] py-4 px-7 mt-12">
          <div className="max-w-[1520px] mx-auto text-xs text-stone-500">
            <span>© 2026 Thư Viện Số Trực Tuyến • Nền tảng tra cứu & đọc tài liệu học thuật</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
