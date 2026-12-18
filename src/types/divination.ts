export type StudioTab = "scan" | "tarot" | "numerology" | "zodiac" | "iching";

export interface DetectedFeature {
  id: string;
  name: string;
  observation: string;
  meaning: string;
  x: number;
  y: number;
}

export interface FiveElementsAnalysis {
  dominantElement: "Kim" | "Mộc" | "Thủy" | "Hỏa" | "Thổ";
  supportingElement: "Kim" | "Mộc" | "Thủy" | "Hỏa" | "Thổ";
  restrainingElement: "Kim" | "Mộc" | "Thủy" | "Hỏa" | "Thổ";
  yinYangNature: string;
  generatingCycleNote: string;
  overcomingCycleNote: string;
}

export interface FengShuiHarmony {
  auspiciousDirection: string;
  balancingColors: string;
  livingSpaceTip: string;
  dailyRitual: string;
}

export interface YearlyForecast {
  year: number;
  cycleLabel: string;
  theme: string;
  opportunity: string;
  advice: string;
}

export interface PalmFaceReading {
  isValidSubject: boolean;
  invalidReason: string;
  title: string;
  archetypeLabel: string;
  elementalProfile: string;
  summary: string;
  detectedFeatures: DetectedFeature[];
  fiveElements: FiveElementsAnalysis;
  fengShuiHarmony: FengShuiHarmony;
  lifeDomains: {
    careerAndWealth: string;
    loveAndFamily: string;
    vitalityAndMind: string;
  };
  recommendedPaths: string[];
  multiYearForecast: YearlyForecast[];
  guidance: string[];
  closingQuote: string;
}

export interface TarotCardData {
  id: number;
  numeral: string;
  name: string;
  viName: string;
  element: string;
  uprightKeywords: string;
  reversedKeywords: string;
  daoistArchetype: string;
  confucianVirtue: string;
  motif: string;
}

export interface DrawnTarotCard {
  card: TarotCardData;
  position: string;
  reversed: boolean;
  revealed: boolean;
}

export interface TarotReading {
  headline: string;
  coreMessage: string;
  daoistPerspective: {
    principle: string;
    insight: string;
  };
  confucianPerspective: {
    virtue: string;
    insight: string;
  };
  yinYangBalance: string;
  cardInterpretations: Array<{
    position: string;
    cardTitle: string;
    orientation: string;
    analysis: string;
  }>;
  actionSteps: string[];
  affirmation: string;
}

export interface NumerologyCalculation {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  birthdayNumber: number;
  personalYear: number;
  birthChartCounts: Record<number, number>;
  arrows: Array<{
    code: string;
    name: string;
    type: "strength" | "lesson";
    summary: string;
  }>;
}

export interface NumerologyReading {
  archetypeTitle: string;
  overview: string;
  lifePathDeepDive: string;
  soulAndExpressionSynergy: string;
  birthChartAndArrows: string;
  personalYearForecast: string;
  strategicDirection: string;
  careerSuggestions: string[];
  multiYearForecast: YearlyForecast[];
  lifeLessons: string[];
}

export interface ZodiacSign {
  id: string;
  viName: string;
  latinName: string;
  dateRange: string;
  element: "Lửa" | "Đất" | "Khí" | "Nước";
  modality: "Thống Lĩnh" | "Kiên Định" | "Linh Hoạt";
  ruler: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  traits: string;
}

export interface ZodiacReading {
  title: string;
  celestialTheme: string;
  overview: string;
  loveAndConnection: string;
  workAndFinance: string;
  innerBalance: string;
  harmonicAttributes: {
    color: string;
    number: string;
    bestTime: string;
    companionSign: string;
  };
  advice: string;
}

export interface HexagramLine {
  lineNumber: number; // 1 (bottom) to 6 (top)
  coins: [number, number, number]; // 3 = dương (mặt chữ), 2 = âm (mặt hình)
  sum: 6 | 7 | 8 | 9;
  isYang: boolean;
  isChanging: boolean;
}

export interface IChingHexagram {
  number: number;
  binary: string; // 6 chars from bottom (line 1) to top (line 6), '1' = yang, '0' = yin
  name: string;
  hanViet: string;
  upperTrigram: string;
  lowerTrigram: string;
  essence: string;
}

export interface IChingReading {
  verdictLabel: string;
  hexagramMeaning: string;
  answerToQuestion: string;
  changingLinesInsight: string;
  yinYangFengShui: {
    yinYangState: string;
    fiveElementsNote: string;
    fengShuiAdjustment: string;
  };
  dosAndDonts: {
    shouldDo: string[];
    shouldAvoid: string[];
  };
  proverb: string;
}

export interface SavedReading {
  id: string;
  kind: "palm" | "face" | "tarot" | "numerology" | "zodiac" | "iching";
  kindLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  createdAt: string;
  details: string[];
}
