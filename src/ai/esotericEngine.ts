import {
  DrawnTarotCard,
  IChingHexagram,
  IChingReading,
  NumerologyCalculation,
  NumerologyReading,
  PalmFaceReading,
  TarotReading,
  YearlyForecast,
  ZodiacReading,
  ZodiacSign,
} from "../types/divination";
import {
  BirthYearDestiny,
  ElementName,
  FIVE_ELEMENTS_DATA,
} from "../utils/fiveElements";
import { FaceOcrResult, PalmOcrResult } from "./visionOcr";
import { generateHuggingFaceCommentary, isLocalLlmReady } from "./hfLocalLlm";

const UPCOMING_YEARS: Array<{ year: number; canChi: string; element: ElementName }> = [
  { year: 2026, canChi: "Bính Ngọ", element: "Hỏa" },
  { year: 2027, canChi: "Đinh Mùi", element: "Hỏa" },
  { year: 2028, canChi: "Mậu Thân", element: "Thổ" },
  { year: 2029, canChi: "Kỷ Dậu", element: "Thổ" },
  { year: 2030, canChi: "Canh Tuất", element: "Kim" },
];

const ELEMENT_CAREER_PATHS: Record<ElementName, string[]> = {
  Kim: [
    "Tài chính, kiểm toán, quản trị hệ thống và phân tích chiến lược doanh nghiệp",
    "Kỹ thuật chính xác, công nghệ phần mềm, kiến trúc hạ tầng số và an ninh dữ liệu",
    "Pháp lý, cố vấn điều hành, thẩm định dự án và quản trị vận hành chuẩn hóa",
    "Kinh doanh trang sức, đồng hồ, kim khí hoặc các thương hiệu định vị tinh xảo",
  ],
  Mộc: [
    "Giáo dục, đào tạo chuyên môn, xuất bản nội dung và nghiên cứu tri thức",
    "Thiết kế sản phẩm, kiến trúc xanh, quy hoạch không gian và sáng tạo thương hiệu",
    "Y dược thảo mộc, chăm sóc sức khỏe bền vững, nông nghiệp công nghệ cao",
    "Phát triển cộng đồng, nhân sự (HR), cố vấn phát triển con người và khởi nghiệp tăng trưởng",
  ],
  Thủy: [
    "Truyền thông, ngoại giao, thương mại quốc tế, logistics và kết nối chuỗi cung ứng",
    "Công nghệ dữ liệu, AI, nghiên cứu tâm lý hành vi và tư vấn chiến lược linh hoạt",
    "Du lịch trải nghiệm, dịch vụ khách hàng cao cấp, nghệ thuật biểu diễn và truyền cảm hứng",
    "Đầu tư linh hoạt, phát triển kinh doanh (BD) và mở rộng thị trường đa vùng",
  ],
  Hỏa: [
    "Lãnh đạo dự án đổi mới, marketing thương hiệu, truyền thông sáng tạo và diễn thuyết",
    "Năng lượng, công nghệ mới, điện tử, giải trí số và khởi nghiệp tạo xu hướng",
    "Ẩm thực tinh hoa, thời trang, thẩm mỹ và ngành dịch vụ giàu trải nghiệm cảm xúc",
    "Quản trị kinh doanh mở rộng, bán hàng chiến lược và dẫn dắt đội nhóm tăng tốc",
  ],
  Thổ: [
    "Bất động sản, xây dựng, quản lý tài sản dài hạn và quy hoạch đô thị",
    "Quản trị doanh nghiệp bền vững, vận hành chuỗi giá trị và kiểm soát chất lượng",
    "Kế toán – ngân hàng, bảo hiểm, quỹ tích lũy và đầu tư giá trị an toàn",
    "Gốm sứ, vật liệu tự nhiên, nông sản đặc sản và các mô hình kinh doanh gia đình lâu bền",
  ],
};

function buildFiveElementYearForecast(
  baseElement: ElementName
): YearlyForecast[] {
  const cycle = FIVE_ELEMENTS_DATA[baseElement];
  return UPCOMING_YEARS.map((yr) => {
    let theme = "";
    let opportunity = "";
    let advice = "";

    if (yr.element === cycle.generatedBy) {
      theme = "Tương Sinh Trợ Mệnh · Quý Nhân Nâng Đỡ";
      opportunity = `Năm ${yr.canChi} mang hành ${yr.element} tương sinh trực tiếp cho hành ${baseElement}, mở ra vận hội thăng tiến rõ rệt, dễ gặp đối tác tin cậy và nguồn lực mới.`;
      advice = "Chủ động nắm bắt cơ hội mở rộng quy mô, ký kết hợp tác dài hạn và đầu tư nâng tầm chuyên môn.";
    } else if (yr.element === baseElement) {
      theme = "Tỷ Hòa Vượng Khí · Củng Cố Vị Thế";
      opportunity = `Hành ${yr.element} đồng khí với bản mệnh ${baseElement}, giúp nội lực ổn định, đồng nghiệp đồng thuận và dễ hoàn thành các mục tiêu đã đặt nền từ trước.`;
      advice = "Giữ vững nhịp độ kỷ luật, tránh phân tán sang quá nhiều nhánh nhỏ ngoài thế mạnh lõi.";
    } else if (yr.element === cycle.overcomes) {
      theme = "Chế Khắc Sinh Tài · Chủ Động Bứt Phá";
      opportunity = `Bản mệnh ${baseElement} chế ngự được hành ${yr.element} của lưu niên ${yr.canChi} — tượng Tài tinh mở cửa, càng dấn thân giải quyết bài toán khó càng thu hoạch lớn.`;
      advice = "Tập trung vào hiệu quả thực chất và dòng tiền; chú ý cân bằng sức khỏe tránh làm việc quá sức.";
    } else if (yr.element === cycle.generates) {
      theme = "Tiết Khí Sáng Tạo · Gieo Hạt Cho Tương Lai";
      opportunity = `Hành ${baseElement} sinh xuất ra ${yr.element}, rất thuận lợi cho sáng tạo, xây dựng thương hiệu cá nhân, đào tạo hoặc ra mắt sản phẩm mới.`;
      advice = "Quản trị dòng vốn cẩn trọng, ưu tiên đầu tư vào tri thức và uy tín thay vì chạy theo lợi nhuận tức thời.";
    } else {
      theme = "Tương Khắc Rèn Bản Lĩnh · Thủ Thế Chờ Thời";
      opportunity = `Lưu niên ${yr.canChi} hành ${yr.element} khắc hành ${baseElement}, mang lại phép thử về kỷ luật và khả năng quản trị rủi ro — vượt qua sẽ bước lên nấc thang trưởng thành mới.`;
      advice = `Bổ sung yếu tố hành ${cycle.generatedBy} (màu sắc, phương vị) để hóa giải xung khắc; tránh quyết định nóng vội hoặc đầu tư đòn bẩy cao.`;
    }

    return {
      year: yr.year,
      cycleLabel: `${yr.canChi} · Hành ${yr.element}`,
      theme,
      opportunity,
      advice,
    };
  });
}

