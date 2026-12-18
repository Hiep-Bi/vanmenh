import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Upload,
  RotateCcw,
  RefreshCw,
  Bookmark,
  Check,
  AlertCircle,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { PalmFaceReading, SavedReading } from "../types/divination";
import { captureVideoFrame, compressImageToBase64 } from "../utils/imageHelper";
import {
  calculateBirthYearDestiny,
  normalizeElementName,
} from "../utils/fiveElements";
import { findZodiacByDate } from "../data/zodiacSigns";
import {
  scanFaceWithOpenSourceVision,
  scanPalmWithOpenSourceVision,
} from "../ai/visionOcr";
import { synthesizeFaceReading, synthesizePalmReading } from "../ai/esotericEngine";
import FiveElementsDiagram from "./FiveElementsDiagram";
import palmSampleImg from "../assets/images/palmistry_study_1797582014575.jpg";
import faceSampleImg from "../assets/images/physiognomy_portrait_1797582015319.jpg";

const SAMPLE_IMAGES = {
  palm: palmSampleImg,
  face: faceSampleImg,
};

function getBirthSeasonElement(dateStr: string): string | null {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const month = parts[1];
  if (month >= 2 && month <= 4) return "Mùa Xuân (Vượng Mộc)";
  if (month >= 5 && month <= 7) return "Mùa Hạ (Vượng Hỏa)";
  if (month >= 8 && month <= 10) return "Mùa Thu (Vượng Kim)";
  return "Mùa Đông (Vượng Thủy)";
}

interface PalmFaceScannerProps {
  onSaveReading: (reading: SavedReading) => void;
}

