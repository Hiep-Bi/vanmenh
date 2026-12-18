import React from "react";
import { ElementName, FIVE_ELEMENTS_DATA } from "../utils/fiveElements";

// Pentagon layout clockwise in Generating (Tương Sinh) order:
// Top: Hỏa (160, 36) -> Top-Right: Thổ (274, 118) -> Bottom-Right: Kim (230, 250)
// -> Bottom-Left: Thủy (90, 250) -> Top-Left: Mộc (46, 118)
const NODES: Array<{ el: ElementName; x: number; y: number; sub: string }> = [
  { el: "Hỏa", x: 160, y: 40, sub: "Nam" },
  { el: "Thổ", x: 274, y: 120, sub: "Trung" },
  { el: "Kim", x: 230, y: 248, sub: "Tây" },
  { el: "Thủy", x: 90, y: 248, sub: "Bắc" },
  { el: "Mộc", x: 46, y: 120, sub: "Đông" },
];

const GENERATING_EDGES: Array<[ElementName, ElementName]> = [
  ["Mộc", "Hỏa"],
  ["Hỏa", "Thổ"],
  ["Thổ", "Kim"],
  ["Kim", "Thủy"],
  ["Thủy", "Mộc"],
];

const OVERCOMING_EDGES: Array<[ElementName, ElementName]> = [
  ["Mộc", "Thổ"],
  ["Thổ", "Thủy"],
  ["Thủy", "Hỏa"],
  ["Hỏa", "Kim"],
  ["Kim", "Mộc"],
];

function getNode(el: ElementName) {
  return NODES.find((n) => n.el === el) || NODES[0];
}

function shortenLine(x1: number, y1: number, x2: number, y2: number, padStart = 28, padEnd = 30) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x1: x1 + (dx / len) * padStart,
    y1: y1 + (dy / len) * padStart,
    x2: x2 - (dx / len) * padEnd,
    y2: y2 - (dy / len) * padEnd,
  };
}

interface FiveElementsDiagramProps {
  dominantElement: ElementName;
  supportingElement?: ElementName;
  restrainingElement?: ElementName;
}

export default function FiveElementsDiagram({
  dominantElement,
  supportingElement,
  restrainingElement,
}: FiveElementsDiagramProps) {
  const cycle = FIVE_ELEMENTS_DATA[dominantElement];
  const supp = supportingElement || cycle.generatedBy;
  const rest = restrainingElement || cycle.overcomeBy;

  return (
    <div className="flex flex-col items-center space-y-3">
      <svg
        viewBox="0 0 320 296"
        className="w-full max-w-[300px] h-auto"
        role="img"
        aria-label={`Đồ hình Ngũ Hành Tương Sinh Tương Khắc với hành chủ đạo ${dominantElement}`}
      >
        <defs>
          <marker
            id="arrow-sinh"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#C8A25A" />
          </marker>
          <marker
            id="arrow-khac"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#D97757" />
          </marker>
          <marker
            id="arrow-muted"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="4.5"
            markerHeight="4.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 2 L 7 5 L 0 8 z" fill="rgba(243,239,230,0.28)" />
          </marker>
        </defs>

        {/* Subtle Yin-Yang Taiji center watermark emblem */}
        <g transform="translate(160 156)" opacity="0.22">
          <circle r="22" fill="none" stroke="#C8A25A" strokeWidth="1" />
          <path
            d="M 0 -22 A 11 11 0 0 1 0 0 A 11 11 0 0 0 0 22 A 22 22 0 0 1 0 -22 Z"
            fill="#C8A25A"
            fillOpacity="0.45"
          />
          <circle cx="0" cy="-11" r="2.6" fill="#0B0E14" />
          <circle cx="0" cy="11" r="2.6" fill="#C8A25A" />
        </g>

        {/* Inner Star: Tương Khắc (Overcoming) */}
        {OVERCOMING_EDGES.map(([from, to]) => {
          const a = getNode(from);
          const b = getNode(to);
          const seg = shortenLine(a.x, a.y, b.x, b.y, 27, 29);
          const isKeyOvercome =
            (from === rest && to === dominantElement) ||
            (from === dominantElement && to === cycle.overcomes);
          return (
            <line
              key={`khac-${from}-${to}`}
              x1={seg.x1}
              y1={seg.y1}
              x2={seg.x2}
              y2={seg.y2}
              stroke={isKeyOvercome ? "#D97757" : "rgba(243,239,230,0.16)"}
              strokeWidth={isKeyOvercome ? "1.6" : "1"}
              strokeDasharray="3 4"
              markerEnd={isKeyOvercome ? "url(#arrow-khac)" : "url(#arrow-muted)"}
            />
          );
        })}

        {/* Outer Pentagon: Tương Sinh (Generating) */}
        {GENERATING_EDGES.map(([from, to]) => {
          const a = getNode(from);
          const b = getNode(to);
          const seg = shortenLine(a.x, a.y, b.x, b.y, 27, 29);
          const isKeyGenerate =
            (from === supp && to === dominantElement) ||
            (from === dominantElement && to === cycle.generates);
          return (
            <line
              key={`sinh-${from}-${to}`}
              x1={seg.x1}
              y1={seg.y1}
              x2={seg.x2}
              y2={seg.y2}
              stroke={isKeyGenerate ? "#C8A25A" : "rgba(243,239,230,0.28)"}
              strokeWidth={isKeyGenerate ? "2" : "1.1"}
              markerEnd={isKeyGenerate ? "url(#arrow-sinh)" : "url(#arrow-muted)"}
            />
          );
        })}

        {/* 5 Element Nodes */}
        {NODES.map((node) => {
          const isDominant = node.el === dominantElement;
          const isSupporting = node.el === supp;
          const isRestraining = node.el === rest;

          const fill = isDominant
            ? "#C8A25A"
            : isSupporting
            ? "#1A2233"
            : isRestraining
            ? "#2A1816"
            : "#0E121B";

          const stroke = isDominant
            ? "#F3EFE6"
            : isSupporting
            ? "#C8A25A"
            : isRestraining
            ? "#D97757"
            : "rgba(255,255,255,0.22)";

          const textColor = isDominant ? "#0B0E14" : "#F3EFE6";
          const subColor = isDominant
            ? "#0B0E14"
            : isRestraining
            ? "#F0A890"
            : "#A9B2C2";

          return (
            <g key={node.el} transform={`translate(${node.x}, ${node.y})`}>
              <circle r="24" fill={fill} stroke={stroke} strokeWidth={isDominant ? "2" : "1.2"} />
              <text
                y="-1"
                textAnchor="middle"
                fill={textColor}
                fontSize="12"
                fontFamily="Playfair Display, serif"
                fontWeight="600"
              >
                {node.el}
              </text>
              <text
                y="12"
                textAnchor="middle"
                fill={subColor}
                fontSize="8.5"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {isDominant
                  ? "Chủ Mệnh"
                  : isSupporting
                  ? "Tương Sinh"
                  : isRestraining
                  ? "Tương Khắc"
                  : node.sub}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[#A9B2C2]">
        <span>
          <strong className="text-[#C8A25A] font-medium">Nét liền</strong> · Vòng Tương Sinh
        </span>
        <span aria-hidden="true">·</span>
        <span>
          <strong className="text-[#D97757] font-medium">Nét đứt</strong> · Vòng Tương Khắc
        </span>
      </div>
    </div>
  );
}
