import { IChingHexagram } from "../types/divination";

// Trigram binary codes (bottom to top):
// Càn (Trời): 111, Đoài (Đầm): 110, Ly (Lửa): 101, Chấn (Sấm): 100
// Tốn (Gió): 011, Khảm (Nước): 010, Cấn (Núi): 001, Khôn (Đất): 000

const TRIGRAMS: Record<string, { name: string; nature: string }> = {
  "111": { name: "Càn", nature: "Trời" },
  "110": { name: "Đoài", nature: "Đầm" },
  "101": { name: "Ly", nature: "Lửa" },
  "100": { name: "Chấn", nature: "Sấm" },
  "011": { name: "Tốn", nature: "Gió" },
  "010": { name: "Khảm", nature: "Nước" },
  "001": { name: "Cấn", nature: "Núi" },
  "000": { name: "Khôn", nature: "Đất" },
};

// Map from `${lowerBinary}${upperBinary}` (6 lines bottom-to-top) -> [King Wen #, Name, Han-Viet, Essence]
const HEXAGRAM_TABLE: Record<string, [number, string, string, string]> = {
  "111111": [1, "Thuần Càn", "Càn Vi Thiên", "Cương kiện, sáng tạo không ngừng, thời cơ hanh thông mạnh mẽ."],
  "000000": [2, "Thuần Khôn", "Khôn Vi Địa", "Nhu thuận, bao dung, lấy sự bền bỉ và nuôi dưỡng làm gốc."],
  "100010": [3, "Thủy Lôi Truân", "Truân", "Khởi đầu còn gian nan, cần kiên nhẫn tích lũy và nhờ người trợ lực."],
  "010001": [4, "Sơn Thủy Mông", "Mông", "Giai đoạn học hỏi khai mở, giữ lòng khiêm cung để cầu minh sư."],
  "111010": [5, "Thủy Thiên Nhu", "Nhu", "Chờ thời cơ chín muồi với tâm thế vững vàng, chớ nóng vội."],
  "010111": [6, "Thiên Thủy Tụng", "Tụng", "Tránh tranh chấp cực đoan, lấy hòa giải và công minh làm trọng."],
  "010000": [7, "Địa Thủy Sư", "Sư", "Tổ chức kỷ luật chặt chẽ, quy tụ đồng đội cùng chí hướng."],
  "000010": [8, "Thủy Địa Tỷ", "Tỷ", "Đoàn kết gắn bó, tìm được người đồng hành chân thành tin cậy."],
  "111011": [9, "Phong Thiên Tiểu Súc", "Tiểu Súc", "Tích lũy từng bước nhỏ, điều tiết khéo léo trước khi bứt phá."],
  "110111": [10, "Thiên Trạch Lý", "Lý", "Hành xử cẩn trọng, giữ lễ nghĩa và nguyên tắc để vượt vùng nhạy cảm."],
  "111000": [11, "Địa Thiên Thái", "Thái", "Trời đất giao hòa, vận thế hanh thông, mưu sự dễ thành."],
  "000111": [12, "Thiên Địa Bĩ", "Bĩ", "Thời vận tạm bế tắc, nên thu mình dưỡng đức chờ chu kỳ chuyển mình."],
  "101111": [13, "Thiên Hỏa Đồng Nhân", "Đồng Nhân", "Đồng tâm hiệp lực, mở rộng kết nối dựa trên lý tưởng chung."],
  "111101": [14, "Hỏa Thiên Đại Hữu", "Đại Hữu", "Thịnh vượng sung túc, tài lộc và danh vọng tỏa sáng khi biết chia sẻ."],
  "001000": [15, "Địa Sơn Khiêm", "Khiêm", "Khiêm tốn giữ mình giữa thành công, càng nhún nhường càng bền vững."],
  "000100": [16, "Lôi Địa Dự", "Dự", "Khí thế phấn chấn, chuẩn bị chu đáo để đón tin vui và cơ hội mới."],
  "100110": [17, "Trạch Lôi Tùy", "Tùy", "Linh hoạt thuận theo thời thế, hòa hợp cùng dòng chảy tự nhiên."],
  "011001": [18, "Sơn Phong Cổ", "Cổ", "Chỉnh đốn điều cũ kỹ, cải tổ tận gốc để mở ra sinh khí mới."],
  "110000": [19, "Địa Trạch Lâm", "Lâm", "Vận khí đang lên mạnh, chủ động nắm bắt cơ hội và chăm lo đại cuộc."],
  "000011": [20, "Phong Địa Quán", "Quán", "Quan sát thấu đáo từ tầm cao, chiêm nghiệm kỹ trước khi quyết định."],
  "100101": [21, "Hỏa Lôi Phệ Hạp", "Phệ Hạp", "Giải quyết dứt khoát vướng mắc bằng sự minh bạch và công bằng."],
  "101001": [22, "Sơn Hỏa Bí", "Bí", "Chú trọng hình thức tinh tế song hành cùng giá trị chân thực bên trong."],
  "000001": [23, "Sơn Địa Bác", "Bác", "Cũ kỹ dần rơi rụng, nên bảo toàn thực lực và tránh đầu tư mạo hiểm."],
  "100000": [24, "Địa Lôi Phục", "Phục", "Một dương khí quay về, đánh dấu sự hồi sinh và khởi sắc từng bước."],
  "100111": [25, "Thiên Lôi Vô Vọng", "Vô Vọng", "Giữ tâm chân thành, thuận theo lẽ tự nhiên, chớ mưu cầu phi nghĩa."],
  "111001": [26, "Sơn Thiên Đại Súc", "Đại Súc", "Tích tụ tài đức và nguồn lực dồi dào, sẵn sàng cho việc lớn."],
  "100001": [27, "Sơn Lôi Di", "Di", "Chú trọng nuôi dưỡng thân tâm, cẩn trọng lời ăn tiếng nói hằng ngày."],
  "011110": [28, "Trạch Phong Đại Quá", "Đại Quá", "Áp lực vượt ngưỡng thông thường, cần giải pháp táo bạo và điểm tựa vững."],
  "010010": [29, "Thuần Khảm", "Khảm Vi Thủy", "Đi qua thử thách liên tiếp bằng sự bình tĩnh, linh hoạt như dòng nước."],
  "101101": [30, "Thuần Ly", "Ly Vi Hỏa", "Sáng suốt, văn minh và rực rỡ khi tìm đúng nền tảng để nương tựa."],
  "001110": [31, "Trạch Sơn Hàm", "Hàm", "Cảm ứng chân thành giữa người với người, thuận lợi nhân duyên và hợp tác."],
  "011100": [32, "Lôi Phong Hằng", "Hằng", "Bền bỉ giữ vững định hướng lâu dài, thành quả đến từ sự nhất quán."],
  "001111": [33, "Thiên Sơn Độn", "Độn", "Biết lùi đúng lúc để giữ thế chủ động, tránh hao tổn vô ích."],
  "111100": [34, "Lôi Thiên Đại Tráng", "Đại Tráng", "Nội lực sung mãn, tiến bước mạnh mẽ nhưng phải giữ chuẩn mực đạo lý."],
  "000101": [35, "Hỏa Địa Tấn", "Tấn", "Ánh sáng lên cao, sự nghiệp thăng tiến thuận lợi và được ghi nhận."],
  "101000": [36, "Địa Hỏa Minh Di", "Minh Di", "Tạm ẩn tài năng giữa hoàn cảnh phức tạp, giữ sáng trí tuệ bên trong."],
  "101011": [37, "Phong Hỏa Gia Nhân", "Gia Nhân", "Gia đạo hòa thuận, củng cố hậu phương vững chắc làm nền cho sự nghiệp."],
  "110101": [38, "Hỏa Trạch Khuê", "Khuê", "Có sự khác biệt góc nhìn, tôn trọng dị biệt để tìm điểm giao chung."],
  "001010": [39, "Thủy Sơn Kiển", "Kiển", "Đường trước có chướng ngại, nên dừng lại rà soát và tìm quý nhân hỗ trợ."],
  "010100": [40, "Lôi Thủy Giải", "Giải", "Khúc mắc dần được tháo gỡ, hành động nhanh gọn để nhẹ gánh lo âu."],
  "110001": [41, "Sơn Trạch Tổn", "Tổn", "Bớt điều thừa để bồi đắp điều cốt lõi, hy sinh ngắn hạn cho lợi ích bền lâu."],
  "100011": [42, "Phong Lôi Ích", "Ích", "Thời vận tăng trưởng, thêm phúc thêm lộc, thích hợp mở rộng dự định."],
  "111110": [43, "Trạch Thiên Quải", "Quải", "Quyết đoán loại bỏ điều bất ổn một cách quang minh, tránh nóng nảy."],
  "011111": [44, "Thiên Phong Cấu", "Cấu", "Gặp gỡ bất ngờ mang nhiều biến số, cần tỉnh táo giữ ranh giới."],
  "000110": [45, "Trạch Địa Tụy", "Tụy", "Hội tụ nhân tài và nguồn lực, chung sức tạo nên thành quả lớn."],
  "011000": [46, "Địa Phong Thăng", "Thăng", "Tiến lên từng bậc vững chắc như mầm cây vươn cao, có quý nhân nâng đỡ."],
  "010110": [47, "Trạch Thủy Khốn", "Khốn", "Hoàn cảnh eo hẹp thử thách ý chí, giữ vững niềm tin sẽ thấy lối ra."],
  "011010": [48, "Thủy Phong Tỉnh", "Tỉnh", "Nguồn giá trị sâu bền như giếng nước trong, cần chăm chút nền tảng."],
  "101110": [49, "Trạch Hỏa Cách", "Cách", "Cải cách mạnh mẽ khi thời cơ đã chín, đổi mới để vươn tầm."],
  "011101": [50, "Hỏa Phong Đỉnh", "Đỉnh", "Cát tường vững chãi, hội tụ tinh hoa, thuận lợi kiến lập sự nghiệp."],
  "100100": [51, "Thuần Chấn", "Chấn Vi Lôi", "Biến động đột ngột giúp thức tỉnh, giữ tâm định sẽ chuyển nguy thành an."],
  "001001": [52, "Thuần Cấn", "Cấn Vi Sơn", "Biết dừng đúng chỗ, tĩnh tâm an định như núi vững giữa biến động."],
  "001011": [53, "Phong Sơn Tiệm", "Tiệm", "Tiến triển tuần tự, vững vàng theo từng giai đoạn, tránh đốt cháy giai đoạn."],
  "110100": [54, "Lôi Trạch Quy Muội", "Quy Muội", "Cẩn trọng trong các cam kết mới, cân nhắc kỹ vị thế và mục tiêu dài hạn."],
  "101100": [55, "Lôi Hỏa Phong", "Phong", "Thịnh đạt rực rỡ ở đỉnh cao, biết giữ sự minh triết để duy trì bền lâu."],
  "001101": [56, "Hỏa Sơn Lữ", "Lữ", "Giai đoạn di chuyển hoặc thay đổi môi trường, giữ thái độ khiêm hòa."],
  "011011": [57, "Thuần Tốn", "Tốn Vi Phong", "Mềm mại thấm sâu như gió thuận, thuyết phục bằng sự kiên trì tinh tế."],
  "110110": [58, "Thuần Đoài", "Đoài Vi Trạch", "Hoan hỷ, giao tiếp thuận hòa, chia sẻ niềm vui mang lại phúc khí."],
  "010011": [59, "Phong Thủy Hoán", "Hoán", "Phá tan băng giá và chia rẽ, khơi thông dòng chảy mới bằng lòng bao dung."],
  "110010": [60, "Thủy Trạch Tiết", "Tiết", "Thiết lập khuôn khổ và tiết độ hợp lý để bảo vệ nguồn lực lâu dài."],
  "110011": [61, "Phong Trạch Trung Phu", "Trung Phu", "Chữ tín và lòng chân thành cảm hóa được mọi hoàn cảnh khó khăn."],
  "001100": [62, "Lôi Sơn Tiểu Quá", "Tiểu Quá", "Chú trọng chi tiết nhỏ, hành sự khiêm cẩn, chưa phải lúc làm việc quá lớn."],
  "101010": [63, "Thủy Hỏa Ký Tế", "Ký Tế", "Mọi việc đã vào guồng hoàn tất, cần phòng ngừa chủ quan để giữ thành quả."],
  "010101": [64, "Hỏa Thủy Vị Tế", "Vị Tế", "Chặng cuối trước khi sang trang mới, cần cẩn trọng từng bước để trọn vẹn."],
};

export function lookupHexagram(linesBottomToTop: boolean[]): IChingHexagram {
  const binary = linesBottomToTop.map((isYang) => (isYang ? "1" : "0")).join("");
  const lowerKey = binary.slice(0, 3);
  const upperKey = binary.slice(3, 6);
  const lower = TRIGRAMS[lowerKey] || { name: "Càn", nature: "Trời" };
  const upper = TRIGRAMS[upperKey] || { name: "Càn", nature: "Trời" };
  const entry = HEXAGRAM_TABLE[binary] || HEXAGRAM_TABLE["111111"];

  return {
    number: entry[0],
    binary,
    name: entry[1],
    hanViet: entry[2],
    upperTrigram: `${upper.name} (${upper.nature})`,
    lowerTrigram: `${lower.name} (${lower.nature})`,
    essence: entry[3],
  };
}