export async function synthesizePalmReading(params: {
  ocr: PalmOcrResult;
  destiny: BirthYearDestiny | null;
  birthDate?: string;
  gender?: string;
  focusQuestion?: string;
}): Promise<PalmFaceReading> {
  const { ocr, destiny, focusQuestion } = params;

  if (!ocr.valid) {
    return {
      isValidSubject: false,
      invalidReason: ocr.reason || "Không nhận diện được bàn tay rõ ràng.",
      title: "",
      archetypeLabel: "",
      elementalProfile: "",
      summary: "",
      detectedFeatures: [],
      fiveElements: {
        dominantElement: "Mộc",
        supportingElement: "Thủy",
        restrainingElement: "Kim",
        yinYangNature: "",
        generatingCycleNote: "",
        overcomingCycleNote: "",
      },
      fengShuiHarmony: {
        auspiciousDirection: "",
        balancingColors: "",
        livingSpaceTip: "",
        dailyRitual: "",
      },
      lifeDomains: { careerAndWealth: "", loveAndFamily: "", vitalityAndMind: "" },
      recommendedPaths: [],
      multiYearForecast: [],
      guidance: [],
      closingQuote: "",
    };
  }

  const dom = ocr.handElement;
  const handCycle = FIVE_ELEMENTS_DATA[dom];
  const natalEl = destiny?.element || dom;
  const natalCycle = FIVE_ELEMENTS_DATA[natalEl];

  const isYangHand = dom === "Hỏa" || dom === "Mộc" || ocr.palmRatio >= 1.1;
  const yinYangNature = destiny
    ? `${destiny.yinYang} mệnh ${destiny.napAm} · Tay thiên ${isYangHand ? "Dương (chủ động)" : "Âm (trầm ổn)"}`
    : isYangHand
    ? "Dương trung hữu Âm — Khí chất chủ động, giàu sinh lực"
    : "Âm trung hữu Dương — Nội lực trầm tĩnh, bền bỉ sâu sắc";

  const interactionNote =
    destiny && destiny.element !== dom
      ? destiny.element === handCycle.generatedBy || dom === natalCycle.generatedBy
        ? `Hình tướng bàn tay hành ${dom} tương sinh hòa hợp với Nạp Âm ${destiny.napAm} (${destiny.element}), tạo thế "Tướng Mệnh tương trợ" rất tốt cho hậu vận.`
        : destiny.element === handCycle.overcomeBy || dom === natalCycle.overcomeBy
        ? `Hình tướng tay hành ${dom} có điểm xung khắc nhẹ với Nạp Âm ${destiny.napAm} (${destiny.element}) — báo hiệu người phải tự thân rèn giũa, nhưng khi biết dùng hành trung gian hóa giải sẽ bật lên rất mạnh.`
        : `Hình tướng tay hành ${dom} bổ trợ đa chiều cho bản mệnh ${destiny.napAm} (${destiny.element}), giúp bạn vừa có thực lực vừa có khả năng xoay chuyển tình thế.`
      : `Bàn tay thuộc hành ${dom} thuần khí (tỷ lệ lòng tay ${ocr.palmRatio}, tỷ lệ ngón/lòng ${ocr.fingerToPalmRatio}), nhận trực tiếp sinh khí từ hành ${handCycle.generatedBy}.`;

  let summary = `Qua thị giác máy tính mã nguồn mở (${ocr.engineLabel}), cấu trúc lòng bàn tay cho thấy dáng tay hành ${dom} với tỷ lệ khung lòng bàn tay ${ocr.palmRatio} và độ vươn ngón ${ocr.fingerToPalmRatio}. ${interactionNote} Các đường chỉ chính thể hiện tư chất rõ nét, thích hợp xây dựng nền tảng sự nghiệp bền vững thay vì đi đường tắt.`;

  if (isLocalLlmReady()) {
    const hfNote = await generateHuggingFaceCommentary({
      topic: "Xem Chỉ Tay Ngũ Hành & Phong Thủy",
      contextSummary: `Bàn tay hành ${dom}, tỷ lệ lòng tay ${ocr.palmRatio}, bản mệnh ${destiny?.napAm || dom}. Tương sinh ${handCycle.generatedBy}, tương khắc ${handCycle.overcomeBy}.`,
      userQuestion: focusQuestion,
    });
    if (hfNote) {
      summary += ` [Góc nhìn AI Qwen 2.5 cục bộ]: ${hfNote}`;
    }
  }

  return {
    isValidSubject: true,
    invalidReason: "",
    title: `Thủ Tướng Hành ${dom} — ${destiny ? `Hợp Mệnh ${destiny.napAm}` : "Bản Đồ Vận Trình & Ngũ Hành"}`,
    archetypeLabel: `Bàn Tay Hành ${dom}`,
    elementalProfile: `${dom} · ${handCycle.generatedBy} sinh ${dom}`,
    summary,
    detectedFeatures: [
      {
        id: "life",
        name: "Đường Sinh Đạo",
        observation: `Quét được tại gò Kim Tinh với độ nét ${ocr.lineClarity.life}, độ mở ngón cái ${ocr.thumbSpanRatio}.`,
        meaning:
          ocr.lineClarity.life === "sâu rõ"
            ? "Sinh khí dồi dào, sức bền thể chất và khả năng phục hồi sau áp lực tốt; dễ thích nghi khi thay đổi môi trường sống hoặc công tác."
            : "Tư chất tinh tế, nhạy cảm với nhịp sinh học; khi giữ nếp ngủ nghỉ điều độ và vận động đều đặn sẽ duy trì năng lượng bền bỉ.",
        x: ocr.pins.life.x,
        y: ocr.pins.life.y,
      },
      {
        id: "head",
        name: "Đường Trí Đạo",
        observation: `Chạy ngang trung tâm lòng tay với đường nét ${ocr.lineClarity.head}, tỷ lệ ngón trỏ/áp út ${ocr.indexToRingRatio}.`,
        meaning:
          ocr.indexToRingRatio >= 0.98
            ? "Tư duy logic rõ ràng, có tố chất hoạch định, thích làm chủ quy trình và ra quyết định dựa trên phân tích thực tế."
            : "Tư duy trực giác kết hợp sáng tạo linh hoạt, dễ nhìn ra cơ hội mới trong các lĩnh vực đòi hỏi sự đột phá và nhạy bén thị trường.",
        x: ocr.pins.head.x,
        y: ocr.pins.head.y,
      },
      {
        id: "heart",
        name: "Đường Tâm Đạo",
        observation: `Vùng dưới các ngón tay ghi nhận đường chỉ ${ocr.lineClarity.heart}, hài hòa cùng dáng tay hành ${dom}.`,
        meaning:
          "Trong tình cảm trọng sự chân thành và chiều sâu hơn hình thức bề ngoài. Khi học cách chia sẻ suy nghĩ sớm thay vì giữ kín trong lòng, nhân duyên sẽ rất ấm êm.",
        x: ocr.pins.heart.x,
        y: ocr.pins.heart.y,
      },
      {
        id: "fate",
        name: "Đường Sự Nghiệp",
        observation: `Trục dọc trung tâm hướng lên gò Thổ Tinh hiện nét ${ocr.lineClarity.fate}.`,
        meaning:
          "Vận trình công danh tăng trưởng theo kiểu tích lũy nội lực: giai đoạn đầu tự lực mở đường, càng về trung vận càng có tiếng nói, uy tín và nguồn thu ổn định.",
        x: ocr.pins.fate.x,
        y: ocr.pins.fate.y,
      },
    ],
    fiveElements: {
      dominantElement: dom,
      supportingElement: handCycle.generatedBy,
      restrainingElement: handCycle.overcomeBy,
      yinYangNature,
      generatingCycleNote: `${handCycle.generatedBy} sinh ${dom}: ${interactionNote} Nên ưu tiên kết giao với người có tố chất hành ${handCycle.generatedBy} và bồi đắp năng lượng qua chất liệu ${FIVE_ELEMENTS_DATA[handCycle.generatedBy].material.toLowerCase()}.`,
      overcomingCycleNote: `${handCycle.overcomeBy} khắc ${dom}: Khi gặp áp lực mang tính xung khắc (${handCycle.overcomeBy}), tránh đối đầu trực diện; hãy dùng hành ${handCycle.generatedBy} hoặc nhịp điệu mềm mại làm cầu nối thông quan chuyển khắc thành sinh.`,
    },
    fengShuiHarmony: {
      auspiciousDirection: destiny?.kuaGroup
        ? `${handCycle.directions} (ưu tiên nhóm ${destiny.kuaGroup} · Quái ${destiny.kuaTrigram})`
        : `${handCycle.directions} (hướng vượng khí của hành ${dom})`,
      balancingColors: `${handCycle.colors} — vật liệu ${handCycle.material}`,
      livingSpaceTip: `Bàn làm việc nên xoay về hướng ${handCycle.directions.split(",")[0]}, giữ mặt bàn thoáng sáng, đặt thêm điểm nhấn ${FIVE_ELEMENTS_DATA[handCycle.generatedBy].material.toLowerCase()} để kích hoạt dòng khí Tương Sinh.`,
      dailyRitual: `Điều hòa Âm Dương bằng 10 phút hít thở chậm vào buổi sáng, tránh để cảm xúc quá cực đoan vào ${FIVE_ELEMENTS_DATA[handCycle.overcomeBy].season.toLowerCase()}.`,
    },
    lifeDomains: {
      careerAndWealth: `Người mang dáng tay hành ${dom} phát triển mạnh nhất khi đi sâu vào chuyên môn mũi nhọn kết hợp kỷ luật dài hạn. Tài lộc đến bền vững từ giá trị thực và uy tín tích lũy hơn là đầu cơ ngắn hạn.`,
      loveAndFamily: `Trong gia đạo và tình duyên, bạn là chỗ dựa đáng tin cậy. Sự thấu hiểu nhịp độ cảm xúc giữa hai người là chìa khóa giữ hòa khí lâu dài.`,
      vitalityAndMind: `Thể chất và tinh thần chịu ảnh hưởng trực tiếp từ chất lượng giấc ngủ và không gian làm việc gọn gàng, cân bằng ánh sáng tự nhiên.`,
    },
    recommendedPaths: ELEMENT_CAREER_PATHS[dom],
    multiYearForecast: buildFiveElementYearForecast(natalEl),
    guidance: [
      `Tập trung chuyên sâu 1–2 thế mạnh cốt lõi thuộc nhóm hành ${dom} trong 18 tháng tới để tạo lợi thế cạnh tranh rõ rệt.`,
      `Vận dụng vòng Tương Sinh (${handCycle.generatedBy} → ${dom}) trong môi trường làm việc, trang phục và cộng sự đồng hành.`,
      `Mỗi khi đứng trước bước ngoặt lớn, giữ tâm tĩnh quan sát kỹ dữ kiện thực tế trước khi ký kết cam kết dài hạn.`,
    ],
    closingQuote:
      "Tướng do tâm sinh, mệnh do đức chuyển — hiểu rõ Ngũ Hành bàn tay là để làm chủ bước đi của chính mình.",
  };
}

