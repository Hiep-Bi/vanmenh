import React, { useState } from "react";
import { Bookmark, Check, AlertCircle } from "lucide-react";
import { ZODIAC_SIGNS, findZodiacByDate } from "../data/zodiacSigns";
import { SavedReading, ZodiacReading, ZodiacSign } from "../types/divination";
import { ZodiacGlyph } from "./CelestialGlyphs";
import { synthesizeZodiacReading } from "../ai/esotericEngine";

type ZodiacPeriod = "daily" | "weekly" | "monthly" | "compatibility";

const PERIOD_LABELS: Record<ZodiacPeriod, string> = {
  daily: "Hôm Nay",
  weekly: "Tuần Này",
  monthly: "Tháng Này",
  compatibility: "Hòa Hợp 2 Cung",
};

interface ZodiacStudioProps {
  onSaveReading: (reading: SavedReading) => void;
}

export default function ZodiacStudio({ onSaveReading }: ZodiacStudioProps) {
  const [selectedSign, setSelectedSign] = useState<ZodiacSign>(ZODIAC_SIGNS[8]); // Nhân Mã (Dec)
  const [partnerSign, setPartnerSign] = useState<ZodiacSign>(ZODIAC_SIGNS[4]); // Sư Tử
  const [period, setPeriod] = useState<ZodiacPeriod>("daily");
  const [birthDateLookup, setBirthDateLookup] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<ZodiacReading | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleDateLookup = (val: string) => {
    setBirthDateLookup(val);
    const found = findZodiacByDate(val);
    if (found) {
      setSelectedSign(found);
      setReading(null);
      setSavedNotice(false);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setReading(null);
    setSavedNotice(false);

    try {
      const data = await synthesizeZodiacReading({
        sign: selectedSign,
        period,
        partnerSign: period === "compatibility" ? partnerSign : undefined,
      });
      setReading(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra khi phân tích.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!reading) return;
    onSaveReading({
      id: `zodiac-${Date.now()}`,
      kind: "zodiac",
      kindLabel: "Hoàng Đạo AI",
      title: reading.title,
      subtitle:
        period === "compatibility"
          ? `${selectedSign.viName} & ${partnerSign.viName} · ${reading.celestialTheme}`
          : `${selectedSign.viName} · ${PERIOD_LABELS[period]}`,
      summary: reading.overview,
      createdAt: new Date().toLocaleString("vi-VN"),
      details: [
        `Tình cảm & Kết nối: ${reading.loveAndConnection}`,
        `Công việc & Tài chính: ${reading.workAndFinance}`,
        `Cân bằng nội tâm: ${reading.innerBalance}`,
        `Lời khuyên: ${reading.advice}`,
      ],
    });
    setSavedNotice(true);
  };

  return (
    <section className="space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.18em] text-[#C8A25A]">
            04 · Chiêm Tinh Học 12 Chòm Sao
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#F3EFE6]">
            Tử Vi 12 Cung Hoàng Đạo &amp; Độ Hòa Hợp
          </h2>
          <p className="text-sm sm:text-base text-[#A9B2C2] leading-relaxed">
            Chọn chòm sao của bạn hoặc tra cứu nhanh theo ngày sinh để nhận bản luận giải chiêm tinh
            theo chu kỳ ngày, tuần, tháng hoặc đối chiếu hòa hợp giữa hai cung.
          </p>
        </div>

        <div className="space-y-1.5 shrink-0">
          <label htmlFor="zodiac-dob" className="block text-xs text-[#A9B2C2]">
            Tra cung theo ngày sinh
          </label>
          <input
            id="zodiac-dob"
            type="date"
            value={birthDateLookup}
            onChange={(e) => handleDateLookup(e.target.value)}
            className="px-3.5 py-2 rounded-lg bg-[#131722] border border-white/10 text-sm text-[#F3EFE6] font-mono tabular-nums focus:outline-none focus:border-[#C8A25A]"
          />
        </div>
      </div>

      {/* 12 Signs Catalog Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {ZODIAC_SIGNS.map((sign) => {
          const isSelected = selectedSign.id === sign.id;
          return (
            <button
              key={sign.id}
              type="button"
              onClick={() => {
                setSelectedSign(sign);
                setReading(null);
                setSavedNotice(false);
              }}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                isSelected
                  ? "bg-[#181D2B] border-[#C8A25A]"
                  : "bg-[#131722] border-white/10 hover:border-white/25"
              }`}
            >
              <ZodiacGlyph
                signId={sign.id}
                className={`w-8 h-8 shrink-0 mt-0.5 ${
                  isSelected ? "text-[#C8A25A]" : "text-[#A9B2C2]"
                }`}
              />
              <div className="min-w-0">
                <p className="font-serif text-base font-semibold text-[#F3EFE6] truncate">
                  {sign.viName}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#A9B2C2] mt-0.5">
                  {sign.dateRange}
                </p>
                <p className="text-[11px] text-[#A9B2C2] mt-1">
                  {sign.element} · {sign.ruler}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Sign Control Strip */}
      <div className="bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#0B0E14] border border-[#C8A25A]/35 flex items-center justify-center shrink-0">
              <ZodiacGlyph signId={selectedSign.id} className="w-9 h-9 text-[#C8A25A]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8A25A]">
                <span>{selectedSign.latinName}</span>
                <span aria-hidden="true">·</span>
                <span>Nguyên tố {selectedSign.element}</span>
                <span aria-hidden="true">·</span>
                <span>Nhóm {selectedSign.modality}</span>
                <span aria-hidden="true">·</span>
                <span>Chủ tinh {selectedSign.ruler}</span>
              </div>
              <h3 className="text-2xl font-serif font-semibold text-[#F3EFE6]">
                {selectedSign.viName}
              </h3>
              <p className="text-sm text-[#A9B2C2]">{selectedSign.traits}</p>
            </div>
          </div>

          <div
            className="inline-flex flex-wrap items-center p-1 bg-[#0B0E14] border border-white/10 rounded-lg self-start lg:self-auto"
            role="tablist"
            aria-label="Chọn chu kỳ chiêm tinh"
          >
            {(Object.keys(PERIOD_LABELS) as ZodiacPeriod[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={period === key}
                onClick={() => {
                  setPeriod(key);
                  setReading(null);
                  setSavedNotice(false);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  period === key
                    ? "bg-[#C8A25A] text-[#0B0E14]"
                    : "text-[#A9B2C2] hover:text-[#F3EFE6]"
                }`}
              >
                {PERIOD_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-5 border-t border-white/10">
          {period === "compatibility" ? (
            <div className="space-y-1.5 flex-1 max-w-xs">
              <label htmlFor="partner-sign" className="block text-xs font-medium text-[#A9B2C2]">
                Chọn cung đối phương để so độ hòa hợp
              </label>
              <select
                id="partner-sign"
                value={partnerSign.id}
                onChange={(e) => {
                  const found = ZODIAC_SIGNS.find((s) => s.id === e.target.value);
                  if (found) {
                    setPartnerSign(found);
                    setReading(null);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] focus:outline-none focus:border-[#C8A25A]"
              >
                {ZODIAC_SIGNS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.viName} ({s.element} · {s.dateRange})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-xs text-[#A9B2C2]">
              Phân tích chiêm tinh cá nhân hóa bởi AI cho chòm sao {selectedSign.viName} trong giai
              đoạn {PERIOD_LABELS[period].toLowerCase()}.
            </p>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="px-6 py-2.5 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading
              ? "Đang Xem Bản Đồ Sao AI..."
              : period === "compatibility"
              ? `Luận Độ Hòa Hợp ${selectedSign.viName} & ${partnerSign.viName}`
              : `Xem Luận Giải ${PERIOD_LABELS[period]}`}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-950/40 border border-red-400/30 text-sm text-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Zodiac AI Reading */}
      {reading && (
        <article className="bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs text-[#C8A25A]">
                {selectedSign.viName}
                {period === "compatibility" ? ` & ${partnerSign.viName}` : ""} ·{" "}
                {reading.celestialTheme}
              </p>
              <h3 className="text-2xl sm:text-3xl font-serif font-semibold text-[#F3EFE6]">
                {reading.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={savedNotice}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-[#F3EFE6] hover:border-[#C8A25A] disabled:text-[#C8A25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
            >
              {savedNotice ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {savedNotice ? "Đã Lưu Hồ Sơ" : "Lưu Vào Hồ Sơ"}
            </button>
          </div>

          <p className="max-w-3xl text-base text-[#F3EFE6]/90 leading-[1.85] first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:text-[#C8A25A] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
            {reading.overview}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-white/10">
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Tình Cảm &amp; Giao Tiếp
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">{reading.loveAndConnection}</p>
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Công Việc &amp; Tài Chính
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">{reading.workAndFinance}</p>
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Cân Bằng Thân Tâm
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">{reading.innerBalance}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-white/10 text-sm">
            <div>
              <dt className="text-xs text-[#A9B2C2]">Gam màu tương hợp</dt>
              <dd className="text-[#F3EFE6] font-medium mt-1">
                {reading.harmonicAttributes.color}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#A9B2C2]">Con số gợi mở</dt>
              <dd className="text-[#F3EFE6] font-mono tabular-nums mt-1">
                {reading.harmonicAttributes.number}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#A9B2C2]">Khung giờ vượng khí</dt>
              <dd className="text-[#F3EFE6] font-medium mt-1">
                {reading.harmonicAttributes.bestTime}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#A9B2C2]">Chòm sao đồng điệu</dt>
              <dd className="text-[#F3EFE6] font-medium mt-1">
                {reading.harmonicAttributes.companionSign}
              </dd>
            </div>
          </dl>

          <div className="py-5 border-y border-[#C8A25A]/25">
            <p className="font-serif italic text-lg text-[#F3EFE6] leading-relaxed">
              “{reading.advice}”
            </p>
          </div>
        </article>
      )}
    </section>
  );
}
