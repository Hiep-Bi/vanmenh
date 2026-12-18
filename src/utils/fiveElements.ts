export type ElementName = "Kim" | "Mộc" | "Thủy" | "Hỏa" | "Thổ";

export interface ElementCycleInfo {
  element: ElementName;
  generates: ElementName; // Ta sinh (Tiết khí)
  generatedBy: ElementName; // Sinh ta (Tương sinh - Ấn tinh)
  overcomes: ElementName; // Ta khắc (Tài tinh)
  overcomeBy: ElementName; // Khắc ta (Quan sát - Tương khắc cần hóa giải)
  colors: string;
  directions: string;
  season: string;
  material: string;
}

export const FIVE_ELEMENTS_DATA: Record<ElementName, ElementCycleInfo> = {
  Kim: {
    element: "Kim",
    generates: "Thủy",
    generatedBy: "Thổ",
    overcomes: "Mộc",
    overcomeBy: "Hỏa",
    colors: "Trắng ngà, bạc ánh kim, vàng đất",
    directions: "Tây, Tây Bắc",
    season: "Mùa Thu",
    material: "Kim loại đồng, thạch anh trắng, gốm sứ",
  },
  Mộc: {
    element: "Mộc",
    generates: "Hỏa",
    generatedBy: "Thủy",
    overcomes: "Thổ",
    overcomeBy: "Kim",
    colors: "Xanh ngọc bích, xanh lam trầm, đen tuyền",
    directions: "Đông, Đông Nam",
    season: "Mùa Xuân",
    material: "Gỗ tự nhiên, cây xanh lá tròn, nước tĩnh",
  },
  Thủy: {
    element: "Thủy",
    generates: "Mộc",
    generatedBy: "Kim",
    overcomes: "Hỏa",
    overcomeBy: "Thổ",
    colors: "Xanh biển đậm, đen mực, trắng bạc",
    directions: "Bắc, Tây Bắc",
    season: "Mùa Đông",
    material: "Thủy tinh, nước lưu chuyển nhẹ, kim loại sáng",
  },
  Hỏa: {
    element: "Hỏa",
    generates: "Thổ",
    generatedBy: "Mộc",
    overcomes: "Kim",
    overcomeBy: "Thủy",
    colors: "Đỏ son trầm, hổ phách, xanh lục bảo",
    directions: "Nam, Đông",
    season: "Mùa Hạ",
    material: "Ánh sáng ấm, gỗ trầm, nến sáp ong",
  },
  Thổ: {
    element: "Thổ",
    generates: "Kim",
    generatedBy: "Hỏa",
    overcomes: "Thủy",
    overcomeBy: "Mộc",
    colors: "Vàng nâu đất, nâu trầm, đỏ đất ấm",
    directions: "Tây Nam, Đông Bắc",
    season: "Tứ Quý (Giao mùa)",
    material: "Đá tự nhiên, gốm đất nung, thạch anh vàng",
  },
};

const CAN = ["Canh", "Tân", "Nhâm", "Quý", "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ"];
const CHI = ["Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi"];

// Nạp Âm Ngũ Hành by pair of 60-year Sexagenary cycle index (0 = Giáp Tý)
const NAP_AM_TABLE: Array<{ name: string; element: ElementName }> = [
  { name: "Hải Trung Kim", element: "Kim" },
  { name: "Lư Trung Hỏa", element: "Hỏa" },
  { name: "Đại Lâm Mộc", element: "Mộc" },
  { name: "Lộ Bàng Thổ", element: "Thổ" },
  { name: "Kiếm Phong Kim", element: "Kim" },
  { name: "Sơn Đầu Hỏa", element: "Hỏa" },
  { name: "Giản Hạ Thủy", element: "Thủy" },
  { name: "Thành Đầu Thổ", element: "Thổ" },
  { name: "Bạch Lạp Kim", element: "Kim" },
  { name: "Dương Liễu Mộc", element: "Mộc" },
  { name: "Tuyền Trung Thủy", element: "Thủy" },
  { name: "Ốc Thượng Thổ", element: "Thổ" },
  { name: "Tích Lịch Hỏa", element: "Hỏa" },
  { name: "Tùng Bách Mộc", element: "Mộc" },
  { name: "Trường Lưu Thủy", element: "Thủy" },
  { name: "Sa Trung Kim", element: "Kim" },
  { name: "Sơn Hạ Hỏa", element: "Hỏa" },
  { name: "Bình Địa Mộc", element: "Mộc" },
  { name: "Bích Thượng Thổ", element: "Thổ" },
  { name: "Kim Bạch Kim", element: "Kim" },
  { name: "Phúc Đăng Hỏa", element: "Hỏa" },
  { name: "Thiên Hà Thủy", element: "Thủy" },
  { name: "Đại Trạch Thổ", element: "Thổ" },
  { name: "Thoa Xuyến Kim", element: "Kim" },
  { name: "Tang Đố Mộc", element: "Mộc" },
  { name: "Đại Khê Thủy", element: "Thủy" },
  { name: "Sa Trung Thổ", element: "Thổ" },
  { name: "Thiên Thượng Hỏa", element: "Hỏa" },
  { name: "Thạch Lựu Mộc", element: "Mộc" },
  { name: "Đại Hải Thủy", element: "Thủy" },
];

