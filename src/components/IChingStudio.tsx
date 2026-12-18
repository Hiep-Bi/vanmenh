import React, { useMemo, useState } from "react";
import { RotateCcw, Bookmark, Check, AlertCircle } from "lucide-react";
import { lookupHexagram } from "../data/ichingHexagrams";
import { HexagramLine, IChingReading, SavedReading } from "../types/divination";
import { calculateBirthYearDestiny } from "../utils/fiveElements";
import { synthesizeIChingReading } from "../ai/esotericEngine";

const CATEGORIES = [
  "Tổng quan vận trình",
  "Phong Thủy nhà ở & bàn làm việc",
  "Sự nghiệp & Kinh doanh",
  "Tài lộc & Đầu tư",
  "Tình duyên & Gia đạo",
];

function tossThreeCoins(lineNumber: number): HexagramLine {
  const c1 = Math.random() < 0.5 ? 3 : 2;
  const c2 = Math.random() < 0.5 ? 3 : 2;
  const c3 = Math.random() < 0.5 ? 3 : 2;
  const sum = (c1 + c2 + c3) as 6 | 7 | 8 | 9;
  const isYang = sum === 7 || sum === 9;
  const isChanging = sum === 6 || sum === 9;
  return {
    lineNumber,
    coins: [c1, c2, c3],
    sum,
    isYang,
    isChanging,
  };
}

interface IChingStudioProps {
  onSaveReading: (reading: SavedReading) => void;
}