export async function synthesizeFaceReading(params: {
  ocr: FaceOcrResult;
  destiny: BirthYearDestiny | null;
  birthDate?: string;
  gender?: string;
  focusQuestion?: string;
}): Promise<PalmFaceReading> {
  const { ocr, destiny, focusQuestion } = params;

  if (!ocr.valid) {
    return {
      isValidSubject: false,
      invalidReason: ocr.reason || "Không nhận diện được khuôn mặt chính diện đủ rõ.",
      title: "",
      archetypeLabel: "",
      elementalProfile: "",
      summary: "",
      detectedFeatures: [],
      fiveElements: {
        dominantElement: "Kim",
        supportingElement: "Thổ",
        restrainingElement: "Hỏa",
        yinYangNature: "",
        generatingCycleNote: "",
        overcomingCycleNote: "",
      },
      fengShuiHarmony: {
        auspiciousDirection: "",
        balancingColors: "",
        livingSpaceTip: "",
        dailyRitual: "",
      },
      lifeDomains: { careerAndWealth: "", loveAndFamily: "", vitalityAndMind: "" },
      recommendedPaths: [],
      multiYearForecast: [],
      guidance: [],
      closingQuote: "",
    };
  }

  const dom = ocr.faceElement;
  const faceCycle = FIVE_ELEMENTS_DATA[dom];
  const natalEl = destiny?.element || dom;
  const strongestThird =
    ocr.upperThirdPct >= ocr.middleThirdPct && ocr.upperThirdPct >= ocr.lowerThirdPct
      ? "Thượng Đình (Trán — Trí tuệ & Tiền vận)"
      : ocr.middleThirdPct >= ocr.lowerThirdPct
      ? "Trung Đình (Mắt Mũi — Nghị lực & Trung vận)"
      : "Hạ Đình (Miệng Cằm — Phúc đức & Hậu vận)";

  let summary = `Hệ thống nhận diện nhân tướng mã nguồn mở (${ocr.engineLabel}) đo được tỷ lệ Tam Đình ${ocr.upperThirdPct}% – ${ocr.middleThirdPct}% – ${ocr.lowerThirdPct}% với độ cân xứng ngũ quan ${ocr.symmetryScore}%, định hình khuôn mặt thuộc hành ${dom}. Điểm sáng nổi trội nằm ở ${strongestThird}, báo hiệu khí chất điềm đạm, có chiều sâu tư duy và khả năng kiến tạo vị thế riêng.`;

  if (isLocalLlmReady()) {
    const hfNote = await generateHuggingFaceCommentary({
      topic: "Nhân Tướng Học Ngũ Hành & Phong Thủy",
      contextSummary: `Tướng diện hành ${dom}, Tam Đình ${ocr.upperThirdPct}-${ocr.middleThirdPct}-${ocr.lowerThirdPct}%, cân xứng ${ocr.symmetryScore}%, bản mệnh ${destiny?.napAm || dom}.`,
      userQuestion: focusQuestion,
    });
    if (hfNote) {
      summary += ` [Góc nhìn AI Qwen 2.5 cục bộ]: ${hfNote}`;
    }
  }

  return {
    isValidSubject: true,
    invalidReason: "",
    title: `Nhân Tướng Hành ${dom} — Tam Đình ${ocr.upperThirdPct}/${ocr.middleThirdPct}/${ocr.lowerThirdPct}`,
    archetypeLabel: `Tướng Diện Hành ${dom}`,
    elementalProfile: `${dom} · Cân xứng ${ocr.symmetryScore}%`,
    summary,
    detectedFeatures: [
      {
        id: "forehead",
        name: "Thượng Đình (Vùng Trán)",
        observation: `Chiếm ${ocr.upperThirdPct}% tổng chiều cao khuôn mặt — đại diện cho tư duy, học vấn và tiền vận (trước tuổi 30).`,
        meaning:
          ocr.upperThirdPct >= 32
            ? "Thượng Đình đầy đặn, sáng sủa cho thấy tư duy sớm chín chắn, tiếp thu nhanh và dễ tạo nền tảng tri thức tốt từ tuổi trẻ."
            : "Tư duy thiên về thực chiến và học hỏi qua trải nghiệm thực tế; càng va chạm công việc cụ thể càng bén nhạy.",
        x: ocr.pins.forehead.x,
        y: ocr.pins.forehead.y,
      },
      {
        id: "eyes",
        name: "Ấn Đường & Ánh Mắt",
        observation: `Tọa độ trung tâm ngũ quan đạt độ cân xứng ${ocr.symmetryScore}%, khí sắc tập trung rõ.`,
        meaning:
          "Thần thái ánh mắt là cửa sổ của tâm khí: giữ ánh nhìn điềm tĩnh, cởi mở giúp thu hút quý nhân và củng cố niềm tin trong đàm phán.",
        x: ocr.pins.eyes.x,
        y: ocr.pins.eyes.y,
      },
      {
        id: "nose",
        name: "Trung Đình & Tài Bạch Cung (Mũi)",
        observation: `Trung Đình chiếm ${ocr.middleThirdPct}% khuôn mặt — chủ về ý chí, sự nghiệp và tài vận tuổi 30–50.`,
        meaning:
          "Trung vận là giai đoạn bản lề để khẳng định năng lực cá nhân. Biết quản trị dòng tiền kỷ luật và giữ chữ tín sẽ mở rộng tài lộc bền vững.",
        x: ocr.pins.nose.x,
        y: ocr.pins.nose.y,
      },
      {
        id: "chin",
        name: "Hạ Đình & Địa Các (Miệng – Cằm)",
        observation: `Hạ Đình chiếm ${ocr.lowerThirdPct}%, tỷ lệ hàm/gò má ${ocr.jawToCheekRatio} — chủ về hậu vận và phúc khí gia đạo.`,
        meaning:
          ocr.jawToCheekRatio >= 0.78
            ? "Khung hàm vững vàng thể hiện ý chí bền bỉ, càng lớn tuổi càng tích lũy được nền tảng tài sản và sự kính trọng từ người xung quanh."
            : "Đường nét hạ đình thanh thoát, nhanh nhạy với thẩm mỹ và giao tiếp; nuôi dưỡng sự kiên trì sẽ giúp hậu vận thêm phần an nhàn.",
        x: ocr.pins.chin.x,
        y: ocr.pins.chin.y,
      },
    ],
    fiveElements: {
      dominantElement: dom,
      supportingElement: faceCycle.generatedBy,
      restrainingElement: faceCycle.overcomeBy,
      yinYangNature: destiny
        ? `${destiny.yinYang} mệnh ${destiny.napAm} · Khí sắc hài hòa ${ocr.symmetryScore}%`
        : `Ngũ quan cân xứng ${ocr.symmetryScore}% — Âm Dương điều hòa`,
      generatingCycleNote: `${faceCycle.generatedBy} sinh ${dom}: Năng lượng hành ${faceCycle.generatedBy} giúp khí sắc khuôn mặt thêm tươi sáng, tinh thần minh mẫn và tăng duyên quý nhân trong hợp tác.`,
      overcomingCycleNote: `${faceCycle.overcomeBy} khắc ${dom}: Khi căng thẳng kéo dài khiến sắc diện mệt mỏi (tượng hành ${faceCycle.overcomeBy} lấn át), nên ưu tiên nghỉ ngơi đúng giờ và tiết chế nóng vội.`,
    },
    fengShuiHarmony: {
      auspiciousDirection: destiny?.kuaGroup
        ? `${faceCycle.directions} (ưu tiên ${destiny.kuaGroup} · Quái ${destiny.kuaTrigram})`
        : faceCycle.directions,
      balancingColors: `${faceCycle.colors} — chất liệu ${faceCycle.material}`,
      livingSpaceTip: `Giữ không gian trước mặt nơi làm việc quang đãng (Minh Đường rộng mở), ánh sáng ấm dịu chiếu đều để nuôi dưỡng thần khí và Ấn Đường.`,
      dailyRitual: `Giữ nụ cười thư thái và hít thở sâu trước các cuộc gặp quan trọng — trong Nhân Tướng học, "tâm an thì thần sáng, thần sáng thì vận hanh thông".`,
    },
    lifeDomains: {
      careerAndWealth: `Tướng diện hành ${dom} có ưu thế nổi bật ở sự nhất quán và phong thái đáng tin cậy. Giai đoạn trung vận mở ra nhiều cơ hội nâng cấp vị trí nếu bạn giữ vững kỷ luật.`,
      loveAndFamily: `Trọng tình nghĩa và sự tôn trọng lẫn nhau. Khi duy trì giao tiếp chân thành, gia đạo trở thành hậu phương vững chắc cho sự nghiệp.`,
      vitalityAndMind: `Khí sắc phản ánh trực tiếp nhịp sống: ưu tiên ánh sáng tự nhiên buổi sáng và cân bằng giữa làm việc trí óc với nghỉ ngơi tĩnh tâm.`,
    },
    recommendedPaths: ELEMENT_CAREER_PATHS[dom],
    multiYearForecast: buildFiveElementYearForecast(natalEl),
    guidance: [
      `Phát huy thế mạnh tại ${strongestThird.toLowerCase()} để định vị giá trị cá nhân rõ nét.`,
      `Cân bằng Ngũ Hành bằng môi trường và màu sắc thuộc hành ${faceCycle.generatedBy} nhằm hóa giải áp lực hành ${faceCycle.overcomeBy}.`,
      `Tu dưỡng thần thái bình tĩnh và lời nói chừng mực — đó là phép cải tướng bền vững nhất của cổ nhân.`,
    ],
    closingQuote:
      "Hữu tâm vô tướng, tướng tùy tâm sinh — nuôi dưỡng tâm sáng mỗi ngày chính là cội nguồn của quý tướng.",
  };
}

