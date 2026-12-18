import React, { useState } from "react";
import { X, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { SavedReading } from "../types/divination";

interface ArchiveDrawerProps {
  open: boolean;
  readings: SavedReading[];
  onClose: () => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function ArchiveDrawer({
  open,
  readings,
  onClose,
  onDelete,
  onClearAll,
}: ArchiveDrawerProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Hồ sơ luận giải đã lưu"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-lg bg-[#0E121B] border-l border-white/10 h-full flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-white/10">
          <div>
            <h2 className="text-xl font-serif font-semibold text-[#F3EFE6]">
              Hồ Sơ Luận Giải Đã Lưu
            </h2>
            <p className="text-xs text-[#A9B2C2] mt-0.5 tabular-nums">
              {readings.length} bản ghi lưu trữ cục bộ trên thiết bị này
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hồ sơ lưu trữ"
            className="p-2 rounded-lg text-[#A9B2C2] hover:text-[#F3EFE6] hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {readings.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="font-serif text-lg text-[#F3EFE6]">Chưa có hồ sơ nào được lưu</p>
              <p className="text-sm text-[#A9B2C2] max-w-xs mx-auto leading-relaxed">
                Sau khi quét chỉ tay, nhân tướng, rút bài Tarot hoặc tra cứu thần số học, nhấn
                “Lưu Vào Hồ Sơ” để xem lại bất cứ lúc nào.
              </p>
            </div>
          ) : (
            readings.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <article
                  key={item.id}
                  className="p-5 rounded-xl bg-[#131722] border border-white/10 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-[#C8A25A]">
                        {item.kindLabel} ·{" "}
                        <span className="text-[#A9B2C2] font-mono tabular-nums">
                          {item.createdAt}
                        </span>
                      </p>
                      <h3 className="text-base font-serif font-semibold text-[#F3EFE6]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#A9B2C2]">{item.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Xóa hồ sơ ${item.title}`}
                      className="p-1.5 text-[#A9B2C2] hover:text-red-400 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-[#F3EFE6]/85 leading-relaxed">{item.summary}</p>

                  {item.details.length > 0 && (
                    <div className="pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C8A25A] hover:underline cursor-pointer"
                      >
                        {isExpanded ? (
                          <>
                            Thu gọn chi tiết <ChevronUp className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            Xem chi tiết luận giải <ChevronDown className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>

                      {isExpanded && (
                        <ul className="mt-3 space-y-2 text-xs text-[#A9B2C2] leading-relaxed">
                          {item.details.map((line, i) => (
                            <li key={i} className="pb-2 border-b border-white/5 last:border-b-0">
                              {line}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        {readings.length > 0 && (
          <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs text-red-300 hover:text-red-200 transition-colors cursor-pointer"
            >
              Xóa toàn bộ hồ sơ
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#181D2B] border border-white/15 text-xs font-medium text-[#F3EFE6] hover:border-[#C8A25A] transition-colors cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
