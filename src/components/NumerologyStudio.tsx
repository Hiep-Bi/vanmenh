import React, { useMemo, useState } from "react";
import { Bookmark, Check, AlertCircle } from "lucide-react";
import { NumerologyReading, SavedReading } from "../types/divination";
import { calculateNumerology } from "../utils/numerology";
import { synthesizeNumerologyReading } from "../ai/esotericEngine";
import numerologyArtImg from "../assets/images/numerology_astrolabe_1797582016500.jpg";

const NUMEROLOGY_ART = numerologyArtImg;

// Traditional Pythagorean Birth Chart Grid layout (top-to-bottom rows):
// Row 1 (Mental plane): 3, 6, 9
// Row 2 (Emotional plane): 2, 5, 8
// Row 3 (Physical plane): 1, 4, 7
const BIRTH_CHART_ROWS = [
  [3, 6, 9],
  [2, 5, 8],
  [1, 4, 7],
];

interface NumerologyStudioProps {
  onSaveReading: (reading: SavedReading) => void;
}

export default function NumerologyStudio({ onSaveReading }: NumerologyStudioProps) {
  const [fullName, setFullName] = useState("Nguyễn Minh Khang");
  const [birthDate, setBirthDate] = useState("1995-08-14");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<NumerologyReading | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const calc = useMemo(() => {
    if (!fullName.trim() || !birthDate) return null;
    return calculateNumerology(fullName, birthDate, 2026);
  }, [fullName, birthDate]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calc || !fullName.trim()) {
      setError("Vui lòng nhập đầy đủ họ tên và ngày sinh dương lịch.");
      return;
    }

    setLoading(true);
    setError(null);
    setReading(null);
    setSavedNotice(false);

    try {
      const data = await synthesizeNumerologyReading({
        fullName: fullName.trim(),
        birthDate,
        calc,
      });
      setReading(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra khi phân tích.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!reading || !calc) return;
    onSaveReading({
      id: `numerology-${Date.now()}`,
      kind: "numerology",
      kindLabel: "Thần Số Học",
      title: `${fullName.trim()} — Số Chủ Đạo ${calc.lifePath}`,
      subtitle: `${reading.archetypeTitle} · Sứ Mệnh ${calc.expression} · Linh Hồn ${calc.soulUrge}`,
      summary: reading.overview,
      createdAt: new Date().toLocaleString("vi-VN"),
      details: [
        `Đường Đời ${calc.lifePath}: ${reading.lifePathDeepDive}`,
        `Linh Hồn & Sứ Mệnh: ${reading.soulAndExpressionSynergy}`,
        `Biểu Đồ Ngày Sinh: ${reading.birthChartAndArrows}`,
        `Năm Cá Nhân ${calc.personalYear} (2026): ${reading.personalYearForecast}`,
      ],
    });
    setSavedNotice(true);
  };

  return (
    <section className="space-y-10">
      {/* Header */}
      <div className="border-b border-white/10 pb-8 space-y-2 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.18em] text-[#C8A25A]">
          03 · Hệ Thống Thần Số Học Pythagoras
        </p>
        <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#F3EFE6]">
          Giải Mã Con Số Chủ Đạo &amp; Biểu Đồ Ngày Sinh
        </h2>
        <p className="text-sm sm:text-base text-[#A9B2C2] leading-relaxed">
          Tính toán chính xác Con Số Chủ Đạo (gồm cả số bậc thầy 11, 22, 33), Chỉ Số Sứ Mệnh,
          Linh Hồn, Biểu Đồ Ngày Sinh 3×3 và các Mũi Tên Cá Tính từ họ tên tiếng Việt.
        </p>
      </div>

      {/* Input Form & Live Calculated Indices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Form (5 cols) */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div className="space-y-5">
            <div className="relative h-36 rounded-lg overflow-hidden border border-white/10">
              <img
                src={NUMEROLOGY_ART}
                alt="Dụng cụ hình học thiêng và biểu đồ chiêm tinh"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14]/85 via-[#0B0E14]/25 to-transparent" />
              <p className="absolute bottom-3 left-4 text-xs text-[#F3EFE6] font-serif italic">
                “Vạn vật đều vận hành theo những tỷ lệ của con số.” — Pythagoras
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="num-name" className="block text-xs font-medium text-[#A9B2C2]">
                Họ và tên khai sinh (có dấu hoặc không dấu)
              </label>
              <input
                id="num-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setReading(null);
                  setSavedNotice(false);
                }}
                placeholder="Ví dụ: Nguyễn Minh Khang"
                className="w-full px-4 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] placeholder:text-[#A9B2C2]/45 focus:outline-none focus:border-[#C8A25A]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="num-dob" className="block text-xs font-medium text-[#A9B2C2]">
                Ngày tháng năm sinh (Dương lịch)
              </label>
              <input
                id="num-dob"
                type="date"
                required
                value={birthDate}
                onChange={(e) => {
                  setBirthDate(e.target.value);
                  setReading(null);
                  setSavedNotice(false);
                }}
                className="w-full px-4 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] font-mono tabular-nums focus:outline-none focus:border-[#C8A25A]"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-950/40 border border-red-400/30 text-sm text-red-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !calc}
            className="w-full py-3 px-6 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? "Đang Tổng Hợp Luận Giải AI..." : "Luận Giải Chuyên Sâu Bằng AI"}
          </button>
        </form>

        {/* Live Mathematical Blueprint (7 cols) */}
        <div className="lg:col-span-7 bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-8 space-y-8">
          {calc ? (
            <>
              {/* Key 6 Indices */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6 border-b border-white/10 pb-7">
                <div>
                  <p className="text-xs text-[#C8A25A]">Con Số Chủ Đạo</p>
                  <p className="text-4xl font-serif font-semibold text-[#F3EFE6] font-mono tabular-nums mt-1">
                    {calc.lifePath}
                  </p>
                  <p className="text-xs text-[#A9B2C2] mt-1">Đường Đời</p>
                </div>
                <div>
                  <p className="text-xs text-[#A9B2C2]">Chỉ Số Sứ Mệnh</p>
                  <p className="text-4xl font-serif font-semibold text-[#F3EFE6] font-mono tabular-nums mt-1">
                    {calc.expression}
                  </p>
                  <p className="text-xs text-[#A9B2C2] mt-1">Năng lực biểu đạt</p>
                </div>
                <div>
                  <p className="text-xs text-[#A9B2C2]">Chỉ Số Linh Hồn</p>
                  <p className="text-4xl font-serif font-semibold text-[#F3EFE6] font-mono tabular-nums mt-1">
                    {calc.soulUrge}
                  </p>
                  <p className="text-xs text-[#A9B2C2] mt-1">Khát khao nội tâm</p>
                </div>
                <div>
                  <p className="text-xs text-[#A9B2C2]">Chỉ Số Nhân Cách</p>
                  <p className="text-3xl font-serif font-semibold text-[#F3EFE6] font-mono tabular-nums mt-1">
                    {calc.personality}
                  </p>
                  <p className="text-xs text-[#A9B2C2] mt-1">Ấn tượng bên ngoài</p>
                </div>
                <div>
                  <p className="text-xs text-[#A9B2C2]">Chỉ Số Ngày Sinh</p>
                  <p className="text-3xl font-serif font-semibold text-[#F3EFE6] font-mono tabular-nums mt-1">
                    {calc.birthdayNumber}
                  </p>
                  <p className="text-xs text-[#A9B2C2] mt-1">Tài năng thiên bẩm</p>
                </div>
                <div>
                  <p className="text-xs text-[#C8A25A]">Năm Cá Nhân 2026</p>
                  <p className="text-3xl font-serif font-semibold text-[#C8A25A] font-mono tabular-nums mt-1">
                    {calc.personalYear}
                  </p>
                  <p className="text-xs text-[#A9B2C2] mt-1">Chu kỳ vận động năm</p>
                </div>
              </div>

              {/* 3x3 Birth Chart & Arrows */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                <div className="sm:col-span-5 space-y-2.5">
                  <h3 className="text-sm font-serif font-semibold text-[#F3EFE6]">
                    Biểu Đồ Ngày Sinh 3×3
                  </h3>
                  <div className="grid grid-cols-3 border border-[#C8A25A]/30 rounded-lg overflow-hidden bg-[#0B0E14]">
                    {BIRTH_CHART_ROWS.flat().map((digit) => {
                      const count = calc.birthChartCounts[digit] || 0;
                      const display = count > 0 ? String(digit).repeat(count) : "—";
                      return (
                        <div
                          key={digit}
                          className="h-16 border border-white/10 flex flex-col items-center justify-center p-1"
                        >
                          <span
                            className={`font-mono tabular-nums text-base font-medium ${
                              count > 0 ? "text-[#C8A25A]" : "text-white/20"
                            }`}
                          >
                            {display}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-[#A9B2C2]">
                    Trục ngang: Trí não (3-6-9) · Tâm hồn (2-5-8) · Thể chất (1-4-7)
                  </p>
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <h3 className="text-sm font-serif font-semibold text-[#F3EFE6]">
                    Các Mũi Tên Nhận Diện Trong Biểu Đồ
                  </h3>
                  {calc.arrows.length > 0 ? (
                    <ul className="space-y-3">
                      {calc.arrows.map((arrow) => (
                        <li
                          key={arrow.code + arrow.type}
                          className="pb-3 border-b border-white/10 last:border-b-0 last:pb-0"
                        >
                          <p className="text-xs font-medium text-[#F3EFE6]">
                            {arrow.name}{" "}
                            <span className="text-[#C8A25A] font-normal">
                              · {arrow.type === "strength" ? "Trục Nổi Bật" : "Bài Học Rèn Luyện"}
                            </span>
                          </p>
                          <p className="text-xs text-[#A9B2C2] mt-1 leading-relaxed">
                            {arrow.summary}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#A9B2C2] leading-relaxed">
                      Các con số phân bổ hài hòa trên biểu đồ, chưa tạo thành mũi tên đầy đủ hoặc
                      trục trống cực đoan — biểu hiện sự linh hoạt và dễ thích nghi.
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#A9B2C2]">
              Nhập họ tên và ngày sinh để hệ thống lập biểu đồ Pythagoras tức thì.
            </p>
          )}
        </div>
      </div>

      {/* AI Reading Monograph */}
      {reading && calc && (
        <article className="bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs text-[#C8A25A]">
                Hồ Sơ Thần Số Học · {fullName} · Số Chủ Đạo {calc.lifePath}
              </p>
              <h3 className="text-2xl sm:text-3xl font-serif font-semibold text-[#F3EFE6]">
                {reading.archetypeTitle}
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-white/10">
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                01. Giải Mã Đường Đời {calc.lifePath}
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">{reading.lifePathDeepDive}</p>
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                02. Giao Điểm Linh Hồn ({calc.soulUrge}) &amp; Sứ Mệnh ({calc.expression})
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">
                {reading.soulAndExpressionSynergy}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                03. Phân Tích Biểu Đồ Ngày Sinh
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">
                {reading.birthChartAndArrows}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                04. Vận Trình Năm Cá Nhân {calc.personalYear} (2026)
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">
                {reading.personalYearForecast}
              </p>
            </div>
          </div>

          {/* Strategic Direction: What Path To Follow */}
          {reading.strategicDirection && (
            <div className="pt-6 border-t border-white/10 space-y-2">
              <p className="text-xs uppercase tracking-[0.16em] text-[#C8A25A]">
                Nên Đi Theo Con Đường Nào · Chiến Lược Sự Nghiệp
              </p>
              <p className="text-sm sm:text-base text-[#F3EFE6]/90 leading-relaxed max-w-3xl">
                {reading.strategicDirection}
              </p>
            </div>
          )}

          {/* 5-Year Personal Cycle Roadmap (2026 - 2030) */}
          {reading.multiYearForecast?.length > 0 && (
            <div className="pt-6 border-t border-white/10 space-y-4">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.16em] text-[#C8A25A]">
                  Lộ Trình Chu Kỳ 5 Năm Tới (2026 – 2030)
                </p>
                <h4 className="text-xl font-serif font-semibold text-[#F3EFE6]">
                  Vận Trình Đường Đời &amp; Sự Nghiệp Qua Từng Năm Cá Nhân
                </h4>
              </div>

              <div className="divide-y divide-white/10 border-y border-white/10">
                {reading.multiYearForecast.map((yr) => (
                  <div
                    key={yr.year}
                    className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
                  >
                    <div className="md:col-span-3">
                      <span className="font-mono text-lg font-semibold text-[#C8A25A] tabular-nums">
                        {yr.year}
                      </span>
                      <p className="text-xs text-[#A9B2C2] mt-0.5">{yr.cycleLabel}</p>
                    </div>
                    <div className="md:col-span-9 space-y-1.5">
                      <p className="font-serif text-base font-semibold text-[#F3EFE6]">
                        {yr.theme}
                      </p>
                      <p className="text-sm text-[#A9B2C2] leading-relaxed">{yr.opportunity}</p>
                      <p className="text-xs text-[#C8A25A]/90 leading-relaxed">
                        Hành động trọng tâm: {yr.advice}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-white/10">
            <div className="space-y-3">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Định Hướng Nghề Nghiệp Phù Hợp
              </h4>
              <ul className="space-y-2 text-sm text-[#A9B2C2]">
                {reading.careerSuggestions.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-xs text-[#C8A25A] tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Bài Học Trưởng Thành Cần Lưu Tâm
              </h4>
              <ul className="space-y-2 text-sm text-[#A9B2C2]">
                {reading.lifeLessons.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-xs text-[#C8A25A] tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