export async function synthesizeTarotReading(params: {
  spreadLabel: string;
  philosophyLens: "balanced" | "daoism" | "confucianism";
  question: string;
  drawn: DrawnTarotCard[];
  destiny: BirthYearDestiny | null;
}): Promise<TarotReading> {
  const { spreadLabel, philosophyLens, question, drawn, destiny } = params;
  const primary = drawn[0];
  const last = drawn[drawn.length - 1];
  const reversedCount = drawn.filter((d) => d.reversed).length;
  const yangCount = drawn.filter((d) => !d.reversed).length;

  const lensSummary =
    philosophyLens === "daoism"
      ? "lăng kính Đạo Giáo (Vô Vi, thuận tự nhiên)"
      : philosophyLens === "confucianism"
      ? "lăng kính Nho Giáo (Trung Dung, tu thân nhập thế)"
      : "sự giao hòa Đạo Giáo (tâm tĩnh) và Nho Giáo (chí bền)";

  let coreMessage = `Trải bài ${spreadLabel} mở ra mạch thông điệp đi từ lá ${primary.card.viName} (${
    primary.reversed ? "Ngược" : "Xuôi"
  }) tới ${last.card.viName} (${last.reversed ? "Ngược" : "Xuôi"}) dưới ${lensSummary}. ${
    destiny ? `Đối chiếu với bản mệnh ${destiny.canChi} (${destiny.napAm}), ` : ""
  }vấn đề bạn hỏi đang ở điểm chuyển hóa quan trọng: cần nhận diện rõ điều cốt lõi bên trong trước khi hành động dứt khoát ra bên ngoài.`;

  if (isLocalLlmReady()) {
    const hfNote = await generateHuggingFaceCommentary({
      topic: "Tarot kết hợp Đạo Giáo & Nho Giáo",
      contextSummary: `Các lá bài: ${drawn
        .map((d) => `${d.position}: ${d.card.viName} (${d.reversed ? "Ngược" : "Xuôi"})`)
        .join("; ")}.`,
      userQuestion: question,
    });
    if (hfNote) {
      coreMessage += ` [Góc nhìn AI Qwen 2.5 cục bộ]: ${hfNote}`;
    }
  }

  return {
    headline: `${primary.card.viName} & ${last.card.viName} — Thông Điệp Đông Tây Hợp Nhất`,
    coreMessage,
    daoistPerspective: {
      principle: primary.card.daoistArchetype.split("—")[0].trim(),
      insight: `Theo Đạo Đức Kinh, tinh thần của trải bài nhắc bạn ứng dụng "${primary.card.daoistArchetype}". ${
        reversedCount > 0
          ? "Sự xuất hiện của lá bài ngược báo hiệu có chỗ bạn đang cưỡng cầu hoặc nắm giữ quá chặt; hãy lùi lại nửa bước theo phép Vô Vi, để dòng chảy tự nhiên tự bộc lộ lối ra."
          : "Năng lượng các lá bài thuận dòng (xuôi chiều) cho thấy thời thế đang mở — chỉ cần giữ tâm thanh tĩnh như nước, thuận thế mà làm ắt thành tựu nhẹ nhàng."
      }`,
    },
    confucianPerspective: {
      virtue: last.card.confucianVirtue.split("—")[0].trim(),
      insight: `Dưới ánh sáng Nho Gia, hướng kết thúc của trải bài nhấn mạnh đức hạnh "${last.card.confucianVirtue}". Dù hoàn cảnh biến động ra sao, người quân tử lấy Tu Thân và chữ Tín làm gốc: làm trọn bổn phận hiện tại, hành xử hợp lễ nghĩa và giữ đạo Trung Dung thì không lo lệch hướng.`,
    },
    yinYangBalance: `Trải bài có ${yangCount} lá Xuôi (Dương — chủ động hiển lộ) và ${reversedCount} lá Ngược (Âm — nội quán chuyển hóa). ${
      yangCount >= reversedCount
        ? "Thế Dương đang chiếm ưu thế: hãy dùng sự quyết đoán nhập thế của Nho Gia để triển khai việc chính, nhưng nhớ giữ một khoảng lặng tĩnh tâm của Đạo Gia để khỏi nóng vội."
        : "Thế Âm đang dẫn dắt: đây là lúc cần lắng nghe nội tâm, củng cố nền tảng theo tinh thần Đạo Gia trước khi phát động bước tiến mới."
    }`,
    cardInterpretations: drawn.map((d) => ({
      position: d.position,
      cardTitle: `${d.card.numeral}. ${d.card.viName} (${d.card.name})`,
      orientation: d.reversed ? "Chiều Ngược" : "Chiều Xuôi",
      analysis: `${
        d.reversed ? d.card.reversedKeywords : d.card.uprightKeywords
      }. Xét theo Đạo Gia là "${d.card.daoistArchetype}"; xét theo Nho Gia là "${
        d.card.confucianVirtue
      }" — nhắc bạn ứng xử vừa linh hoạt vừa có nguyên tắc ở khía cạnh "${d.position}".`,
    })),
    actionSteps: [
      `Viết rõ 1 mục tiêu trọng tâm nhất liên quan đến câu hỏi "${question.slice(0, 70)}" và bỏ bớt những lo âu ngoài tầm kiểm soát (tinh thần Vô Vi).`,
      `Giữ đúng cam kết, lịch trình và chuẩn mực đạo đức với người đồng hành hoặc đối tác (chữ Tín & Nghĩa của Nho Gia).`,
      `Đánh giá lại tiến triển sau 21 ngày theo tinh thần Trung Dung — không nóng vội đốt cháy giai đoạn, cũng không trì hoãn cơ hội chín muồi.`,
    ],
    affirmation: "Tâm tĩnh theo Đạo để thấy đường sáng, chí bền theo Nho để bước đi vững vàng.",
  };
}

