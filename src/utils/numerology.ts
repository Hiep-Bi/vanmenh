import { NumerologyCalculation } from "../types/divination";

const LETTER_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const VOWELS = new Set(["A", "E", "I", "O", "U"]);

function normalizeVietnameseName(input: string): string {
  return input
    .replace(/Đ/g, "D")
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z\s]/g, "");
}

function reduceNumber(n: number, keepMaster = true): number {
  let current = Math.abs(Math.floor(n));
  while (current > 9) {
    if (keepMaster && (current === 11 || current === 22 || current === 33)) {
      return current;
    }
    current = String(current)
      .split("")
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return current;
}

function isVowelInWord(word: string, index: number): boolean {
  const ch = word[index];
  if (VOWELS.has(ch)) return true;
  if (ch === "Y") {
    const prev = index > 0 ? word[index - 1] : "";
    const next = index < word.length - 1 ? word[index + 1] : "";
    return !VOWELS.has(prev) && !VOWELS.has(next);
  }
  return false;
}

const ARROW_DEFINITIONS: Array<{
  digits: [number, number, number];
  presentName: string;
  presentSummary: string;
  absentName?: string;
  absentSummary?: string;
}> = [
  {
    digits: [1, 2, 3],
    presentName: "Mũi Tên Kế Hoạch (1-2-3)",
    presentSummary: "Khả năng sắp xếp trình tự, tư duy tổ chức và lập lộ trình rõ ràng.",
  },
  {
    digits: [4, 5, 6],
    presentName: "Mũi Tên Ý Chí (4-5-6)",
    presentSummary: "Bản lĩnh kiên định, sẵn sàng vượt trở ngại để bảo vệ mục tiêu đã chọn.",
    absentName: "Mũi Tên Uất Giận / Trống 4-5-6",
    absentSummary: "Cần rèn sự kiên nhẫn khi thực tế diễn ra khác với kỳ vọng ban đầu.",
  },
  {
    digits: [7, 8, 9],
    presentName: "Mũi Tên Hoạt Động (7-8-9)",
    presentSummary: "Ưa trải nghiệm thực tế, giàu năng lượng hành động và học hỏi qua va chạm.",
    absentName: "Mũi Tên Thụ Động / Trống 7-8-9",
    absentSummary: "Nên chủ động bước ra khỏi vùng an toàn thay vì chờ hoàn cảnh thúc đẩy.",
  },
  {
    digits: [1, 4, 7],
    presentName: "Mũi Tên Thực Tế (1-4-7)",
    presentSummary: "Khéo léo xử lý công việc cụ thể, thực tế và có nền tảng vật chất vững.",
    absentName: "Mũi Tên Thiếu Trật Tự / Trống 1-4-7",
    absentSummary: "Cần chú ý duy trì kỷ luật sinh hoạt và các bước triển khai thực tiễn.",
  },
  {
    digits: [2, 5, 8],
    presentName: "Mũi Tên Cân Bằng Cảm Xúc (2-5-8)",
    presentSummary: "Nội tâm sâu sắc, trực giác tốt và khả năng thấu hiểu cảm xúc người khác.",
    absentName: "Mũi Tên Nhạy Cảm / Trống 2-5-8",
    absentSummary: "Dễ bị tác động bởi môi trường; cần học cách bảo vệ ranh giới cảm xúc.",
  },
  {
    digits: [3, 6, 9],
    presentName: "Mũi Tên Trí Tuệ (3-6-9)",
    presentSummary: "Trí nhớ sắc bén, năng lực phân tích cao và yêu thích tri thức chuyên sâu.",
    absentName: "Mũi Tên Trí Nhớ Ngắn / Trống 3-6-9",
    absentSummary: "Nên rèn thói quen ghi chép hệ thống và tập trung từng mục tiêu một.",
  },
  {
    digits: [1, 5, 9],
    presentName: "Mũi Tên Quyết Tâm (1-5-9)",
    presentSummary: "Kiên trì theo đuổi mục tiêu đến cùng, không dễ bỏ cuộc trước thử thách.",
    absentName: "Mũi Tên Trì Hoãn / Trống 1-5-9",
    absentSummary: "Cần chia nhỏ mục tiêu và thiết lập thời hạn cụ thể để duy trì động lực.",
  },
  {
    digits: [3, 5, 7],
    presentName: "Mũi Tên Tâm Linh (3-5-7)",
    presentSummary: "Chiều sâu triết lý, học hỏi qua trải nghiệm sống và trực giác minh triết.",
    absentName: "Mũi Tên Hoài Nghi / Trống 3-5-7",
    absentSummary: "Thiên về kiểm chứng thực tế, đòi hỏi bằng chứng rõ ràng trước khi tin tưởng.",
  },
];

export function calculateNumerology(
  fullName: string,
  birthDate: string,
  targetYear = 2026
): NumerologyCalculation | null {
  const parts = birthDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;

  // Life Path: sum reduced components (day + month + year)
  const lifePathRaw =
    reduceNumber(day, true) +
    reduceNumber(month, true) +
    reduceNumber(
      String(year)
        .split("")
        .reduce((a, b) => a + Number(b), 0),
      true
    );
  const lifePath = reduceNumber(lifePathRaw, true);

  // Birthday number
  const birthdayNumber = reduceNumber(day, true);

  // Personal Year
  const personalYear = reduceNumber(
    reduceNumber(day, false) +
      reduceNumber(month, false) +
      reduceNumber(
        String(targetYear)
          .split("")
          .reduce((a, b) => a + Number(b), 0),
        false
      ),
    false
  );

  // Name calculations
  const normalized = normalizeVietnameseName(fullName);
  const words = normalized.split(/\s+/).filter(Boolean);

  let expressionTotal = 0;
  let soulTotal = 0;
  let personalityTotal = 0;

  for (const word of words) {
    let wExp = 0;
    let wSoul = 0;
    let wPers = 0;
    for (let i = 0; i < word.length; i++) {
      const val = LETTER_MAP[word[i]] || 0;
      wExp += val;
      if (isVowelInWord(word, i)) {
        wSoul += val;
      } else {
        wPers += val;
      }
    }
    expressionTotal += reduceNumber(wExp, true);
    soulTotal += reduceNumber(wSoul, true);
    personalityTotal += reduceNumber(wPers, true);
  }

  const expression = words.length ? reduceNumber(expressionTotal, true) : 0;
  const soulUrge = words.length ? reduceNumber(soulTotal, true) : 0;
  const personality = words.length ? reduceNumber(personalityTotal, true) : 0;

  // Birth Chart 1-9 counts
  const birthChartCounts: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
  };
  const allDigits = `${String(day).padStart(2, "0")}${String(month).padStart(2, "0")}${year}`;
  for (const ch of allDigits) {
    const d = Number(ch);
    if (d >= 1 && d <= 9) {
      birthChartCounts[d] += 1;
    }
  }

  // Detect arrows
  const arrows: NumerologyCalculation["arrows"] = [];
  for (const def of ARROW_DEFINITIONS) {
    const [a, b, c] = def.digits;
    const allPresent =
      birthChartCounts[a] > 0 && birthChartCounts[b] > 0 && birthChartCounts[c] > 0;
    const allAbsent =
      birthChartCounts[a] === 0 && birthChartCounts[b] === 0 && birthChartCounts[c] === 0;

    if (allPresent) {
      arrows.push({
        code: `${a}-${b}-${c}`,
        name: def.presentName,
        type: "strength",
        summary: def.presentSummary,
      });
    } else if (allAbsent && def.absentName && def.absentSummary) {
      arrows.push({
        code: `${a}-${b}-${c}`,
        name: def.absentName,
        type: "lesson",
        summary: def.absentSummary,
      });
    }
  }

  return {
    lifePath,
    expression,
    soulUrge,
    personality,
    birthdayNumber,
    personalYear,
    birthChartCounts,
    arrows,
  };
}
