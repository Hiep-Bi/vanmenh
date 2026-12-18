import React, { useMemo, useState } from "react";
import { Shuffle, Bookmark, Check, AlertCircle, RotateCcw } from "lucide-react";
import { MAJOR_ARCANA } from "../data/tarotDeck";
import { DrawnTarotCard, SavedReading, TarotCardData, TarotReading } from "../types/divination";
import { calculateBirthYearDestiny } from "../utils/fiveElements";
import { synthesizeTarotReading } from "../ai/esotericEngine";
import { TarotArcanaEngraving } from "./CelestialGlyphs";
import tarotBackImg from "../assets/images/tarot_card_back_1797582016255.jpg";

const TAROT_BACK_IMAGE = tarotBackImg;

type SpreadType = "one" | "three" | "love";
type PhilosophyLens = "balanced" | "daoism" | "confucianism";

const SPREAD_CONFIG: Record<
  SpreadType,
  { label: string; count: number; positions: string[]; description: string }
> = {
  one: {
    label: "1 Lá · Thông Điệp Ngày",
    count: 1,
    positions: ["Thông Điệp Cốt Lõi"],
    description:
      "Rút một lá bài duy nhất để soi sáng năng lượng chủ đạo qua lăng kính Đạo Giáo (Vô Vi) và Nho Giáo (Trung Dung).",
  },
  three: {
    label: "3 Lá · Thời Gian",
    count: 3,
    positions: ["Quá Khứ & Nguyên Nhân", "Hiện Tại & Tâm Thế", "Tương Lai & Xu Hướng"],
    description:
      "Nhìn toàn cảnh mạch chuyển biến của vấn đề kết hợp Đạo lý tự nhiên của Lão – Trang và đạo nhập thế của Khổng – Mạnh.",
  },
  love: {
    label: "3 Lá · Tình Duyên",
    count: 3,
    positions: ["Tâm Thế Của Bạn", "Năng Lượng Đối Phương", "Kết Nối & Hướng Đi"],
    description:
      "Soi chiếu sự hòa hợp Âm Dương cảm xúc, chữ Tín – Nghĩa trong quan hệ và cách nuôi dưỡng duyên lành.",
  },
};

const PHILOSOPHY_LENSES: Record<PhilosophyLens, { label: string; sub: string }> = {
  balanced: {
    label: "Song Hành Đạo – Nho",
    sub: "Dung hòa tâm tĩnh Vô Vi & chí bền Trung Dung",
  },
  daoism: {
    label: "Đạo Giáo · Vô Vi",
    sub: "Thuận tự nhiên, điều hòa Âm Dương, buông chấp niệm",
  },
  confucianism: {
    label: "Nho Giáo · Nhập Thế",
    sub: "Nhân Lễ Nghĩa Trí Tín, tu thân hành đạo",
  },
};

const SAMPLE_QUESTIONS = [
  "Công việc và tài chính của tôi trong 3 tháng tới nên tiến hay nên thủ?",
  "Điều gì tôi cần thấu hiểu nhất trong chuyện tình cảm hiện tại?",
  "Làm sao để cân bằng giữa lý tưởng cá nhân và trách nhiệm gia đình?",
];