const LIFE_PATH_PROFILES: Record<
  number,
  { title: string; dive: string; strategy: string; careers: string[]; lessons: string[] }
> = {
  1: {
    title: "Người Tiên Phong & Kiến Tạo Độc Lập",
    dive: "Số Chủ Đạo 1 mang năng lượng khởi xướng mạnh mẽ, tư duy độc lập và khát khao tự mình mở lối. Bạn tỏa sáng nhất khi được trao quyền tự chủ thay vì bị gò bó trong khuôn mẫu cũ.",
    strategy: "Nên đi theo con đường tự chủ sự nghiệp, lãnh đạo dự án mới, khởi nghiệp hoặc chuyên gia dẫn đầu mảng ngách có dấu ấn cá nhân rõ nét.",
    careers: ["Nhà sáng lập / Khởi nghiệp đổi mới", "Giám đốc sản phẩm & Chiến lược", "Lãnh đạo kỹ thuật / Kiến trúc giải pháp", "Chuyên gia cố vấn độc lập"],
    lessons: ["Rèn nghệ thuật lắng nghe và ủy quyền để đi xa cùng đội nhóm", "Kiểm soát cái tôi khi gặp ý kiến trái chiều", "Kiên trì hoàn tất chặng cuối thay vì chỉ hào hứng lúc khởi đầu"],
  },
  2: {
    title: "Người Kết Nối & Điều Hòa Sâu Sắc",
    dive: "Số Chủ Đạo 2 sở hữu trực giác tinh tế, năng lực thấu cảm và tài ngoại giao bẩm sinh. Bạn là chất keo gắn kết con người và hóa giải xung đột bằng sự mềm mỏng đầy trí tuệ.",
    strategy: "Nên đi theo hướng cố vấn chiến lược, đối tác đồng hành (co-founder vận hành/đối ngoại), quản trị nhân sự hoặc các ngành chăm sóc – giáo dục chuyên sâu.",
    careers: ["Quản trị nhân sự & Văn hóa tổ chức", "Chuyên gia ngoại giao, đối tác & đàm phán", "Tâm lý học, khai vấn (Coaching) & giáo dục", "Thiết kế trải nghiệm người dùng (UX)"],
  lessons: ["Học cách đặt ranh giới rõ ràng và nói không khi cần", "Tin vào trực giác cá nhân thay vì phụ thuộc sự công nhận của người khác", "Tăng tính quyết đoán trong các quyết định tài chính"],
  },
  3: {
    title: "Người Sáng Tạo & Truyền Cảm Hứng",
    dive: "Số Chủ Đạo 3 mang năng lượng biểu đạt rực rỡ, tư duy ngôn ngữ sắc bén và óc thẩm mỹ giàu sức sống. Bạn có khả năng biến ý tưởng phức tạp thành câu chuyện cuốn hút.",
    strategy: "Nên đi theo con đường sáng tạo nội dung, xây dựng thương hiệu, truyền thông, thiết kế, đào tạo hoặc kinh doanh các sản phẩm giàu tính thẩm mỹ.",
    careers: ["Giám đốc sáng tạo & Chiến lược thương hiệu", "Truyền thông, sản xuất nội dung & Diễn giả", "Thiết kế sản phẩm, kiến trúc & nghệ thuật số", "Marketing tăng trưởng & Phát triển cộng đồng"],
    lessons: ["Rèn kỷ luật hoàn thành mục tiêu dài hạn, tránh phân tán năng lượng", "Quản lý tài chính có hệ thống", "Chuyển hóa cảm xúc thất thường thành chiều sâu sáng tạo"],
  },
  4: {
    title: "Kiến Trúc Sư Nền Tảng & Kỷ Luật",
    dive: "Số Chủ Đạo 4 đại diện cho sự vững chắc, tư duy hệ thống và tinh thần trách nhiệm cao. Bạn xây dựng thành công bằng quy trình chuẩn xác, bền bỉ và đáng tin cậy.",
    strategy: "Nên đi theo con đường xây dựng hệ thống lõi, kỹ thuật chuyên sâu, tài chính – vận hành, bất động sản hoặc quản trị doanh nghiệp dài hạn.",
    careers: ["Kỹ sư phần mềm / Kiến trúc hệ thống", "Quản trị vận hành & Chuỗi cung ứng", "Tài chính, kiểm toán & Quản lý dự án", "Xây dựng, bất động sản & Pháp chế"],
    lessons: ["Mở lòng đón nhận phương pháp đổi mới thay vì quá cứng nhắc", "Cân bằng giữa công việc và nghỉ ngơi tái tạo sức khỏe", "Tin tưởng và chia sẻ gánh nặng cùng cộng sự"],
  },
  5: {
    title: "Nhà Khai Phá Linh Hoạt & Đổi Mới",
    dive: "Số Chủ Đạo 5 yêu tự do, thích nghi cực nhanh và giàu năng lượng trải nghiệm. Bạn bứt phá mạnh mẽ trong những môi trường năng động, đa văn hóa và nhiều cơ hội sáng tạo.",
    strategy: "Nên đi theo hướng phát triển kinh doanh mở rộng, công nghệ mới, truyền thông đa nền tảng, thương mại quốc tế hoặc mô hình làm việc linh hoạt tự chủ.",
    careers: ["Phát triển kinh doanh (BD) & Mở rộng thị trường", "Marketing số, truyền thông & Du lịch trải nghiệm", "Tư vấn chuyển đổi số & Sản phẩm công nghệ", "Kinh doanh thương mại điện tử đa kênh"],
    lessons: ["Duy trì sự nhất quán đủ lâu để gặt hái quả ngọt thay vì bỏ dở sớm", "Thiết lập nguyên tắc tự do trong khuôn khổ tài chính", "Đào sâu chuyên môn cốt lõi song song với trải nghiệm rộng"],
  },
  6: {
    title: "Người Nuôi Dưỡng & Kiến Tạo Giá Trị Bền",
    dive: "Số Chủ Đạo 6 mang trái tim trách nhiệm, gu thẩm mỹ tinh tế và khát vọng tạo dựng không gian ấm áp, tử tế cho gia đình lẫn cộng đồng.",
    strategy: "Nên đi theo các ngành tạo giá trị chăm sóc bền vững: giáo dục, sức khỏe, thiết kế không gian, quản trị dịch vụ cao cấp hoặc doanh nghiệp định hướng cộng đồng.",
    careers: ["Giáo dục, đào tạo & Phát triển tài năng", "Y tế, dinh dưỡng & Chăm sóc sức khỏe toàn diện", "Thiết kế nội thất, kiến trúc & Nghệ thuật sống", "Quản trị dịch vụ khách hàng & Doanh nghiệp xã hội"],
    lessons: ["Yêu thương bản thân ngang bằng với sự chăm lo cho người khác", "Tránh cầu toàn quá mức dẫn đến tự tạo áp lực", "Cho người thân không gian tự lập thay vì bao bọc hết"],
  },
  7: {
    title: "Nhà Chiêm Nghiệm & Chuyên Gia Tri Thức",
    dive: "Số Chủ Đạo 7 có chiều sâu phân tích sắc sảo, khả năng tự học vượt trội và khát khao tìm đến bản chất chân thật của mọi vấn đề.",
    strategy: "Nên đi theo con đường chuyên gia đầu ngành (Subject-Matter Expert), nghiên cứu R&D, khoa học dữ liệu, AI, cố vấn chiến lược hoặc giảng dạy chuyên sâu.",
    careers: ["Nghiên cứu AI, Khoa học dữ liệu & Kỹ thuật chuyên sâu", "Phân tích đầu tư, chiến lược & Kiểm định chất lượng", "Giảng viên, tác giả sách & Nhà nghiên cứu", "Cố vấn chuyên môn & Tâm lý học chiều sâu"],
    lessons: ["Cởi mở kết nối và chia sẻ tri thức thay vì tự cô lập", "Biến lý thuyết sâu sắc thành hành động thực tế có giá trị kinh tế", "Cân bằng lý trí sắc bén với sự ấm áp trong giao tiếp"],
  },
  8: {
    title: "Nhà Điều Hành & Làm Chủ Nguồn Lực",
    dive: "Số Chủ Đạo 8 mang năng lượng thực thi mạnh mẽ, tầm nhìn tài chính nhạy bén và bản lĩnh dẫn dắt các mục tiêu quy mô lớn.",
    strategy: "Nên đi theo con đường quản trị điều hành, kinh doanh thương mại, đầu tư tài chính, bất động sản hoặc xây dựng tổ chức tạo giá trị kinh tế lớn.",
    careers: ["Điều hành doanh nghiệp & Quản lý cấp cao", "Tài chính doanh nghiệp, ngân hàng & Đầu tư", "Kinh doanh bất động sản & Thương mại quy mô lớn", "Luật kinh tế & Tư vấn tái cấu trúc"],
    lessons: ["Cân bằng tham vọng thành tựu với đời sống tinh thần và gia đình", "Dùng quyền lực đi kèm đạo đức và sự công tâm (Nho Gia)", "Quản trị rủi ro kỹ lưỡng trong các giai đoạn tăng trưởng nóng"],
  },
  9: {
    title: "Người Phụng Sự & Tầm Nhìn Nhân Văn",
    dive: "Số Chủ Đạo 9 sở hữu tầm nhìn rộng mở, lòng trắc ẩn sâu sắc và năng lực tổng hợp kinh nghiệm để tạo ảnh hưởng tích cực đến số đông.",
    strategy: "Nên đi theo các lĩnh vực tạo tác động xã hội rộng: giáo dục khai phóng, nghệ thuật nhân văn, quản trị cộng đồng, công nghệ vì con người hoặc tư vấn phát triển bền vững.",
    careers: ["Lãnh đạo tổ chức cộng đồng & Phát triển bền vững (ESG)", "Giáo dục, truyền thông nhân văn & Nghệ thuật", "Y tế cộng đồng, tâm lý & Hỗ trợ phát triển con người", "Kinh doanh thương hiệu mang sứ mệnh xã hội"],
    lessons: ["Học cách buông bỏ quá khứ và những mối quan hệ đã hết duyên", "Giữ thực tế tài chính vững để nuôi dưỡng lý tưởng lớn", "Đặt mục tiêu cụ thể từng bước thay vì ôm đồm quá nhiều việc"],
  },
  11: {
    title: "Bậc Thầy Trực Giác & Soi Sáng (Số 11)",
    dive: "Số Chủ Đạo Bậc Thầy 11 kết hợp sức mạnh khởi tạo của số 1 với trực giác sâu thẳm của số 2, mang sứ mệnh truyền cảm hứng và khai mở nhận thức mới.",
    strategy: "Nên đi theo con đường cố vấn tầm nhìn, sáng tạo đột phá, công nghệ giáo dục, tâm lý – khai vấn hoặc lãnh đạo bằng cảm hứng và giá trị tinh thần.",
    careers: ["Nhà khai vấn (Executive Coach) & Diễn giả", "Thiết kế sáng tạo, nghệ thuật & Truyền thông chiều sâu", "Nghiên cứu đổi mới, tâm lý & Giáo dục khai phóng", "Cố vấn chiến lược & Xây dựng cộng đồng tri thức"],
    lessons: ["Giữ đôi chân trên mặt đất bằng kỷ luật hằng ngày", "Chuyển hóa sự nhạy cảm thần kinh thành sức mạnh sáng tạo", "Tin vào trực giác nhưng luôn kiểm chứng bằng hành động cụ thể"],
  },
  22: {
    title: "Kiến Trúc Sư Vĩ Đại & Hiện Thực Hóa (Số 22)",
    dive: "Số Chủ Đạo Bậc Thầy 22 mang năng lực biến những tầm nhìn lớn lao thành hệ thống thực tiễn có sức ảnh hưởng bền vững lâu dài.",
    strategy: "Nên đi theo con đường xây dựng hạ tầng công nghệ, kiến trúc quy mô, tập đoàn đa ngành hoặc dự án giáo dục – cộng đồng mang tính biểu tượng.",
    careers: ["Kiến trúc sư trưởng hệ thống & Công nghệ lớn", "Sáng lập doanh nghiệp nền tảng & Quy hoạch đô thị", "Lãnh đạo dự án quốc tế & Quỹ đầu tư tác động", "Quản trị chiến lược dài hạn"],
    lessons: ["Chia tầm nhìn lớn thành từng cột mốc nhỏ để tránh quá tải", "Xây đội ngũ kế cận vững mạnh thay vì tự gánh mọi thứ", "Giữ tâm khiêm hạ giữa những thành tựu lớn"],
  },
  33: {
    title: "Bậc Thầy Dẫn Dắt & Chữa Lành (Số 33)",
    dive: "Số Chủ Đạo Bậc Thầy 33 hội tụ năng lượng sáng tạo và lòng bác ái sâu rộng, có sức lan tỏa tích cực qua giáo dục, nghệ thuật và nâng đỡ cộng đồng.",
    strategy: "Nên đi theo con đường đào tạo chuyên gia, xây dựng học viện, chăm sóc sức khỏe tinh thần hoặc lãnh đạo các sáng kiến nhân văn quy mô lớn.",
    careers: ["Nhà giáo dục, sáng lập học viện & Đào tạo", "Chuyên gia chữa lành, tâm lý & Sức khỏe toàn diện", "Nghệ thuật truyền cảm hứng & Xuất bản", "Lãnh đạo dự án cộng đồng & Thiện nguyện bền vững"],
    lessons: ["Chăm sóc năng lượng cá nhân trước khi gánh vác nỗi lo của người khác", "Cân bằng giữa lý tưởng phụng sự và quản trị tài chính minh bạch", "Kiên nhẫn để giá trị lan tỏa tự nhiên"],
  },
};