export interface BirthYearDestiny {
  year: number;
  canChi: string;
  yinYang: "Dương" | "Âm";
  napAm: string;
  element: ElementName;
  cycle: ElementCycleInfo;
  kuaGroup?: "Đông Tứ Mệnh" | "Tây Tứ Mệnh";
  kuaTrigram?: string;
}

const KUA_MAP: Record<number, { trigram: string; group: "Đông Tứ Mệnh" | "Tây Tứ Mệnh" }> = {
  1: { trigram: "Khảm (Thủy)", group: "Đông Tứ Mệnh" },
  2: { trigram: "Khôn (Thổ)", group: "Tây Tứ Mệnh" },
  3: { trigram: "Chấn (Mộc)", group: "Đông Tứ Mệnh" },
  4: { trigram: "Tốn (Mộc)", group: "Đông Tứ Mệnh" },
  6: { trigram: "Càn (Kim)", group: "Tây Tứ Mệnh" },
  7: { trigram: "Đoài (Kim)", group: "Tây Tứ Mệnh" },
  8: { trigram: "Cấn (Thổ)", group: "Tây Tứ Mệnh" },
  9: { trigram: "Ly (Hỏa)", group: "Đông Tứ Mệnh" },
};

function sumDigitsToSingle(n: number): number {
  let s = Math.abs(n);
  while (s > 9) {
    s = String(s)
      .split("")
      .reduce((a, b) => a + Number(b), 0);
  }
  return s;
}

export function calculateBirthYearDestiny(
  yearInput: string | number,
  gender?: string
): BirthYearDestiny | null {
  const year = Number(yearInput);
  if (!Number.isInteger(year) || year < 1924 || year > 2099) return null;

  const canIdx = year % 10;
  const chiIdx = year % 12;
  const canChi = `${CAN[canIdx]} ${CHI[chiIdx]}`;
  // Giáp(4), Bính(6), Mậu(8), Canh(0), Nhâm(2) -> Dương (even years)
  const yinYang: "Dương" | "Âm" = year % 2 === 0 ? "Dương" : "Âm";

  const cycleIdx = (((year - 1984) % 60) + 60) % 60;
  const pairIdx = Math.floor(cycleIdx / 2);
  const napAmObj = NAP_AM_TABLE[pairIdx] || NAP_AM_TABLE[0];

  let kuaGroup: "Đông Tứ Mệnh" | "Tây Tứ Mệnh" | undefined;
  let kuaTrigram: string | undefined;

  if (gender === "Nam" || gender === "Nữ") {
    const lastTwo = year % 100;
    const sum = sumDigitsToSingle(lastTwo);
    let kua: number;
    if (gender === "Nam") {
      kua = year < 2000 ? 10 - sum : 9 - sum;
      if (kua <= 0) kua += 9;
      if (kua === 5) kua = 2;
    } else {
      kua = year < 2000 ? sum + 5 : sum + 6;
      kua = sumDigitsToSingle(kua);
      if (kua === 5) kua = 8;
    }
    const kuaInfo = KUA_MAP[kua];
    if (kuaInfo) {
      kuaGroup = kuaInfo.group;
      kuaTrigram = kuaInfo.trigram;
    }
  }

  return {
    year,
    canChi,
    yinYang,
    napAm: napAmObj.name,
    element: napAmObj.element,
    cycle: FIVE_ELEMENTS_DATA[napAmObj.element],
    kuaGroup,
    kuaTrigram,
  };
}

export function normalizeElementName(val: string | undefined): ElementName {
  if (!val) return "Mộc";
  const lower = val.toLowerCase();
  if (lower.includes("kim")) return "Kim";
  if (lower.includes("mộc") || lower.includes("moc")) return "Mộc";
  if (lower.includes("thủy") || lower.includes("thuy")) return "Thủy";
  if (lower.includes("hỏa") || lower.includes("hoa")) return "Hỏa";
  if (lower.includes("thổ") || lower.includes("tho")) return "Thổ";
  return "Mộc";
}