export default function IChingStudio({ onSaveReading }: IChingStudioProps) {
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("Không xác định");
  const [lines, setLines] = useState<HexagramLine[]>([]);
  const [tossing, setTossing] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<IChingReading | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const isComplete = lines.length === 6;

  const destiny = useMemo(() => {
    if (!birthDate) return null;
    const year = Number(birthDate.split("-")[0]);
    return calculateBirthYearDestiny(year, gender);
  }, [birthDate, gender]);

  const hexagram = useMemo(() => {
    if (!isComplete) return null;
    return lookupHexagram(lines.map((l) => l.isYang));
  }, [isComplete, lines]);

  const changingLines = useMemo(
    () => lines.filter((l) => l.isChanging).map((l) => l.lineNumber),
    [lines]
  );

  const handleTossOne = () => {
    if (isComplete || tossing) return;
    setTossing(true);
    setTimeout(() => {
      setLines((prev) => [...prev, tossThreeCoins(prev.length + 1)]);
      setTossing(false);
    }, 240);
  };

  const handleTossAll = () => {
    setTossing(true);
    setReading(null);
    setError(null);
    setSavedNotice(false);
    setTimeout(() => {
      const full: HexagramLine[] = [];
      for (let i = 1; i <= 6; i++) {
        full.push(tossThreeCoins(i));
      }
      setLines(full);
      setTossing(false);
    }, 280);
  };

  const handleReset = () => {
    setLines([]);
    setReading(null);
    setError(null);
    setSavedNotice(false);
  };

  const handleInterpret = async () => {
    if (!hexagram) return;
    setLoading(true);
    setError(null);
    setReading(null);
    setSavedNotice(false);

    try {
      const yangCount = lines.filter((l) => l.isYang).length;
      const data = await synthesizeIChingReading({
        question:
          question.trim() || `Xin lời chỉ dẫn Kinh Dịch về ${category.toLowerCase()}.`,
        category,
        hexagram,
        changingLines,
        yangCount,
        destiny,
      });
      setReading(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra khi luận giải quẻ.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!reading || !hexagram) return;
    onSaveReading({
      id: `iching-${Date.now()}`,
      kind: "iching",
      kindLabel: "Kinh Dịch · Phong Thủy",
      title: `Quẻ số ${hexagram.number} · ${hexagram.name}`,
      subtitle: `${reading.verdictLabel} · ${category}`,
      summary: reading.answerToQuestion,
      createdAt: new Date().toLocaleString("vi-VN"),
      details: [
        `Tượng quẻ: ${reading.hexagramMeaning}`,
        `Thế Âm Dương: ${reading.yinYangFengShui.yinYangState}`,
        `Ngũ Hành Sinh Khắc: ${reading.yinYangFengShui.fiveElementsNote}`,
        `Điều hòa Phong Thủy: ${reading.yinYangFengShui.fengShuiAdjustment}`,
      ],
    });
    setSavedNotice(true);
  };

  const lastLine = lines.length > 0 ? lines[lines.length - 1] : null;

  return (
    <section className="space-y-10">
      {/* Header */}
      <div className="border-b border-white/10 pb-8 space-y-2 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.18em] text-[#C8A25A]">
          05 · 64 Quẻ Kinh Dịch · Âm Dương &amp; Phong Thủy Ứng Dụng
        </p>
        <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#F3EFE6]">
          Gieo Quẻ Lục Hào &amp; Điều Hòa Âm Dương Phong Thủy
        </h2>
        <p className="text-sm sm:text-base text-[#A9B2C2] leading-relaxed">
          Gieo 3 đồng xu cổ 6 lần để lập quẻ Kinh Dịch, đối chiếu thế Âm Dương – Ngũ Hành Tương Sinh
          Tương Khắc với ngày tháng năm sinh và Bát Trạch Phong Thủy.
        </p>
      </div>

      {/* Main 2-column Casting Bench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Question, Birth Date & Coin Casting Controls (7 cols) */}
        <div className="lg:col-span-7 bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="iching-question" className="block text-xs font-medium text-[#A9B2C2]">
                Câu hỏi cầu quẻ
              </label>
              <input
                id="iching-question"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ví dụ: Hướng bố trí văn phòng hoặc kế hoạch kinh doanh sắp tới ra sao?"
                className="w-full px-4 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] placeholder:text-[#A9B2C2]/45 focus:outline-none focus:border-[#C8A25A]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="iching-dob" className="block text-xs font-medium text-[#A9B2C2]">
                Ngày tháng năm sinh (đối chiếu Ngũ Hành)
              </label>
              <input
                id="iching-dob"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] font-mono tabular-nums focus:outline-none focus:border-[#C8A25A]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="iching-gender" className="block text-xs font-medium text-[#A9B2C2]">
                Giới tính (tính Bát Trạch)
              </label>
              <select
                id="iching-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] focus:outline-none focus:border-[#C8A25A]"
              >
                <option value="Không xác định">Không xác định</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>

            {destiny && (
              <p className="sm:col-span-2 text-xs text-[#C8A25A]">
                Bản mệnh: {destiny.canChi} ({destiny.yinYang}) · {destiny.napAm} · Hành{" "}
                {destiny.element}
                {destiny.kuaGroup ? ` · ${destiny.kuaTrigram} (${destiny.kuaGroup})` : ""}
              </p>
            )}

            <div className="space-y-2 sm:col-span-2">
              <span className="block text-xs font-medium text-[#A9B2C2]">Lĩnh vực trọng tâm</span>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      category === cat
                        ? "bg-[#C8A25A] text-[#0B0E14] border-[#C8A25A]"
                        : "bg-[#0B0E14] text-[#A9B2C2] border-white/10 hover:border-white/25 hover:text-[#F3EFE6]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3 Antique Brass Coins Visual */}
          <div className="py-6 border-y border-white/10 flex flex-col items-center gap-5">
            <div className="flex items-center justify-center gap-5 sm:gap-8">
              {[0, 1, 2].map((coinIdx) => {
                const faceVal = lastLine ? lastLine.coins[coinIdx] : 3;
                const isYangCoin = faceVal === 3;
                return (
                  <div
                    key={coinIdx}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#C8A25A]/75 bg-[#0B0E14] flex flex-col items-center justify-center transition-transform duration-200 ${
                      tossing ? "scale-90 opacity-60 rotate-180" : "scale-100"
                    }`}
                  >
                    <div className="w-5 h-5 border border-[#C8A25A]/60 flex items-center justify-center text-[10px] font-mono text-[#C8A25A]">
                      {isYangCoin ? "D" : "Â"}
                    </div>
                    <span className="text-[10px] text-[#A9B2C2] mt-1">
                      {lastLine ? (isYangCoin ? "Dương · 3" : "Âm · 2") : "Xu Cổ"}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-[#A9B2C2] text-center">
              {isComplete
                ? "Đã lập đủ 6 hào — Quẻ Kinh Dịch đã sẵn sàng luận giải Âm Dương & Phong Thủy."
                : `Tiến trình gieo quẻ: Hào ${lines.length}/6 (từ hào Sơ lên hào Thượng)`}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {!isComplete ? (
                <>
                  <button
                    type="button"
                    disabled={tossing}
                    onClick={handleTossOne}
                    className="px-6 py-2.5 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Gieo Hào Thứ {lines.length + 1}
                  </button>
                  <button
                    type="button"
                    disabled={tossing}
                    onClick={handleTossAll}
                    className="px-5 py-2.5 rounded-lg bg-[#181D2B] border border-white/15 text-sm font-medium text-[#F3EFE6] hover:border-[#C8A25A]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Gieo Nhanh 6 Hào
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleInterpret}
                    className="px-6 py-2.5 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {loading ? "Đang Luận Giải Quẻ & Phong Thủy..." : "Luận Giải Quẻ & Phong Thủy AI"}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#181D2B] border border-white/15 text-sm text-[#F3EFE6] hover:border-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Gieo Quẻ Mới
                  </button>
                </>
              )}
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-950/40 border border-red-400/30 text-sm text-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right: Hexagram Plate (5 cols) */}
        <div className="lg:col-span-5 bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
            <h3 className="text-lg font-serif font-semibold text-[#F3EFE6]">Tượng Quẻ Lục Hào</h3>
            <span className="text-xs font-mono tabular-nums text-[#C8A25A]">
              {hexagram ? `Quẻ #${String(hexagram.number).padStart(2, "0")}` : `${lines.length}/6 Hào`}
            </span>
          </div>

          <div className="space-y-3 py-3">
            {[6, 5, 4, 3, 2, 1].map((lineNum) => {
              const line = lines.find((l) => l.lineNumber === lineNum);
              return (
                <div key={lineNum} className="flex items-center gap-4">
                  <span className="w-12 text-xs font-mono tabular-nums text-[#A9B2C2]">
                    Hào {lineNum}
                  </span>
                  <div className="flex-1 h-4 flex items-center">
                    {!line ? (
                      <div className="w-full h-[2px] bg-white/10" />
                    ) : line.isYang ? (
                      <div className="w-full h-3 rounded-[2px] bg-[#C8A25A]" />
                    ) : (
                      <div className="w-full flex items-center gap-4">
                        <div className="flex-1 h-3 rounded-[2px] bg-[#C8A25A]" />
                        <div className="flex-1 h-3 rounded-[2px] bg-[#C8A25A]" />
                      </div>
                    )}
                  </div>
                  <span className="w-14 text-right text-xs font-mono text-[#A9B2C2]">
                    {line
                      ? line.isChanging
                        ? line.isYang
                          ? "Động ○"
                          : "Động ×"
                        : line.isYang
                        ? "Dương"
                        : "Âm"
                      : "—"}
                  </span>
                </div>
              );
            })}
          </div>

          {hexagram ? (
            <div className="pt-5 border-t border-white/10 space-y-3">
              <div className="space-y-1">
                <p className="text-xs text-[#C8A25A]">
                  Thượng Quái: {hexagram.upperTrigram} · Hạ Quái: {hexagram.lowerTrigram}
                </p>
                <h4 className="text-2xl font-serif font-semibold text-[#F3EFE6]">
                  {hexagram.name} ({hexagram.hanViet})
                </h4>
              </div>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">{hexagram.essence}</p>
            </div>
          ) : (
            <p className="text-xs text-[#A9B2C2] pt-4 border-t border-white/10 leading-relaxed">
              Mỗi lần gieo xác định một hào từ dưới lên trên. Các hào mang ký hiệu ○ hoặc × là hào
              động, báo hiệu điểm chuyển hóa Âm Dương của thời thế.
            </p>
          )}
        </div>
      </div>

      {/* I-Ching AI Monograph */}
      {reading && hexagram && (
        <article className="bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs text-[#C8A25A]">
                Quẻ Số {hexagram.number} · {hexagram.name} · {reading.verdictLabel}
              </p>
              <h3 className="text-2xl sm:text-3xl font-serif font-semibold text-[#F3EFE6]">
                Luận Giải Quẻ {hexagram.name}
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
            {reading.answerToQuestion}
          </p>

          {/* Yin-Yang & Feng Shui Trio */}
          {reading.yinYangFengShui && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-white/10">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.14em] text-[#C8A25A]">Thế Âm Dương</p>
                <p className="text-sm text-[#A9B2C2] leading-relaxed">
                  {reading.yinYangFengShui.yinYangState}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.14em] text-[#C8A25A]">
                  Ngũ Hành Sinh – Khắc
                </p>
                <p className="text-sm text-[#A9B2C2] leading-relaxed">
                  {reading.yinYangFengShui.fiveElementsNote}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.14em] text-[#C8A25A]">
                  Điều Hòa Phong Thủy
                </p>
                <p className="text-sm text-[#A9B2C2] leading-relaxed">
                  {reading.yinYangFengShui.fengShuiAdjustment}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-white/10">
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Triết Lý &amp; Tượng Quẻ
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">{reading.hexagramMeaning}</p>
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Chuyển Biến Hào Động
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">
                {reading.changingLinesInsight}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-white/10">
            <div className="space-y-3">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">Điều Nên Làm</h4>
              <ul className="space-y-2 text-sm text-[#A9B2C2]">
                {reading.dosAndDonts.shouldDo.map((item, i) => (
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
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">Điều Nên Tránh</h4>
              <ul className="space-y-2 text-sm text-[#A9B2C2]">
                {reading.dosAndDonts.shouldAvoid.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-xs text-[#A9B2C2] tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="py-5 border-y border-[#C8A25A]/25">
            <p className="font-serif italic text-lg text-[#F3EFE6] leading-relaxed">
              “{reading.proverb}”
            </p>
          </div>
        </article>
      )}
    </section>
  );
}