const PERSONAL_YEAR_THEMES: Record<number, { label: string; theme: string; opp: string; adv: string }> = {
  1: { label: "Năm Cá Nhân 1 · Khởi Đầu Chu Kỳ 9 Năm", theme: "Gieo Hạt Mới & Mở Lối Tự Chủ", opp: "Cơ hội đổi hướng công việc, khởi động dự án cá nhân hoặc bước vào vai trò chủ động hơn.", adv: "Mạnh dạn chọn 1 hướng đi cốt lõi và bắt tay triển khai sớm." },
  2: { label: "Năm Cá Nhân 2 · Kết Nối & Nuôi Dưỡng", theme: "Hợp Tác Chiến Lược & Tinh Chỉnh", opp: "Thuận lợi tìm cộng sự đồng điệu, xây dựng quan hệ đối tác và cải thiện chuyện tình cảm.", adv: "Kiên nhẫn lắng nghe, tránh nóng vội ép tiến độ khi hạt giống đang nảy mầm." },
  3: { label: "Năm Cá Nhân 3 · Sáng Tạo & Lan Tỏa", theme: "Tỏa Sáng Thương Hiệu Cá Nhân", opp: "Giao tiếp, truyền thông, học kỹ năng mới và mở rộng mạng lưới đều mang lại tin vui.", adv: "Giữ tập trung vào dự án chính, tránh dàn trải nguồn lực." },
  4: { label: "Năm Cá Nhân 4 · Xây Dựng Nền Móng", theme: "Kỷ Luật, Hệ Thống & Tích Lũy Bền", opp: "Rất tốt để chuẩn hóa quy trình, nâng cấp chuyên môn sâu và củng cố tài sản nền tảng.", adv: "Chú trọng sức khỏe, làm chắc từng bước thay vì tìm đường tắt." },
  5: { label: "Năm Cá Nhân 5 · Chuyển Mình & Bứt Phá", theme: "Đổi Mới Mạnh Mẽ & Mở Rộng Biên Độ", opp: "Xuất hiện bước ngoặt bất ngờ về môi trường làm việc, thị trường mới hoặc cơ hội di chuyển.", adv: "Linh hoạt đón nhận cái mới nhưng vẫn giữ nguyên tắc quản trị rủi ro." },
  6: { label: "Năm Cá Nhân 6 · Gia Đạo & Trách Nhiệm", theme: "Gắn Kết Gia Đình & Uy Tín Bền Vững", opp: "Thuận lợi ổn định tổ ấm, nâng cao chất lượng sống và gặt hái thành quả từ sự tận tâm.", adv: "Cân bằng trách nhiệm gia đình và sự nghiệp, đừng ôm hết áp lực vào mình." },
  7: { label: "Năm Cá Nhân 7 · Chiêm Nghiệm & Nâng Tầm", theme: "Đào Sâu Trí Tuệ & Chiến Lược Dài Hạn", opp: "Thời điểm vàng để học nâng cao, nghiên cứu chuyên sâu và tái định vị con đường sự nghiệp.", adv: "Ưu tiên chất lượng hơn số lượng, tránh đầu tư mạo hiểm thiếu phân tích." },
  8: { label: "Năm Cá Nhân 8 · Thu Hoạch & Thành Tựu", theme: "Tăng Trưởng Tài Chính & Vị Thế", opp: "Nỗ lực từ 7 năm trước kết trái: cơ hội thăng chức, tăng thu nhập và mở rộng quy mô rõ nét.", adv: "Hành xử minh bạch, quản trị dòng tiền chặt chẽ và tái đầu tư khôn ngoan." },
  9: { label: "Năm Cá Nhân 9 · Khép Lại & Chuyển Giao", theme: "Hoàn Tất Chu Kỳ Cũ, Chuẩn Bị Trang Mới", opp: "Thanh lọc dự án kém hiệu quả, hoàn thiện mục tiêu dang dở và tạo giá trị cho cộng đồng.", adv: "Mạnh dạn buông bỏ lối mòn cũ để sẵn sàng đón chu kỳ 9 năm mới rực rỡ hơn." },
};