function shuffleDeck(deck: TarotCardData[]): TarotCardData[] {
  const copy = [...deck];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface TarotStudioProps {
  onSaveReading: (reading: SavedReading) => void;
}

export default function TarotStudio({ onSaveReading }: TarotStudioProps) {
  const [spread, setSpread] = useState<SpreadType>("three");
  const [philosophyLens, setPhilosophyLens] = useState<PhilosophyLens>("balanced");
  const [birthDate, setBirthDate] = useState<string>("");
  const [question, setQuestion] = useState<string>("");
  const [deck, setDeck] = useState<TarotCardData[]>(() => shuffleDeck(MAJOR_ARCANA));
  const [drawn, setDrawn] = useState<DrawnTarotCard[]>([]);
  const [shuffling, setShuffling] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<TarotReading | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const config = SPREAD_CONFIG[spread];
  const drawnIds = useMemo(() => new Set(drawn.map((d) => d.card.id)), [drawn]);
  const isComplete = drawn.length === config.count;

  const destiny = useMemo(() => {
    if (!birthDate) return null;
    const year = Number(birthDate.split("-")[0]);
    return calculateBirthYearDestiny(year);
  }, [birthDate]);

  const handleSpreadChange = (next: SpreadType) => {
    setSpread(next);
    setDrawn([]);
    setReading(null);
    setError(null);
    setSavedNotice(false);
    setDeck(shuffleDeck(MAJOR_ARCANA));
  };

  const handleShuffle = () => {
    setShuffling(true);
    setDrawn([]);
    setReading(null);
    setError(null);
    setSavedNotice(false);
    setTimeout(() => {
      setDeck(shuffleDeck(MAJOR_ARCANA));
      setShuffling(false);
    }, 280);
  };

  const handlePickCard = (card: TarotCardData) => {
    if (drawnIds.has(card.id) || drawn.length >= config.count) return;
    const position = config.positions[drawn.length];
    const reversed = Math.random() < 0.28;
    const nextDrawn: DrawnTarotCard[] = [
      ...drawn,
      { card, position, reversed, revealed: false },
    ];
    setDrawn(nextDrawn);

    const targetId = card.id;
    setTimeout(() => {
      setDrawn((prev) =>
        prev.map((item) => (item.card.id === targetId ? { ...item, revealed: true } : item))
      );
    }, 120);
  };

  const handleAutoDraw = () => {
    const fresh = shuffleDeck(MAJOR_ARCANA);
    setDeck(fresh);
    const picked = fresh.slice(0, config.count).map((card, idx) => ({
      card,
      position: config.positions[idx],
      reversed: Math.random() < 0.28,
      revealed: false,
    }));
    setDrawn(picked);
    setReading(null);
    setError(null);
    setSavedNotice(false);

    picked.forEach((item, idx) => {
      setTimeout(() => {
        setDrawn((prev) =>
          prev.map((d) => (d.card.id === item.card.id ? { ...d, revealed: true } : d))
        );
      }, 140 + idx * 140);
    });
  };

  const handleInterpret = async () => {
    if (!isComplete) return;
    setLoading(true);
    setError(null);
    setReading(null);
    setSavedNotice(false);

    try {
      const data = await synthesizeTarotReading({
        spreadLabel: config.label,
        philosophyLens,
        question:
          question.trim() || "Xin thông điệp dẫn đường cho giai đoạn hiện tại của tôi.",
        drawn,
        destiny,
      });
      setReading(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra khi luận giải Tarot.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!reading) return;
    onSaveReading({
      id: `tarot-${Date.now()}`,
      kind: "tarot",
      kindLabel: "Tarot Đạo – Nho",
      title: reading.headline,
      subtitle: `${config.label} · ${PHILOSOPHY_LENSES[philosophyLens].label}`,
      summary: reading.coreMessage,
      createdAt: new Date().toLocaleString("vi-VN"),
      details: [
        `Đạo Giáo (${reading.daoistPerspective.principle}): ${reading.daoistPerspective.insight}`,
        `Nho Giáo (${reading.confucianPerspective.virtue}): ${reading.confucianPerspective.insight}`,
        `Cân bằng Âm Dương: ${reading.yinYangBalance}`,
        ...reading.cardInterpretations.map(
          (c) => `${c.position} — ${c.cardTitle} (${c.orientation}): ${c.analysis}`
        ),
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
            02 · Tarot Ẩn Chính Giao Hòa Đạo Giáo &amp; Nho Giáo
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#F3EFE6]">
            Trải Bài Tarot Minh Triết Đông – Tây
          </h2>
          <p className="text-sm sm:text-base text-[#A9B2C2] leading-relaxed">
            {config.description}
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center p-1 bg-[#131722] border border-white/10 rounded-lg self-start lg:self-auto"
          role="tablist"
          aria-label="Chọn kiểu trải bài Tarot"
        >
          {(Object.keys(SPREAD_CONFIG) as SpreadType[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={spread === key}
              onClick={() => handleSpreadChange(key)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                spread === key
                  ? "bg-[#C8A25A] text-[#0B0E14]"
                  : "text-[#A9B2C2] hover:text-[#F3EFE6]"
              }`}
            >
              {SPREAD_CONFIG[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Question, Philosophy Lens & Birth Date Panel */}
      <div className="bg-[#131722] border border-white/10 rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
          <div className="lg:col-span-6 space-y-2">
            <label htmlFor="tarot-question" className="block text-xs font-medium text-[#A9B2C2]">
              Đặt câu hỏi trong tâm trí trước khi rút bài
            </label>
            <input
              id="tarot-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Nhập câu hỏi về sự nghiệp, nhân duyên hoặc đạo xử thế..."
              className="w-full px-4 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] placeholder:text-[#A9B2C2]/45 focus:outline-none focus:border-[#C8A25A]"
            />
          </div>

          <div className="lg:col-span-3 space-y-2">
            <label htmlFor="tarot-dob" className="block text-xs font-medium text-[#A9B2C2]">
              Ngày tháng năm sinh (tùy chọn)
            </label>
            <input
              id="tarot-dob"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] font-mono tabular-nums focus:outline-none focus:border-[#C8A25A]"
            />
          </div>

          <div className="lg:col-span-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleShuffle}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#181D2B] border border-white/15 text-sm font-medium text-[#F3EFE6] hover:border-[#C8A25A]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              Tráo Bài
            </button>
            <button
              type="button"
              onClick={handleAutoDraw}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rút Nhanh
            </button>
          </div>
        </div>

        {/* Philosophy Lens Selector */}
        <div className="pt-4 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#A9B2C2] mr-1">Lăng kính triết học:</span>
            {(Object.keys(PHILOSOPHY_LENSES) as PhilosophyLens[]).map((lensKey) => (
              <button
                key={lensKey}
                type="button"
                onClick={() => setPhilosophyLens(lensKey)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  philosophyLens === lensKey
                    ? "bg-[#C8A25A] text-[#0B0E14] border-[#C8A25A]"
                    : "bg-[#0B0E14] text-[#A9B2C2] border-white/10 hover:border-white/25 hover:text-[#F3EFE6]"
                }`}
              >
                {PHILOSOPHY_LENSES[lensKey].label}
              </button>
            ))}
          </div>

          {destiny ? (
            <p className="text-xs text-[#C8A25A]">
              Bản mệnh: {destiny.canChi} · {destiny.napAm} · Hành {destiny.element} ({destiny.yinYang})
            </p>
          ) : (
            <p className="text-xs text-[#A9B2C2]">{PHILOSOPHY_LENSES[philosophyLens].sub}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#A9B2C2]">
          <span>Gợi ý:</span>
          {SAMPLE_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setQuestion(q)}
              className="text-left text-[#A9B2C2] hover:text-[#C8A25A] underline decoration-white/20 underline-offset-4 transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Face-Down Deck Fan */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#A9B2C2]">
          <span>
            Chọn trực tiếp{" "}
            <strong className="text-[#F3EFE6] font-mono tabular-nums">
              {drawn.length}/{config.count}
            </strong>{" "}
            lá bài theo trực giác của bạn
          </span>
          {drawn.length > 0 && (
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 text-[#A9B2C2] hover:text-[#F3EFE6] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Trải lại từ đầu
            </button>
          )}
        </div>

        <div
          className={`grid grid-cols-6 sm:grid-cols-11 gap-2 sm:gap-2.5 transition-opacity duration-200 ${
            shuffling ? "opacity-40" : "opacity-100"
          }`}
        >
          {deck.map((card, idx) => {
            const picked = drawnIds.has(card.id);
            const disabled = picked || isComplete;
            return (
              <button
                key={card.id}
                type="button"
                disabled={disabled}
                onClick={() => handlePickCard(card)}
                aria-label={`Chọn lá bài thứ ${idx + 1}`}
                className={`group relative aspect-[3/4] rounded-md overflow-hidden border transition-transform duration-200 ${
                  picked
                    ? "opacity-20 scale-95 border-white/10 cursor-default"
                    : isComplete
                    ? "opacity-40 border-white/10 cursor-not-allowed"
                    : "border-[#C8A25A]/30 hover:-translate-y-2 hover:border-[#C8A25A] cursor-pointer"
                }`}
              >
                <img
                  src={TAROT_BACK_IMAGE}
                  alt="Mặt lưng lá bài Tarot"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Drawn Spread Showcase */}
      {drawn.length > 0 && (
        <div className="space-y-8 pt-4">
          <div
            className={`grid gap-6 ${
              config.count === 1
                ? "grid-cols-1 max-w-sm mx-auto"
                : "grid-cols-1 sm:grid-cols-3 max-w-5xl mx-auto"
            }`}
          >
            {drawn.map((item) => (
              <div key={item.card.id} className="space-y-3 text-center">
                <p className="text-xs uppercase tracking-[0.15em] text-[#C8A25A]">
                  {item.position}
                </p>

                <div className="tarot-perspective w-full aspect-[3/4] max-w-[260px] mx-auto">
                  <div
                    className={`tarot-card-inner relative w-full h-full ${
                      item.revealed ? "tarot-card-flipped" : ""
                    }`}
                  >
                    <div className="tarot-card-face absolute inset-0 rounded-xl overflow-hidden border border-[#C8A25A]/40 bg-[#131722]">
                      <img
                        src={TAROT_BACK_IMAGE}
                        alt="Lá bài đang úp"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="tarot-card-face tarot-card-front absolute inset-0 rounded-xl border border-[#C8A25A]/55 bg-[#121621] p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#C8A25A]">
                        <span>{item.card.numeral}</span>
                        <span>{item.card.element}</span>
                      </div>

                      <div
                        className={`flex flex-col items-center justify-center my-auto py-2 transition-transform ${
                          item.reversed ? "rotate-180" : ""
                        }`}
                      >
                        <TarotArcanaEngraving
                          id={item.card.id}
                          className="w-28 h-28 text-[#C8A25A]"
                        />
                      </div>

                      <div className="space-y-1 border-t border-[#C8A25A]/20 pt-2.5">
                        <p className="font-serif text-base font-semibold text-[#F3EFE6] leading-tight">
                          {item.card.viName}
                        </p>
                        <p className="text-[11px] text-[#A9B2C2]">
                          {item.card.name} · {item.reversed ? "Ngược" : "Xuôi"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Eastern Philosophy Footnotes on Each Drawn Card */}
                <div className="text-left bg-[#131722]/80 border border-white/10 rounded-lg p-3.5 space-y-1.5">
                  <p className="text-[11px] text-[#C8A25A] leading-relaxed">
                    Đạo Gia: <span className="text-[#F3EFE6]/90">{item.card.daoistArchetype}</span>
                  </p>
                  <p className="text-[11px] text-[#A9B2C2] leading-relaxed">
                    Nho Gia: <span className="text-[#F3EFE6]/85">{item.card.confucianVirtue}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interpret CTA */}
          {isComplete && (
            <div className="flex flex-col items-center gap-4">
              {error && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-950/40 border border-red-400/30 text-sm text-red-200 max-w-xl w-full">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={handleInterpret}
                className="px-8 py-3 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {loading
                  ? "Đang Luận Giải Tarot — Đạo Giáo & Nho Giáo..."
                  : reading
                  ? "Luận Giải Lại Với Lăng Kính Mới"
                  : "Luận Giải Tarot Theo Đạo Giáo & Nho Giáo"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* AI Tarot East-West Philosophical Monograph */}
      {reading && (
        <article className="bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-10 space-y-9">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs text-[#C8A25A]">
                Luận Giải Trải Bài · {config.label} · {PHILOSOPHY_LENSES[philosophyLens].label}
              </p>
              <h3 className="text-2xl sm:text-3xl font-serif font-semibold text-[#F3EFE6]">
                {reading.headline}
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
            {reading.coreMessage}
          </p>

          {/* Two Pillars: Taoism & Confucianism */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-7 border-t border-white/10">
            <div className="space-y-2.5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#C8A25A]">
                Đạo Giáo · Thuận Tự Nhiên &amp; Vô Vi
              </p>
              <h4 className="text-xl font-serif font-semibold text-[#F3EFE6]">
                {reading.daoistPerspective.principle}
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-[1.8]">
                {reading.daoistPerspective.insight}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#C8A25A]">
                Nho Giáo · Trung Dung &amp; Tu Thân Nhập Thế
              </p>
              <h4 className="text-xl font-serif font-semibold text-[#F3EFE6]">
                {reading.confucianPerspective.virtue}
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-[1.8]">
                {reading.confucianPerspective.insight}
              </p>
            </div>
          </div>

          {/* Yin-Yang Harmony Synthesis */}
          <div className="py-5 border-y border-white/10 space-y-1.5">
            <h4 className="text-sm font-serif font-semibold text-[#F3EFE6]">
              Thế Cân Bằng Âm Dương Giữa Đạo Gia (Tĩnh) &amp; Nho Gia (Động)
            </h4>
            <p className="text-sm text-[#A9B2C2] leading-relaxed">{reading.yinYangBalance}</p>
          </div>

          {/* Individual Card Interpretations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reading.cardInterpretations.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <p className="text-xs text-[#C8A25A]">
                  {item.position} · {item.orientation}
                </p>
                <h4 className="text-lg font-serif font-semibold text-[#F3EFE6]">
                  {item.cardTitle}
                </h4>
                <p className="text-sm text-[#A9B2C2] leading-relaxed">{item.analysis}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-white/10 items-start">
            <div className="lg:col-span-7 space-y-3">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Gợi Ý Hành Đạo &amp; Thực Hành
              </h4>
              <ol className="space-y-2.5 text-sm text-[#A9B2C2] leading-relaxed">
                {reading.actionSteps.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-xs text-[#C8A25A] mt-0.5 tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="lg:col-span-5 py-5 border-y border-[#C8A25A]/25">
              <p className="font-serif italic text-lg sm:text-xl text-[#F3EFE6] leading-relaxed">
                “{reading.affirmation}”
              </p>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