export default function PalmFaceScanner({ onSaveReading }: PalmFaceScannerProps) {
  const [mode, setMode] = useState<"palm" | "face">("palm");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>("image/jpeg");
  const [gender, setGender] = useState<string>("Không xác định");
  const [birthDate, setBirthDate] = useState<string>("");
  const [focusQuestion, setFocusQuestion] = useState<string>("");

  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PalmFaceReading | null>(null);
  const [activeFeatureId, setActiveFeatureId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const destiny = useMemo(() => {
    if (!birthDate) return null;
    const year = Number(birthDate.split("-")[0]);
    return calculateBirthYearDestiny(year, gender);
  }, [birthDate, gender]);

  const birthSeason = useMemo(() => (birthDate ? getBirthSeasonElement(birthDate) : null), [birthDate]);
  const birthZodiac = useMemo(() => (birthDate ? findZodiacByDate(birthDate) : null), [birthDate]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async (requestedFacing?: "environment" | "user") => {
    setCameraError(null);
    setError(null);
    const targetFacing = requestedFacing ?? (mode === "face" ? "user" : "environment");
    setFacingMode(targetFacing);

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          "Trình duyệt không hỗ trợ truy cập camera trực tiếp. Vui lòng chọn Tải Ảnh Lên."
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: targetFacing },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);
      setPreviewUrl(null);
      setResult(null);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        "Không thể mở camera (có thể do chưa cấp quyền hoặc thiết bị không có camera). Bạn có thể tải ảnh từ máy hoặc dùng ảnh mẫu minh họa."
      );
    }
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const captured = captureVideoFrame(videoRef.current, facingMode === "user");
      setPreviewUrl(captured.dataUrl);
      setImageMime(captured.mimeType);
      setResult(null);
      setError(null);
      stopCamera();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể chụp khung hình.");
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP).");
      return;
    }
    stopCamera();
    setError(null);
    setResult(null);
    try {
      const compressed = await compressImageToBase64(file);
      setPreviewUrl(compressed.dataUrl);
      setImageMime(compressed.mimeType);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xử lý tệp hình ảnh.");
    }
  };

  const handleUseSample = async () => {
    stopCamera();
    setError(null);
    setResult(null);
    try {
      const compressed = await compressImageToBase64(SAMPLE_IMAGES[mode]);
      setPreviewUrl(compressed.dataUrl);
      setImageMime(compressed.mimeType);
    } catch {
      setError("Không thể tải ảnh mẫu minh họa.");
    }
  };

  const handleModeSwitch = (nextMode: "palm" | "face") => {
    if (nextMode === mode) return;
    stopCamera();
    setMode(nextMode);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setCameraError(null);
    setActiveFeatureId(null);
    setSavedNotice(false);
  };

  const handleAnalyze = async () => {
    if (!previewUrl) {
      setError("Vui lòng chụp ảnh hoặc tải lên bức ảnh trước khi phân tích.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    setSavedNotice(false);

    try {
      let readingData: PalmFaceReading;
      if (mode === "palm") {
        const ocr = await scanPalmWithOpenSourceVision(previewUrl);
        readingData = await synthesizePalmReading({
          ocr,
          destiny,
          birthDate: birthDate || undefined,
          gender,
          focusQuestion: focusQuestion.trim() || undefined,
        });
      } else {
        const ocr = await scanFaceWithOpenSourceVision(previewUrl);
        readingData = await synthesizeFaceReading({
          ocr,
          destiny,
          birthDate: birthDate || undefined,
          gender,
          focusQuestion: focusQuestion.trim() || undefined,
        });
      }

      setResult(readingData);
      if (readingData.detectedFeatures && readingData.detectedFeatures.length > 0) {
        setActiveFeatureId(readingData.detectedFeatures[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra khi phân tích ảnh.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!result || !result.isValidSubject) return;
    onSaveReading({
      id: `${mode}-${Date.now()}`,
      kind: mode,
      kindLabel: mode === "palm" ? "Chỉ Tay · Ngũ Hành" : "Nhân Tướng · Ngũ Hành",
      title: result.title,
      subtitle: `${result.archetypeLabel} · Hành ${result.fiveElements.dominantElement} · ${result.fiveElements.yinYangNature}`,
      summary: result.summary,
      createdAt: new Date().toLocaleString("vi-VN"),
      details: [
        `Ngũ Hành Tương Sinh (${result.fiveElements.supportingElement} → ${result.fiveElements.dominantElement}): ${result.fiveElements.generatingCycleNote}`,
        `Ngũ Hành Tương Khắc (${result.fiveElements.restrainingElement} → ${result.fiveElements.dominantElement}): ${result.fiveElements.overcomingCycleNote}`,
        `Phong Thủy: Phương vị ${result.fengShuiHarmony.auspiciousDirection} · Màu sắc ${result.fengShuiHarmony.balancingColors}. ${result.fengShuiHarmony.livingSpaceTip}`,
        ...result.detectedFeatures.map((f) => `${f.name}: ${f.observation} — ${f.meaning}`),
      ],
    });
    setSavedNotice(true);
  };

  return (
    <section className="space-y-10">
      {/* Header & Mode Segmented Control */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.18em] text-[#C8A25A]">
            01 · Thị Giác AI · Ngũ Hành Tương Sinh Tương Khắc &amp; Âm Dương Phong Thủy
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#F3EFE6]">
            {mode === "palm"
              ? "Quét Chỉ Tay, Ngũ Hành Tướng Mệnh & Phong Thủy"
              : "Luận Nhân Tướng Khuôn Mặt, Ngũ Hành & Phong Thủy"}
          </h2>
          <p className="text-sm sm:text-base text-[#A9B2C2] leading-relaxed">
            {mode === "palm"
              ? "Chụp trực tiếp lòng bàn tay hoặc tải ảnh lên. Hệ thống nhận diện đường chỉ tay, đối chiếu Ngũ Hành Tương Sinh – Tương Khắc với ngày tháng năm sinh và luận Âm Dương Phong Thủy cải vận."
              : "Chụp chân dung chính diện để AI quét tỷ lệ Tam Đình – Ngũ Quan, định hình Ngũ Hành khuôn mặt (Kim, Mộc, Thủy, Hỏa, Thổ), phân tích Sinh – Khắc và gợi ý Phong Thủy điều hòa khí sắc."}
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-[#131722] border border-white/10 rounded-lg self-start lg:self-auto shrink-0"
          role="tablist"
          aria-label="Chọn phương thức quét ảnh"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "palm"}
            onClick={() => handleModeSwitch("palm")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "palm"
                ? "bg-[#C8A25A] text-[#0B0E14]"
                : "text-[#A9B2C2] hover:text-[#F3EFE6]"
            }`}
          >
            Xem Chỉ Tay
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "face"}
            onClick={() => handleModeSwitch("face")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "face"
                ? "bg-[#C8A25A] text-[#0B0E14]"
                : "text-[#A9B2C2] hover:text-[#F3EFE6]"
            }`}
          >
            Xem Tướng Mặt
          </button>
        </div>
      </div>

      {/* Main 2-column Studio Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Capture / Preview Canvas (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="relative bg-[#131722] border border-white/10 rounded-xl overflow-hidden aspect-[4/3] flex items-center justify-center">
            {cameraActive ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${
                    facingMode === "user" ? "-scale-x-100" : ""
                  }`}
                />
                <svg
                  viewBox="0 0 400 300"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {mode === "palm" ? (
                    <g stroke="#C8A25A" strokeOpacity="0.65" fill="none" strokeWidth="1.2">
                      <rect
                        x="75"
                        y="30"
                        width="250"
                        height="240"
                        rx="24"
                        strokeDasharray="6 6"
                      />
                      <path
                        d="M150 245 C140 200, 120 175, 118 135 C116 115, 134 115, 138 140 L144 105 C146 78, 164 78, 164 106 L172 68 C174 44, 194 44, 194 72 L198 104 L208 62 C212 40, 230 44, 228 72 L226 112 L242 84 C250 68, 266 78, 258 104 L244 172 C240 205, 224 232, 212 245"
                        strokeOpacity="0.5"
                      />
                    </g>
                  ) : (
                    <g stroke="#C8A25A" strokeOpacity="0.65" fill="none" strokeWidth="1.2">
                      <ellipse cx="200" cy="148" rx="82" ry="108" strokeDasharray="6 6" />
                      <line x1="126" y1="114" x2="274" y2="114" strokeOpacity="0.45" />
                      <line x1="122" y1="176" x2="278" y2="176" strokeOpacity="0.45" />
                      <line x1="200" y1="40" x2="200" y2="256" strokeOpacity="0.3" />
                    </g>
                  )}
                </svg>

                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-3 bg-[#0B0E14]/85 backdrop-blur-sm border border-white/10 rounded-lg px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      startCamera(facingMode === "user" ? "environment" : "user")
                    }
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#F3EFE6] hover:text-[#C8A25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Đổi Camera
                  </button>
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    Chụp Ảnh Ngay
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A9B2C2] hover:text-[#F3EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Đóng
                  </button>
                </div>
              </>
            ) : previewUrl ? (
              <div className="relative w-full h-full">
                <img
                  src={previewUrl}
                  alt={
                    mode === "palm"
                      ? "Ảnh bàn tay chuẩn bị quét chỉ tay AI"
                      : "Ảnh chân dung chuẩn bị phân tích nhân tướng AI"
                  }
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain bg-[#0B0E14]"
                />

                {result?.isValidSubject && result.detectedFeatures.length > 0 && (
                  <div className="absolute inset-0 pointer-events-none">
                    {result.detectedFeatures.map((feat, idx) => {
                      const x = Math.min(92, Math.max(8, feat.x));
                      const y = Math.min(92, Math.max(8, feat.y));
                      const isActive = activeFeatureId === feat.id;
                      return (
                        <button
                          key={feat.id}
                          type="button"
                          onClick={() => setActiveFeatureId(feat.id)}
                          style={{ left: `${x}%`, top: `${y}%` }}
                          className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full transition-transform cursor-pointer ${
                            isActive ? "scale-110 z-20" : "z-10 hover:scale-105"
                          }`}
                          aria-label={`Xem vùng nhận diện ${feat.name}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-semibold border transition-colors ${
                              isActive
                                ? "bg-[#C8A25A] text-[#0B0E14] border-[#F3EFE6]"
                                : "bg-[#0B0E14]/90 text-[#C8A25A] border-[#C8A25A]"
                            }`}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#0B0E14]/90 border border-[#C8A25A]/40 text-[11px] text-[#F3EFE6] whitespace-nowrap">
                            {feat.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {loading && (
                  <div className="absolute inset-0 bg-[#0B0E14]/75 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-6 text-center">
                    <div className="w-10 h-10 rounded-full border-2 border-[#C8A25A]/30 border-t-[#C8A25A] animate-spin" />
                    <p className="font-serif text-lg text-[#F3EFE6]">
                      Đang quét hình thái, Ngũ Hành &amp; Âm Dương Phong Thủy...
                    </p>
                    <p className="text-xs text-[#A9B2C2] max-w-xs">
                      Hệ thống thị giác AI đang đối chiếu đường nét trên ảnh cùng quy luật Tương Sinh
                      – Tương Khắc.
                    </p>
                  </div>
                )}

                {!loading && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl(null);
                      setResult(null);
                      setError(null);
                    }}
                    className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B0E14]/85 border border-white/15 text-xs text-[#F3EFE6] hover:border-[#C8A25A] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Chọn Ảnh Khác
                  </button>
                )}
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  handleFileChange(file);
                }}
                className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center"
              >
                <img
                  src={SAMPLE_IMAGES[mode]}
                  alt={mode === "palm" ? "Ảnh minh họa bàn tay" : "Ảnh minh họa nhân tướng"}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-25"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/75 to-[#0B0E14]/55" />

                <div className="relative z-10 max-w-md space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#C8A25A]">
                      {mode === "palm" ? "Hướng Dẫn Chụp Bàn Tay" : "Hướng Dẫn Chụp Khuôn Mặt"}
                    </p>
                    <h3 className="text-2xl font-serif text-[#F3EFE6]">
                      {mode === "palm"
                        ? "Mở rộng lòng bàn tay dưới ánh sáng tự nhiên"
                        : "Chụp chính diện rõ trán, ánh mắt và ngũ quan"}
                    </h3>
                    <p className="text-sm text-[#A9B2C2] leading-relaxed">
                      {mode === "palm"
                        ? "Nam ưu tiên tay trái, nữ ưu tiên tay phải — hoặc chụp bàn tay thuận. Tránh bóng đổ gắt để AI quét rõ đường chỉ."
                        : "Không đeo kính râm, giữ biểu cảm tự nhiên và nguồn sáng đều hai bên khuôn mặt."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => startCamera()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      Mở Camera Chụp
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#181D2B] border border-white/15 text-[#F3EFE6] text-sm font-medium hover:border-[#C8A25A]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      Tải Ảnh Lên
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleUseSample}
                    className="inline-flex items-center gap-1.5 text-xs text-[#C8A25A] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Dùng ảnh mẫu phòng trưng bày để thử nghiệm AI ngay
                  </button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="hidden"
            />
          </div>

          {cameraError && (
            <div className="flex items-start gap-3 p-4 rounded-lg bg-[#181D2B] border border-amber-500/30 text-sm text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>{cameraError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#A9B2C2]">
            <span>Hỗ trợ camera trực tiếp · Ảnh JPG, PNG, WebP · Xử lý riêng tư không lưu máy chủ</span>
            <div className="flex items-center gap-4">
              {!cameraActive && (
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="text-[#F3EFE6] hover:text-[#C8A25A] transition-colors cursor-pointer"
                >
                  Chụp bằng camera
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[#F3EFE6] hover:text-[#C8A25A] transition-colors cursor-pointer"
              >
                Tải tệp khác
              </button>
            </div>
          </div>
        </div>

        {/* Right: Context Inputs & Live Five Elements Destiny Preview (5 cols) */}
        <div className="lg:col-span-5 bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-7 space-y-6">
          <div className="space-y-1 border-b border-white/10 pb-4">
            <h3 className="text-xl font-serif text-[#F3EFE6]">
              Thông Tin Bản Mệnh &amp; Phong Thủy
            </h3>
            <p className="text-xs text-[#A9B2C2]">
              Nhập ngày tháng năm sinh để đối chiếu Ngũ Hành Tương Sinh – Tương Khắc và Bát Trạch
              cùng hình tướng trên ảnh.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="scan-gender" className="block text-xs font-medium text-[#A9B2C2]">
                Giới tính (lập Bát Trạch)
              </label>
              <select
                id="scan-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] focus:outline-none focus:border-[#C8A25A]"
              >
                <option value="Không xác định">Không xác định</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="scan-dob" className="block text-xs font-medium text-[#A9B2C2]">
                Ngày tháng năm sinh (Dương lịch)
              </label>
              <input
                id="scan-dob"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] font-mono tabular-nums focus:outline-none focus:border-[#C8A25A]"
              />
            </div>
          </div>

          {/* Instant Can Chi / Nap Am / Bat Trach Calculation Preview */}
          {destiny && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 p-4 rounded-lg bg-[#0B0E14] border border-[#C8A25A]/25 text-xs">
              <div>
                <dt className="text-[#A9B2C2]">Can Chi &amp; Âm Dương</dt>
                <dd className="text-[#F3EFE6] font-medium mt-0.5">
                  {destiny.canChi} · {destiny.yinYang}
                </dd>
              </div>
              <div>
                <dt className="text-[#A9B2C2]">Nạp Âm Ngũ Hành</dt>
                <dd className="text-[#C8A25A] font-medium mt-0.5">
                  {destiny.napAm} ({destiny.element})
                </dd>
              </div>
              <div>
                <dt className="text-[#A9B2C2]">Tương Sinh · Tương Khắc</dt>
                <dd className="text-[#F3EFE6] mt-0.5">
                  {destiny.cycle.generatedBy} sinh · {destiny.cycle.overcomeBy} khắc
                </dd>
              </div>
              <div>
                <dt className="text-[#A9B2C2]">
                  {destiny.kuaGroup ? "Bát Trạch Phong Thủy" : "Tiết Khí & Chòm Sao"}
                </dt>
                <dd className="text-[#F3EFE6] mt-0.5">
                  {destiny.kuaGroup
                    ? `${destiny.kuaTrigram} · ${destiny.kuaGroup}`
                    : `${birthSeason ?? ""}${birthZodiac ? ` · ${birthZodiac.viName}` : ""}`}
                </dd>
              </div>
            </dl>
          )}

          <div className="space-y-2">
            <label htmlFor="scan-question" className="block text-xs font-medium text-[#A9B2C2]">
              Điều bạn đang trăn trở (tùy chọn)
            </label>
            <textarea
              id="scan-question"
              rows={3}
              placeholder={
                mode === "palm"
                  ? "Ví dụ: Tôi muốn biết hướng sự nghiệp và cách bố trí bàn làm việc hợp mệnh..."
                  : "Ví dụ: Hình tướng khuôn mặt tôi thuộc hành gì và nên hóa giải tương khắc ra sao?"
              }
              value={focusQuestion}
              onChange={(e) => setFocusQuestion(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E14] border border-white/10 text-sm text-[#F3EFE6] placeholder:text-[#A9B2C2]/40 focus:outline-none focus:border-[#C8A25A] resize-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-950/40 border border-red-400/30 text-sm text-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            disabled={loading || !previewUrl}
            onClick={handleAnalyze}
            className="w-full py-3 px-6 rounded-lg bg-[#C8A25A] text-[#0B0E14] text-sm font-semibold hover:bg-[#d8b46d] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {loading
              ? "Đang Phân Tích Tướng Mệnh & Ngũ Hành..."
              : mode === "palm"
              ? "Quét Chỉ Tay & Luận Ngũ Hành Phong Thủy"
              : "Quét Tướng Mặt & Luận Ngũ Hành Phong Thủy"}
          </button>

          <dl className="grid grid-cols-2 gap-4 pt-3 border-t border-white/10 text-xs">
            <div>
              <dt className="text-[#A9B2C2]">Đối chiếu Ngũ Hành</dt>
              <dd className="text-[#F3EFE6] mt-1">
                Đồ hình Tương Sinh – Tương Khắc &amp; Âm Dương
              </dd>
            </div>
            <div>
              <dt className="text-[#A9B2C2]">Phong Thủy cải vận</dt>
              <dd className="text-[#F3EFE6] mt-1">Phương vị, sắc màu &amp; không gian sống</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Invalid Image Guidance */}
      {result && !result.isValidSubject && (
        <div className="p-6 sm:p-8 rounded-xl bg-[#131722] border border-amber-500/30 space-y-3">
          <h3 className="text-xl font-serif text-amber-200">Ảnh chưa đạt chuẩn nhận diện</h3>
          <p className="text-sm text-[#F3EFE6] leading-relaxed">{result.invalidReason}</p>
        </div>
      )}

      {/* Editorial Reading Result */}
      {result && result.isValidSubject && (
        <article className="bg-[#131722] border border-white/10 rounded-xl p-6 sm:p-10 space-y-10">
          {/* Monograph Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-white/10 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8A25A] tracking-wide">
                <span>{mode === "palm" ? "Hồ Sơ Thủ Tướng Học" : "Hồ Sơ Nhân Tướng Học"}</span>
                <span aria-hidden="true">·</span>
                <span>{result.archetypeLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Hành {result.fiveElements?.dominantElement || result.elementalProfile}</span>
                {result.fiveElements?.yinYangNature && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{result.fiveElements.yinYangNature}</span>
                  </>
                )}
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif font-semibold text-[#F3EFE6]">
                {result.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={savedNotice}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-[#F3EFE6] hover:border-[#C8A25A] disabled:border-[#C8A25A]/50 disabled:text-[#C8A25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
            >
              {savedNotice ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {savedNotice ? "Đã Lưu Hồ Sơ" : "Lưu Vào Hồ Sơ"}
            </button>
          </div>

          {/* Editorial Drop-Cap Summary */}
          <p className="max-w-3xl text-base text-[#F3EFE6]/90 leading-[1.85] first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:text-[#C8A25A] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
            {result.summary}
          </p>

          {/* Ngũ Hành Tương Sinh – Tương Khắc & Âm Dương Phong Thủy Section */}
          {result.fiveElements && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-white/10 items-center">
              <div className="lg:col-span-5 flex flex-col items-center">
                <FiveElementsDiagram
                  dominantElement={normalizeElementName(result.fiveElements.dominantElement)}
                  supportingElement={normalizeElementName(result.fiveElements.supportingElement)}
                  restrainingElement={normalizeElementName(result.fiveElements.restrainingElement)}
                />
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#C8A25A]">
                    Ngũ Hành Tương Sinh – Tương Khắc &amp; Khí Âm Dương
                  </p>
                  <h4 className="text-2xl font-serif font-semibold text-[#F3EFE6]">
                    Hình Tướng Hành {result.fiveElements.dominantElement} ·{" "}
                    {result.fiveElements.yinYangNature}
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#C8A25A]">
                      Vòng Tương Sinh · {result.fiveElements.supportingElement} trợ{" "}
                      {result.fiveElements.dominantElement}
                    </p>
                    <p className="text-sm text-[#A9B2C2] leading-relaxed">
                      {result.fiveElements.generatingCycleNote}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#E89B7E]">
                      Vòng Tương Khắc · Tiết chế hành {result.fiveElements.restrainingElement}
                    </p>
                    <p className="text-sm text-[#A9B2C2] leading-relaxed">
                      {result.fiveElements.overcomingCycleNote}
                    </p>
                  </div>
                </div>

                {result.fengShuiHarmony && (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-white/10 text-sm">
                    <div>
                      <dt className="text-xs text-[#C8A25A]">Phương vị Phong Thủy cát lợi</dt>
                      <dd className="text-[#F3EFE6] mt-1">
                        {result.fengShuiHarmony.auspiciousDirection}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#C8A25A]">Màu sắc &amp; chất liệu điều hòa</dt>
                      <dd className="text-[#F3EFE6] mt-1">
                        {result.fengShuiHarmony.balancingColors}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#A9B2C2]">Bố trí không gian sống &amp; làm việc</dt>
                      <dd className="text-[#A9B2C2] mt-1 leading-relaxed">
                        {result.fengShuiHarmony.livingSpaceTip}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#A9B2C2]">Phép dưỡng khí cân bằng Âm Dương</dt>
                      <dd className="text-[#A9B2C2] mt-1 leading-relaxed">
                        {result.fengShuiHarmony.dailyRitual}
                      </dd>
                    </div>
                  </dl>
                )}
              </div>
            </div>
          )}

          {/* Detected Features Interactive Catalog */}
          <div className="space-y-4 pt-8 border-t border-white/10">
            <div className="flex items-baseline justify-between gap-4">
              <h4 className="text-lg font-serif text-[#F3EFE6]">
                {mode === "palm"
                  ? "Các Đường Chỉ & Vùng Nhận Diện Trên Ảnh"
                  : "Phân Tích Tam Đình & Ngũ Quan Nhận Diện"}
              </h4>
              <span className="text-xs text-[#A9B2C2]">
                Chọn mục để định vị trên bức ảnh phía trên
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {result.detectedFeatures.map((feat, idx) => {
                const isActive = activeFeatureId === feat.id;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => setActiveFeatureId(feat.id)}
                    className={`text-left p-5 rounded-lg border transition-colors cursor-pointer space-y-2.5 ${
                      isActive
                        ? "bg-[#181D2B] border-[#C8A25A]/70"
                        : "bg-[#0B0E14]/60 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-base font-serif font-semibold text-[#F3EFE6]">
                        {String(idx + 1).padStart(2, "0")}. {feat.name}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-[#A9B2C2]">
                        {Math.round(feat.x)}%, {Math.round(feat.y)}%
                      </span>
                    </div>
                    <p className="text-xs text-[#C8A25A] leading-relaxed">
                      Quan sát trực quan: {feat.observation}
                    </p>
                    <p className="text-sm text-[#A9B2C2] leading-relaxed">{feat.meaning}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Three Life Domains Hairline Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-white/10">
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Sự Nghiệp &amp; Tài Lộc
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">
                {result.lifeDomains.careerAndWealth}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Tình Duyên &amp; Gia Đạo
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">
                {result.lifeDomains.loveAndFamily}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Sinh Khí &amp; Nội Tâm
              </h4>
              <p className="text-sm text-[#A9B2C2] leading-relaxed">
                {result.lifeDomains.vitalityAndMind}
              </p>
            </div>
          </div>

          {/* Career Direction & 5-Year Forecast (2026 - 2030) */}
          {(result.recommendedPaths?.length > 0 || result.multiYearForecast?.length > 0) && (
            <div className="space-y-8 pt-8 border-t border-white/10">
              {result.recommendedPaths?.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#C8A25A]">
                    Định Hướng Sự Nghiệp · Nên Đi Theo Lĩnh Vực Nào
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {result.recommendedPaths.map((pathItem, idx) => (
                      <div
                        key={idx}
                        className="flex gap-3 p-4 rounded-lg bg-[#0B0E14]/60 border border-white/10 text-sm text-[#F3EFE6]/90 leading-relaxed"
                      >
                        <span className="font-mono text-xs text-[#C8A25A] mt-0.5 tabular-nums shrink-0">
                          0{idx + 1}.
                        </span>
                        <span>{pathItem}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.multiYearForecast?.length > 0 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#C8A25A]">
                      Lộ Trình Vận Trình 5 Năm Tới (2026 – 2030)
                    </p>
                    <h4 className="text-xl font-serif font-semibold text-[#F3EFE6]">
                      Biến Chuyển Sự Nghiệp &amp; Thời Vận Qua Từng Năm
                    </h4>
                  </div>

                  <div className="divide-y divide-white/10 border-y border-white/10">
                    {result.multiYearForecast.map((yr) => (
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
                          <p className="text-sm text-[#A9B2C2] leading-relaxed">
                            {yr.opportunity}
                          </p>
                          <p className="text-xs text-[#C8A25A]/90 leading-relaxed">
                            Định hướng: {yr.advice}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Practical Guidance & Pull Quote */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-white/10 items-start">
            <div className="lg:col-span-7 space-y-3">
              <h4 className="text-base font-serif font-semibold text-[#F3EFE6]">
                Lời Khuyên Cân Bằng &amp; Phát Huy
              </h4>
              <ol className="space-y-2.5 text-sm text-[#A9B2C2] leading-relaxed">
                {result.guidance.map((tip, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-xs text-[#C8A25A] mt-0.5 tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-5 py-5 border-y border-[#C8A25A]/25">
              <p className="font-serif italic text-lg sm:text-xl text-[#F3EFE6] leading-relaxed">
                “{result.closingQuote}”
              </p>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