export async function synthesizeNumerologyReading(params: {
  fullName: string;
  birthDate: string;
  calc: NumerologyCalculation;
}): Promise<NumerologyReading> {
  const { fullName, calc } = params;
  const profile = LIFE_PATH_PROFILES[calc.lifePath] || LIFE_PATH_PROFILES[1];
  const py2026 = PERSONAL_YEAR_THEMES[calc.personalYear] || PERSONAL_YEAR_THEMES[1];

  const multiYearForecast: YearlyForecast[] = [0, 1, 2, 3, 4].map((offset) => {
    const year = 2026 + offset;
    const pyNum = ((calc.personalYear - 1 + offset) % 9) + 1;
    const info = PERSONAL_YEAR_THEMES[pyNum] || PERSONAL_YEAR_THEMES[1];
    return {
      year,
      cycleLabel: info.label,
      theme: info.theme,
      opportunity: info.opp,
      advice: info.adv,
    };
  });

  let overview = `Hồ sơ Thần Số Học Pythagoras của ${fullName} mang Con Số Chủ Đạo ${calc.lifePath} (${profile.title}), kết hợp Chỉ Số Sứ Mệnh ${calc.expression} và Chỉ Số Linh Hồn ${calc.soulUrge}. Đây là cấu trúc cho thấy nội lực rõ ràng, có lộ trình phát triển bền vững khi bạn chọn đúng môi trường phát huy thế mạnh tự nhiên.`;

  if (isLocalLlmReady()) {
    const hfNote = await generateHuggingFaceCommentary({
      topic: "Thần Số Học Pythagoras",
      contextSummary: `${fullName}, Đường Đời ${calc.lifePath}, Sứ Mệnh ${calc.expression}, Linh Hồn ${calc.soulUrge}, Năm Cá Nhân 2026 là ${calc.personalYear}.`,
    });
    if (hfNote) {
      overview += ` [Góc nhìn AI Qwen 2.5 cục bộ]: ${hfNote}`;
    }
  }

  return {
    archetypeTitle: profile.title,
    overview,
    lifePathDeepDive: profile.dive,
    soulAndExpressionSynergy: `Chỉ số Linh Hồn ${calc.soulUrge} phản ánh động lực sâu thẳm bên trong, trong khi Chỉ số Sứ Mệnh ${calc.expression} là cách bạn tạo giá trị cho xã hội. Khi kết nối cả hai cùng Chỉ số Nhân Cách ${calc.personality}, bạn sẽ làm việc vừa có cảm hứng vừa đạt hiệu quả bền lâu.`,
    birthChartAndArrows:
      calc.arrows.length > 0
        ? `Biểu đồ ngày sinh nổi bật với: ${calc.arrows
            .map((a) => `${a.name} (${a.summary})`)
            .join(" ")}`
        : "Các con số ngày sinh phân bổ hài hòa trên cả 3 trục Trí não – Cảm xúc – Thể chất, giúp bạn linh hoạt thích nghi với nhiều vai trò khác nhau.",
    personalYearForecast: `Năm 2026 là ${py2026.label} (${py2026.theme}). ${py2026.opp} ${py2026.adv}`,
    strategicDirection: profile.strategy,
    careerSuggestions: profile.careers,
    multiYearForecast,
    lifeLessons: profile.lessons,
  };
}

export async function synthesizeZodiacReading(params: {
  sign: ZodiacSign;
  period: "daily" | "weekly" | "monthly" | "compatibility";
  partnerSign?: ZodiacSign;
}): Promise<ZodiacReading> {
  const { sign, period, partnerSign } = params;
  const isCompat = period === "compatibility" && partnerSign;

  const elementMap: Record<ZodiacSign["element"], { color: string; time: string; ally: string }> = {
    Lửa: { color: "Đỏ hổ phách, vàng đồng", time: "09:00 – 11:30", ally: "Nhân Mã / Sư Tử / Bảo Bình" },
    Đất: { color: "Xanh rêu trầm, nâu cát, trắng ngà", time: "14:00 – 16:30", ally: "Kim Ngưu / Ma Kết / Cự Giải" },
    Khí: { color: "Xanh lam khói, bạc ánh kim", time: "08:00 – 10:30", ally: "Thiên Bình / Song Tử / Bạch Dương" },
    Nước: { color: "Xanh biển sâu, ngọc lam, trắng bạc", time: "19:00 – 21:30", ally: "Song Ngư / Bọ Cạp / Xử Nữ" },
  };

  const attr = elementMap[sign.element];

  if (isCompat && partnerSign) {
    const sameEl = sign.element === partnerSign.element;
    const harmonicPairs =
      (sign.element === "Lửa" && partnerSign.element === "Khí") ||
      (sign.element === "Khí" && partnerSign.element === "Lửa") ||
      (sign.element === "Đất" && partnerSign.element === "Nước") ||
      (sign.element === "Nước" && partnerSign.element === "Đất");

    const theme = sameEl
      ? "Đồng Nguyên Tố · Tần Số Cộng Hưởng"
      : harmonicPairs
      ? "Bổ Trợ Tự Nhiên · Dễ Đồng Hành Lâu Dài"
      : "Tương Phản Thú Vị · Bồi Đắp Qua Thấu Hiểu";

    let overview = `Sự kết hợp giữa ${sign.viName} (${sign.element}, chủ tinh ${sign.ruler}) và ${partnerSign.viName} (${partnerSign.element}, chủ tinh ${partnerSign.ruler}) tạo nên bức tranh "${theme}". ${
      sameEl || harmonicPairs
        ? "Hai cung dễ bắt nhịp trong giao tiếp, chia sẻ cùng tầm nhìn và hỗ trợ nhau tiến bộ tự nhiên."
        : "Hai bạn mang hai góc nhìn khác biệt — nếu tôn trọng nhịp sống riêng sẽ trở thành mảnh ghép bổ khuyết cực kỳ đắt giá cho nhau."
    }`;

    if (isLocalLlmReady()) {
      const hfNote = await generateHuggingFaceCommentary({
        topic: "Độ hòa hợp 2 Cung Hoàng Đạo",
        contextSummary: `${sign.viName} (${sign.element}) và ${partnerSign.viName} (${partnerSign.element}) — ${theme}.`,
      });
      if (hfNote) overview += ` [AI Qwen 2.5]: ${hfNote}`;
    }

    return {
      title: `Hòa Hợp Chiêm Tinh: ${sign.viName} & ${partnerSign.viName}`,
      celestialTheme: theme,
      overview,
      loveAndConnection: `${sign.viName} mang nét ${sign.traits.toLowerCase()} còn ${partnerSign.viName} nổi bật ở sự ${partnerSign.traits.toLowerCase()} Chìa khóa gắn kết là đối thoại thẳng thắn và giữ sự tôn trọng không gian riêng.`,
      workAndFinance: `Trong hợp tác công việc, một người giỏi khởi xướng định hướng, người còn lại giỏi tinh chỉnh chi tiết — phân vai rõ ràng ngay từ đầu sẽ mang lại hiệu suất rất cao.`,
      innerBalance: `Dành thời gian cùng trải nghiệm hoạt động ngoài trời hoặc trò chuyện sâu không thiết bị điện tử để làm mới kết nối cảm xúc.`,
      harmonicAttributes: {
        color: attr.color,
        number: "2 · 6 · 9",
        bestTime: attr.time,
        companionSign: partnerSign.viName,
      },
      advice: `Lấy sự thấu hiểu làm cầu nối: điều khác biệt giữa ${sign.viName} và ${partnerSign.viName} chính là cơ hội để cả hai cùng trưởng thành.`,
    };
  }

  const periodText =
    period === "daily" ? "hôm nay" : period === "weekly" ? "tuần này" : "tháng này";

  let overview = `Trong chu kỳ ${periodText}, chòm sao ${sign.viName} (nguyên tố ${sign.element}, nhóm ${sign.modality}, chủ tinh ${sign.ruler}) đón luồng khí thuận lợi để tập trung vào mục tiêu cốt lõi. Bản chất "${sign.traits}" giúp bạn giải quyết gọn gàng những đầu việc còn dang dở.`;

  if (isLocalLlmReady()) {
    const hfNote = await generateHuggingFaceCommentary({
      topic: `Chiêm tinh ${sign.viName} ${periodText}`,
      contextSummary: `${sign.viName}, nguyên tố ${sign.element}, chủ tinh ${sign.ruler}.`,
    });
    if (hfNote) overview += ` [AI Qwen 2.5]: ${hfNote}`;
  }

  return {
    title: `Bản Đồ Sao ${sign.viName} — Vận Trình ${period === "daily" ? "Hôm Nay" : period === "weekly" ? "Tuần Này" : "Tháng Này"}`,
    celestialTheme: `Vượng Khí ${sign.element} · Chủ Tinh ${sign.ruler}`,
    overview,
    loveAndConnection: `Sự chân thành và lắng nghe trọn vẹn giúp các mối quan hệ của ${sign.viName} trở nên ấm áp hơn. Người độc thân dễ có cuộc trò chuyện đáng nhớ trong môi trường học tập hoặc công việc.`,
    workAndFinance: `Ưu tiên hoàn thiện công việc có giá trị dài hạn thay vì chạy theo quá nhiều lời mời cùng lúc. Chi tiêu nên giữ nguyên tắc dự phòng rõ ràng.`,
    innerBalance: `Năng lượng nguyên tố ${sign.element} cần được tái tạo bằng nhịp sinh hoạt điều độ và 15 phút tĩnh lặng cuối ngày.`,
    harmonicAttributes: {
      color: attr.color,
      number: String((sign.startMonth + sign.startDay) % 9 + 1),
      bestTime: attr.time,
      companionSign: attr.ally,
    },
    advice: `Đi chậm lại một nhịp để nhìn rõ bức tranh toàn cảnh — khi tâm sáng, mọi lựa chọn của ${sign.viName} đều đi đúng quỹ đạo.`,
  };
}

