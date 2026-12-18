import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Download, Check, AlertCircle } from "lucide-react";
import { SavedReading, StudioTab } from "./types/divination";
import PalmFaceScanner from "./components/PalmFaceScanner";
import TarotStudio from "./components/TarotStudio";
import NumerologyStudio from "./components/NumerologyStudio";
import ZodiacStudio from "./components/ZodiacStudio";
import IChingStudio from "./components/IChingStudio";
import ArchiveDrawer from "./components/ArchiveDrawer";
import {
  HF_OPEN_SOURCE_MODEL_ID,
  loadHuggingFaceModel,
  LocalLlmStatus,
} from "./ai/hfLocalLlm";
import heroAltarImg from "./assets/images/hero_celestial_altar_1797582013669.jpg";

const STORAGE_KEY = "thien_co_cac_readings_v1";

const NAV_ITEMS: Array<{ id: StudioTab; label: string; shortDesc: string; num: string }> = [
  {
    id: "scan",
    label: "Chỉ Tay & Tướng Mặt",
    shortDesc:
      "Quét 21 điểm bàn tay và 478 điểm khuôn mặt bằng MediaPipe ngay trên trình duyệt, luận Ngũ Hành & Phong Thủy.",
    num: "01",
  },
  {
    id: "tarot",
    label: "Tarot",
    shortDesc:
      "Trải 22 lá Ẩn Chính kết hợp minh triết Đạo Giáo (Vô Vi) và Nho Giáo (Trung Dung – Tu Thân).",
    num: "02",
  },
  {
    id: "numerology",
    label: "Thần Số Học",
    shortDesc:
      "Lập Con Số Chủ Đạo, Biểu Đồ Ngày Sinh 3×3, hướng sự nghiệp và lộ trình 5 năm 2026–2030.",
    num: "03",
  },
  {
    id: "zodiac",
    label: "Hoàng Đạo",
    shortDesc:
      "Dự báo 12 cung hoàng đạo theo ngày, tuần, tháng và luận độ hòa hợp hai chòm sao.",
    num: "04",
  },
  {
    id: "iching",
    label: "Gieo Quẻ",
    shortDesc:
      "Gieo 3 đồng xu cổ lập 64 quẻ Kinh Dịch, phân tích thế Âm Dương và điều hòa Phong Thủy.",
    num: "05",
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>("scan");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hfStatus, setHfStatus] = useState<LocalLlmStatus>("idle");
  const [hfProgress, setHfProgress] = useState<number>(0);
  const [hfError, setHfError] = useState<string | null>(null);

  const [savedReadings, setSavedReadings] = useState<SavedReading[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const studioRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedReadings));
    } catch {
      // Ignore quota errors
    }
  }, [savedReadings]);

  const navigateToStudio = (tab: StudioTab) => {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleLoadHfModel = async () => {
    if (hfStatus === "loading" || hfStatus === "ready") return;
    setHfStatus("loading");
    setHfError(null);
    setHfProgress(5);
    try {
      await loadHuggingFaceModel((pct) => {
        setHfProgress(pct);
      });
      setHfStatus("ready");
      setHfProgress(100);
    } catch (err) {
      setHfStatus("error");
      setHfError(
        err instanceof Error
          ? err.message
          : "Không thể tải mô hình Hugging Face trên thiết bị này. Bạn vẫn có thể sử dụng đầy đủ tính năng luận giải cục bộ."
      );
    }
  };

  const handleSaveReading = (reading: SavedReading) => {
    setSavedReadings((prev) => [reading, ...prev].slice(0, 40));
  };

  const handleDeleteReading = (id: string) => {
    setSavedReadings((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearReadings = () => {
    setSavedReadings([]);
  };

  return (
    <div id="top" className="min-h-screen bg-[#0B0E14] text-[#F3EFE6] flex flex-col">
      {/* Top Bar Contract: Single Row, Exact 3 Zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#0B0E14]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-serif text-xl font-semibold tracking-tight text-[#F3EFE6] whitespace-nowrap shrink-0"
          >
            Thiên Cơ Các
          </a>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A9B2C2]"
            aria-label="Điều hướng bộ môn huyền học"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToStudio(item.id)}
                  className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? "text-[#F3EFE6] border-[#C8A25A]"
                      : "border-transparent hover:text-[#F3EFE6] hover:border-white/30"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-xs font-semibold hover:bg-[#d8b46d] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              {savedReadings.length > 0 ? `Hồ Sơ Lưu (${savedReadings.length})` : "Hồ Sơ Lưu"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Editorial Hero Section */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Editorial Lead */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
              <div className="space-y-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#C8A25A]">
                  Đạo – Nho Minh Triết · Ngũ Hành Âm Dương · AI Mã Nguồn Mở Miễn Phí
                </p>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-serif font-semibold text-[#F3EFE6] leading-[1.12]">
                  Khám Phá Bản Đồ Vận Mệnh Qua Nhãn Quan AI
                </h1>

                <p className="text-base text-[#A9B2C2] leading-[1.75] max-w-xl">
                  Chạy hoàn toàn miễn phí ngay trên trình duyệt bằng công nghệ mã nguồn mở
                  (MediaPipe Vision &amp; Hugging Face Qwen 2.5), không cần API key và bảo mật ảnh
                  tuyệt đối: quét chỉ tay, nhân tướng, Ngũ Hành Tương Sinh – Tương Khắc, Tarot Đạo
                  – Nho, Thần Số Học, Hoàng Đạo và 64 Quẻ Kinh Dịch.
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <button
                    type="button"
                    onClick={() => navigateToStudio("scan")}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Quét Chỉ Tay &amp; Tướng Mặt
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateToStudio("tarot")}
                    className="text-sm font-medium text-[#F3EFE6] hover:text-[#C8A25A] underline decoration-white/25 underline-offset-8 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Tarot Đạo – Nho Hôm Nay
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#A9B2C2]">
                <span>MediaPipe 21 &amp; 478 Landmarks</span>
                <span aria-hidden="true">·</span>
                <span>Hugging Face Qwen 2.5 (WebGPU/WASM)</span>
                <span aria-hidden="true">·</span>
                <span>Không cần API Key</span>
                <span aria-hidden="true">·</span>
                <span>Chạy tĩnh trên GitHub Pages</span>
              </div>
            </div>

            {/* Right Museum Exhibition Photograph */}
            <figure className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 min-h-[280px] rounded-xl overflow-hidden border border-white/10 bg-[#131722]">
                <img
                  src={heroAltarImg}
                  alt="Thiên cầu nghi bằng đồng cổ, bản đồ sao và các lá bài Tarot mạ vàng trên bàn đá đen"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="text-xs font-serif italic text-[#A9B2C2] mt-3">
                Hình 01 — Thiên cầu nghi cổ, tập bản đồ chiêm tinh và các lá bài Ẩn Chính tại bàn
                luận giải Thiên Cơ Các.
              </figcaption>
            </figure>
          </div>

          {/* Full-Width 5-Discipline Curatorial Index Strip Below Hero */}
          <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToStudio(item.id)}
                  className={`text-left group space-y-2 pb-4 border-b transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#C8A25A]"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-xs text-[#C8A25A] tabular-nums">
                      {item.num}
                    </span>
                    <span
                      className={`text-xs transition-colors ${
                        isActive ? "text-[#C8A25A]" : "text-[#A9B2C2] group-hover:text-[#F3EFE6]"
                      }`}
                    >
                      {isActive ? "Đang mở" : "Mở phòng"}
                    </span>
                  </div>
                  <h2 className="text-lg font-serif font-semibold text-[#F3EFE6] group-hover:text-[#C8A25A] transition-colors">
                    {item.label}
                  </h2>
                  <p className="text-xs text-[#A9B2C2] leading-relaxed">{item.shortDesc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Divination Studio Workspace */}
        <div
          ref={studioRef}
          id="studio"
          className="scroll-mt-20 border-t border-white/10 bg-[#0D1119]"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
            {/* Open-Source Hugging Face In-Browser LLM Activation Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div className="space-y-1">
                <p className="text-xs text-[#C8A25A]">
                  Công Nghệ Mã Nguồn Mở Cục Bộ · Không Dùng API Key Cá Nhân
                </p>
                <p className="text-sm text-[#A9B2C2]">
                  Thị giác máy tính MediaPipe &amp; hệ tri thức Ngũ Hành đang hoạt động sẵn. Bạn có
                  thể bật thêm mô hình ngôn ngữ Hugging Face{" "}
                  <span className="font-mono text-xs text-[#F3EFE6]">
                    {HF_OPEN_SOURCE_MODEL_ID}
                  </span>{" "}
                  chạy trực tiếp trên máy người dùng (miễn phí 100%).
                </p>
                {hfError && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-amber-300 pt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {hfError}
                  </p>
                )}
              </div>

              <div className="shrink-0">
                {hfStatus === "ready" ? (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C8A25A]/50 text-xs font-medium text-[#C8A25A] whitespace-nowrap">
                    <Check className="w-4 h-4" />
                    AI Qwen 2.5 (Hugging Face) Đã Sẵn Sàng
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={hfStatus === "loading"}
                    onClick={handleLoadHfModel}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#181D2B] border border-white/15 text-xs font-medium text-[#F3EFE6] hover:border-[#C8A25A] disabled:opacity-70 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                  >
                    <Download className="w-3.5 h-3.5 text-[#C8A25A]" />
                    {hfStatus === "loading"
                      ? `Đang tải Qwen 2.5 từ Hugging Face (${hfProgress}%)...`
                      : "Kích Hoạt AI Qwen 2.5 (Hugging Face)"}
                  </button>
                )}
              </div>
            </div>

            {/* Mobile / Tablet Quick Switcher */}
            <div
              className="flex md:hidden items-center gap-2 overflow-x-auto pb-2"
              role="tablist"
              aria-label="Chuyển đổi bộ môn"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#C8A25A] text-[#0B0E14]"
                        : "bg-[#131722] text-[#A9B2C2] border border-white/10"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {activeTab === "scan" && <PalmFaceScanner onSaveReading={handleSaveReading} />}
            {activeTab === "tarot" && <TarotStudio onSaveReading={handleSaveReading} />}
            {activeTab === "numerology" && <NumerologyStudio onSaveReading={handleSaveReading} />}
            {activeTab === "zodiac" && <ZodiacStudio onSaveReading={handleSaveReading} />}
            {activeTab === "iching" && <IChingStudio onSaveReading={handleSaveReading} />}
          </div>
        </div>
      </main>

      {/* Quiet Archival Footer */}
      <footer className="border-t border-white/10 bg-[#0B0E14]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-[#A9B2C2]">
          <div className="space-y-1.5 max-w-xl">
            <p className="font-serif text-sm text-[#F3EFE6]">Thiên Cơ Các</p>
            <p className="leading-relaxed">
              Vận hành 100% cục bộ trên trình duyệt bằng MediaPipe Vision và Hugging Face
              Transformers.js — ảnh và ngày sinh của bạn không bao giờ bị gửi lên máy chủ bên thứ
              ba. Nội dung mang tính chiêm nghiệm văn hóa và định hướng tham khảo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 shrink-0">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToStudio(item.id)}
                className="hover:text-[#F3EFE6] transition-colors whitespace-nowrap cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      <ArchiveDrawer
        open={drawerOpen}
        readings={savedReadings}
        onClose={() => setDrawerOpen(false)}
        onDelete={handleDeleteReading}
        onClearAll={handleClearReadings}
      />
    </div>
  );
}