export async function synthesizeIChingReading(params: {
  question: string;
  category: string;
  hexagram: IChingHexagram;
  changingLines: number[];
  yangCount: number;
  destiny: BirthYearDestiny | null;
}): Promise<IChingReading> {
  const { question, category, hexagram, changingLines, yangCount, destiny } = params;
  const yinCount = 6 - yangCount;
  const hasChanging = changingLines.length > 0;

  let answerToQuestion = `Với câu hỏi về ${category.toLowerCase()} ("${question}"), bạn gieo được Quẻ số ${hexagram.number} — ${hexagram.name} (${hexagram.hanViet}). Ý tượng cốt lõi của quẻ là: ${hexagram.essence} ${
    destiny
      ? `Đối chiếu với bản mệnh ${destiny.canChi} (${destiny.napAm}, hành ${destiny.element}), thời vận đang khuyến khích bạn hành sự có kế hoạch và giữ chữ tín làm đầu.`
      : "Đây là tín hiệu nhắc bạn nắm rõ quy luật thời thế để tiến thoái đúng nhịp."
  }`;

  if (isLocalLlmReady()) {
    const hfNote = await generateHuggingFaceCommentary({
      topic: "Kinh Dịch & Âm Dương Phong Thủy",
      contextSummary: `Quẻ ${hexagram.number} ${hexagram.name} (${hexagram.upperTrigram} trên ${hexagram.lowerTrigram}), ý tượng: ${hexagram.essence}.`,
      userQuestion: question,
    });
    if (hfNote) answerToQuestion += ` [AI Qwen 2.5]: ${hfNote}`;
  }

  return {
    verdictLabel:
      yangCount >= 4
        ? "Dương Khí Thịnh · Chủ Động Khai Mở"
        : yinCount >= 4
        ? "Âm Khí Nhu Hòa · Tĩnh Tâm Tích Lũy"
        : "Âm Dương Quân Bình · Thuận Thế Hành Đạo",
    hexagramMeaning: `Thượng Quái ${hexagram.upperTrigram} kết hợp Hạ Quái ${hexagram.lowerTrigram} tạo nên tượng ${hexagram.name}. ${hexagram.essence}`,
    answerToQuestion,
    changingLinesInsight: hasChanging
      ? `Quẻ xuất hiện hào động tại vị trí Hào ${changingLines.join(", ")} — cho thấy tình thế không đứng yên mà sắp có chuyển biến rõ nét. Cần chủ động chuẩn bị phương án dự phòng và đón đầu thay đổi.`
      : "Quẻ tĩnh (không có hào động) biểu thị hoàn cảnh hiện tại tương đối ổn định, kết quả phụ thuộc lớn vào sự bền bỉ và nhất quán trong lựa chọn ban đầu của bạn.",
    yinYangFengShui: {
      yinYangState: `Tỷ lệ ${yangCount} hào Dương / ${yinCount} hào Âm: ${
        yangCount > yinCount
          ? "Thế Dương mạnh, thích hợp hành động minh bạch nhưng cần tiết chế nóng nảy."
          : yinCount > yangCount
          ? "Thế Âm dày, nên lấy nhu thắng cương, kiên nhẫn quan sát và bồi đắp nội lực."
          : "Âm Dương cân bằng 3–3, thuận lợi dung hòa lợi ích đôi bên và đàm phán."
      }`,
      fiveElementsNote: destiny
        ? `Thượng Quái ${hexagram.upperTrigram} và Hạ Quái ${hexagram.lowerTrigram} tác động vào bản mệnh hành ${destiny.element} (${destiny.napAm}). Hãy ưu tiên năng lượng hành ${destiny.cycle.generatedBy} để kích sinh và giảm áp lực từ hành ${destiny.cycle.overcomeBy}.`
        : `Tương tác giữa Thượng Quái ${hexagram.upperTrigram} và Hạ Quái ${hexagram.lowerTrigram} nhắc bạn giữ dòng khí lưu thông hài hòa giữa mục tiêu bên ngoài và nội lực bên trong.`,
      fengShuiAdjustment: destiny?.kuaGroup
        ? `Ưu tiên bố trí bàn làm việc theo nhóm ${destiny.kuaGroup} (${destiny.kuaTrigram}), giữ lối đi thông thoáng, tăng ánh sáng ấm dịu và thêm yếu tố ${FIVE_ELEMENTS_DATA[destiny.cycle.generatedBy].material.toLowerCase()}.`
        : "Giữ không gian làm việc gọn gàng, thông gió tự nhiên và mở sáng góc phía Đông hoặc Đông Nam để kích hoạt sinh khí mới.",
    },
    dosAndDonts: {
      shouldDo: [
        "Giữ thái độ điềm tĩnh, minh bạch các điều khoản và tham khảo thêm ý kiến người có kinh nghiệm",
        "Hành động theo từng mốc nhỏ chắc chắn, ưu tiên chất lượng bền vững",
        "Nuôi dưỡng chữ tín và sự hài hòa trong quan hệ với cộng sự",
      ],
      shouldAvoid: [
        "Quyết định theo cảm xúc nhất thời hoặc nghe theo lời đồn thiếu kiểm chứng",
        "Đốt cháy giai đoạn hoặc dồn toàn bộ nguồn lực vào một kênh rủi ro cao",
        "Cố chấp giữ cách làm cũ khi hoàn cảnh đã phát tín hiệu chuyển đổi",
      ],
    },
    proverb: "Thuận thời mà tiến, giữ đức mà bền — biết đủ và biết dừng chính là gốc của cát tường.",
  };
}
