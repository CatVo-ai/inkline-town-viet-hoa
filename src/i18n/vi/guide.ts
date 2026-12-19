/**
 * Tiếng Việt cho hướng dẫn thị trưởng (`game/rules/guide.ts`):
 * các bước cần làm, lý do, điều kiện hoàn thành và thông báo tiến độ.
 */
import type { GoodId, KindId } from "../../game/content/index.ts"
import type { Chapter, GuideLocked, GuideSoon, GuideStepId, GuideWaiting } from "../../game/rules/guide.ts"
import * as token from "../token.ts"
import type { Wording } from "../wording.ts"

const k = (id: KindId, shown?: string) => token.kind(id, shown)
const g = (id: GoodId, shown?: string) => token.good(id, shown)
const tool = token.command
const map = token.view
const tap = token.device("chạm", "bấm")
const Tap = token.device("Chạm", "Bấm")

interface Step {
  readonly action: string
  readonly why: string
  readonly goal: string
}

const chapters = {
  founding: "Lập ấp",
  standing: "Giữ vững thị trấn",
  citizens: "Phát triển thị dân",
  governing: "Điều hành"
} satisfies Record<Chapter, string>

const steps = {
  // ── Mở đầu theo thứ tự ──
  homes: {
    action: `Chọn ${tool("homes")} rồi kéo dọc theo con đường xám quanh tòa thị chính${token.device(", sau đó chạm Xây", "")}.`,
    why: "Di dân sẽ dọn vào các nhà tiếp giáp đường, và mỗi căn nhà đều đóng thuế: nguồn thu chính của thị trấn.",
    goal: "có một căn nhà hoàn thành"
  },
  road: {
    action: `Chọn ${tool("road")} rồi kéo một tuyến đường từ đường tòa thị chính ra phía bờ nước.`,
    why: `Mọi công trình đều cần đường chạm vào chính giữa một cạnh, nếu không sẽ không ai tới được. Tiếp theo sẽ xây ${k("fishery")}, cần ở gần nước.`,
    goal: "đường dẫn tới cách mặt nước tối đa hai ô"
  },
  fishery: {
    action: `${Tap} ${k("fishery")}, rồi đặt dọc tuyến đường đó, cách mặt nước không quá hai ô.`,
    why: `Di dân ăn ${g("fish")}. Thị trấn chỉ có sẵn một ít ban đầu, và ${g("fish")} sẽ bị hỏng nếu để lâu trong kho.`,
    goal: `có một ${k("fishery")}`
  },
  look: {
    action: `Chọn ${tool("select")} rồi ${tap} vào ${k("fishery")} để mở bảng thông tin.`,
    why: "Công trình cần nhân công từ các nhà trong phạm vi 15 ô đường; bảng thông tin cho biết hiện có bao nhiêu người và điều gì đang cản trở. Bộ đếm việc làm ở trên cùng tổng hợp tất cả.",
    goal: "mở bảng thông tin một công trình"
  },
  lumberjack: {
    action: `Xây ${k("lumberjack")} trên đường cạnh rừng cây.`,
    why: `${g("planks", "Ván gỗ")} sắp cạn, mà mọi nhà cửa và công trình đều cần đến. ${g("wood", "Gỗ")} là nguyên liệu đầu vào của ${g("planks")}.`,
    goal: `có một ${k("lumberjack")}`
  },
  sawmill: {
    action: `Xây ${k("sawmill")} trên đường gần ${k("lumberjack")}.`,
    why: `Hàng hóa đi theo chuỗi sản xuất: ${k("lumberjack")} đốn ${g("wood")}, rồi ${k("sawmill")} xẻ thành ${g("planks")}. Phu khuân vác sẽ vận chuyển hàng dọc theo đường.`,
    goal: `có một ${k("sawmill")}`
  },
  term: {
    action: `Mở bảng ${tool("town")} và xem các mục tiêu ở phần trên cùng.`,
    why: `Đạt mục tiêu sẽ nâng cấp thị trấn từ ấp lên làng, thị trấn và thành phố, mỗi cấp đều có thưởng từ Hoàng gia. Dùng ${tool("pause")} để dừng đồng hồ bất cứ khi nào cần suy nghĩ.`,
    goal: "mở bảng thị trấn"
  },
  grow: {
    action: "Mở thêm đường và dựng nhà cho đến khi có mười căn nhà.",
    why: `Đông dân hơn sẽ thu nhiều thuế hơn và mở khóa công trình mới trong mục ${tool("build")}. Hướng dẫn chỉ gợi ý xây công trình khi thị trấn thực sự cần.`,
    goal: "có 10 căn nhà"
  },

  // ── Giai đoạn phát triển thị dân ──
  quarry: {
    action: `Xây ${k("quarry")} trên đường cạnh các khối đá sáng màu.`,
    why: `${g("stone", "Đá")} đang vơi dần, mà các xưởng phục vụ thị dân đều cần đá. Các khối đá sẫm màu là ${g("ore")}, dùng về sau.`,
    goal: `có một ${k("quarry")}`
  },
  cloth: {
    action: `Xây ${k("sheep")} và ${k("weaver")} trên các tuyến đường gần nhau.`,
    why: `Nhà dân lên cấp nhà thị dân khi có ${g("bread")}, ${g("cloth")} và tín ngưỡng. ${k("sheep")} xén ${g("wool")}, còn ${k("weaver")} dệt thành ${g("cloth")}.`,
    goal: `có một ${k("sheep")} và một ${k("weaver")}`
  },
  chapel: {
    action: `Xây ${k("chapel")} trên đường giữa khu dân cư.`,
    why: `Tín ngưỡng là nhu cầu thứ hai. Tu sĩ của ${k("chapel")} mang tín ngưỡng tới các nhà đi qua, và ${k("chapel")} cũng làm con phố quanh đó đáng sống hơn.`,
    goal: `có một ${k("chapel")}`
  },
  wheat: {
    action: `Xây ${k("farm")} và ${k("mill")}.`,
    why: `${g("bread", "Bánh mì")} là nhu cầu thứ ba với chuỗi dài nhất: ${k("farm")} trồng ${g("wheat")}, rồi ${k("mill")} xay thành ${g("flour")}.`,
    goal: `có một ${k("farm")} và một ${k("mill")}`
  },
  bakery: {
    action: `Xây ${k("bakery")} gần ${k("mill")}.`,
    why: `Tiệm nướng ${g("flour")} từ ${k("mill")} thành ${g("bread")}. Ngay cả nhà di dân có ${g("bread")} trên bàn ăn cũng đóng thuế gấp rưỡi.`,
    goal: `có một ${k("bakery")}`
  },
  citizens: {
    action: `Chọn ${tool("select")} rồi ${tap} vào một căn nhà để xem còn thiếu gì để đón thị dân.`,
    why: `Khi có ${g("bread")}, ${g("cloth")}, tín ngưỡng và con phố đạt độ hấp dẫn 5, nhà sẽ tự nâng cấp ngay khi kho đủ ${g("planks")} và ${g("stone")}. Bảng nhà sẽ liệt kê phần còn thiếu.`,
    goal: "căn nhà đầu tiên đón thị dân"
  },
  goals: {
    action: `Mở bảng ${tool("town")} để xem các mục tiêu đã gần đạt đến đâu.`,
    why: "Những thị dân đầu tiên đã dọn vào, và mỗi cấp bậc tiếp theo đòi hỏi tỷ lệ thị dân cao hơn.",
    goal: "mở bảng thị trấn"
  },
  ranks: {
    action: `Hoàn thành mọi mục tiêu trong bảng ${tool("town")} để nâng cấp bậc thị trấn.`,
    why: `Giữ vững mục tiêu trong hai phút để thăng cấp, lên tới thành phố. Cấp thị trấn mở khóa nâng cấp cho ${k("market")} và ${k("chapel")}. Hướng dẫn sẽ nhắc khi có việc cần xử lý.`,
    goal: "thị trấn đạt cấp thành phố"
  },

  // ── Các bước tình huống khi thị trấn cần ──
  crown: {
    action: "Gửi hàng Hoàng gia yêu cầu bằng nút gửi trên thanh thông báo ở trên cùng.",
    why: "Đáp ứng sẽ được thưởng xu. Bỏ lỡ sẽ bị phạt, và bỏ lỡ ba lần liên tiếp sẽ kết thúc nhiệm kỳ.",
    goal: "đã gửi đủ hàng"
  },
  winter: {
    action: `Xây ${k("granary")} hoặc ${k("smokehouse")} trước khi mùa đông tới.`,
    why: `Mùa đông đánh bắt chậm lại, nhà dân ăn nhiều hơn và ${g("fish")} dễ hỏng trong kho. ${k("granary")} giữ thực phẩm lâu gấp năm lần, còn ${g("smoked")} để được suốt mùa đông.`,
    goal: `có một ${k("granary")} hoặc ${k("smokehouse")}`
  },
  tools: {
    action: `Trong bảng ${tool("town")}, mục hàng hóa và giao thương, đặt mua ${g("tools")}.`,
    why: `Các xưởng tiêu hao ${g("tools")}, và chỉ ${k("smithy")} mới rèn ra chúng — công trình này mở khóa ở mốc 10 thị dân.`,
    goal: `thị trấn đặt mua ${g("tools")}, hoặc có một ${k("smithy")}`
  },
  forester: {
    action: `Xây ${k("forester")} cạnh ${k("lumberjack")}.`,
    why: `${k("lumberjack")} sắp hết cây để đốn, và ${k("forester")} sẽ trồng cây mới bù lại.`,
    goal: `có một ${k("forester")}`
  },
  firewatch: {
    action: `Xây ${k("firewatch")} trên đường giữa khu dân cư.`,
    why: `Nhà gỗ dễ bắt lửa và cháy lan sang hàng xóm. Lính canh giúp giảm nguy cơ cháy, còn lính cứu hỏa sẽ dập lửa. ${map("fire")} cho thấy mức rủi ro.`,
    goal: `có một ${k("firewatch")}`
  },
  builder: {
    action: `Xây ${k("builder")} gần các công trình đã xuống cấp.`,
    why: `Công trình xuống cấp chỉ chạy nửa tốc độ và có thể đổ sập. Thợ xây sẽ tu sửa dọc đường bằng ${g("planks")} và ${g("stone")}. ${map("condition")} hiển thị tình trạng.`,
    goal: `có một ${k("builder")}`
  },
  market: {
    action: `Xây ${k("market")} giữa khu nhà ở xa tòa thị chính nhất.`,
    why: `Một số nhà nằm ngoài tầm người phát hàng của tòa thị chính (chỉ đi 20 ô đường) nên không nhận được thực phẩm. Người của ${k("market")} sẽ mang hàng đi xa hơn.`,
    goal: `có một ${k("market")}`
  },
  markethall: {
    action: `${Tap} vào ${k("market")} (có mũi tên vàng phía trên) và khởi công nâng cấp lên ${k("market", "nhà lồng chợ")} trong bảng thông tin.`,
    why: `Một số nhà vẫn nằm ngoài tầm phát thực phẩm. Người của ${k("market", "nhà lồng chợ")} đi xa hơn và thường xuyên hơn mà không tốn phí bảo trì thêm một ${k("market")} nữa.`,
    goal: `có một ${k("market", "nhà lồng chợ")}`
  },
  street: {
    action: `Nâng độ hấp dẫn con phố này lên 5: thêm ${k("chapel")}, ${k("market")} hoặc công viên gần đó, và đặt xưởng ra xa.`,
    why: `Nhà đã đủ ${g("bread")}, ${g("cloth")} và tín ngưỡng, nhưng thị dân chỉ sống trên con phố đủ đẹp. ${map("appeal")} hiển thị độ hấp dẫn.`,
    goal: "một căn nhà trên phố đẹp đón thị dân"
  },
  carpenter: {
    action: `Xây ${k("carpenter")} để đóng ${g("furniture")} từ ${g("planks")}.`,
    why: `Phú hộ sống trong nhà phố và cần ${g("furniture")}: hai món để nâng cấp, rồi thỉnh thoảng bổ sung qua ${k("market")} để duy trì. Nhà phố đóng thuế cao nhất và chứa đông dân nhất.`,
    goal: `có một ${k("carpenter")}`
  },
  healer: {
    action: `Xây ${k("healer")} trên đường giữa khu dân cư.`,
    why: `Dịch bệnh đang lan rộng và nhà có bệnh chỉ chứa được một nửa dân số. Thầy thuốc của ${k("healer")} sẽ ghé thăm và chữa bệnh. ${map("health")} hiển thị mức rủi ro.`,
    goal: `có một ${k("healer")}`
  },
  watchhouse: {
    action: `Xây ${k("watchhouse")} trên đường giữa khu dân cư.`,
    why: `Phố xấu, nhà thưa người và tín nhiệm thấp sẽ sinh ra trộm cắp. Tuần đinh sẽ đi tuần giữ trật tự. ${map("order")} hiển thị mức rủi ro.`,
    goal: `có một ${k("watchhouse")}`
  },
  trade: {
    action: `Trong bảng ${tool("town")}, mục hàng hóa và giao thương, hãy bán hàng đang tồn kho nhiều hoặc mua thứ đang thiếu.`,
    why: "Thị trấn không tự giao thương cho đến khi bạn thiết lập, và hàng dư thừa là nguồn xu sẵn có.",
    goal: "thị trấn bắt đầu mua hoặc bán hàng"
  },
  taxes: {
    action: `Tăng nhẹ mức thuế trong bảng ${tool("town")}.`,
    why: "Dân đang hài lòng nhưng ngân khố bị hụt, tín nhiệm đủ cao để chịu mức thuế nhỉnh hơn. Vượt 125% sẽ để lại mối bất mãn kéo dài.",
    goal: "thay đổi mức thuế"
  },
  smithy: {
    action: `Xây ${k("mine")} cạnh khối đá sẫm có vân gỉ sắt, rồi xây ${k("smithy")}.`,
    why: `${g("tools", "Dụng cụ")} sắp cạn, mà mọi xưởng đều tiêu hao chúng. ${k("mine")} đào ${g("ore")}, còn ${k("smithy")} rèn thành ${g("tools")}.`,
    goal: `có một ${k("mine")} và một ${k("smithy")}`
  }
} satisfies Record<GuideStepId, Step>

/** Trạng thái chờ sau khi thị trưởng đã thao tác xong phần của mình. */
const waiting = {
  homesNoPlanks: () => `Các căn nhà đang chờ ${g("planks")}, nhưng kho đã hết.`,
  homesRising: () => `Thợ xây đang chuyển ${g("planks")} từ kho đến dựng nhà mới, di dân sẽ dọn vào ngay khi hoàn thành. Dùng ${tool("speed")} để đẩy nhanh thời gian.`,
  siteNoPlanks: () => `Kho đã hết ${g("planks")} nên công trường phải chờ: hãy bán hàng hoặc mua ${g("planks")} trong bảng ${tool("town")}.`,
  siteRising: () => `Công trường đang thi công: phu chuyển ${g("planks")} và ${g("stone")} từ kho tới rồi thợ dựng lên. Dùng ${tool("speed")} để chạy nhanh hơn.`,
  homesLaid: () => "Đã đặt xong mười nền nhà: thợ xây đang dựng lên."
} satisfies Wording<GuideWaiting>

/** Lý do chưa thể xây công trình trong bước hướng dẫn. */
const locked = {
  residents: (l) => `${k(l.kind)} mở khóa ở mốc ${l.needs} cư dân (hiện có ${l.now}): hãy dựng thêm ${tool("homes")} và đảm bảo đủ thực phẩm.`,
  citizens: (l) => `${k(l.kind)} mở khóa ở mốc ${l.needs} thị dân (hiện có ${l.now}).`,
  coins: (l) => `Hãy tích lũy xu: ${k(l.kind)} tốn ${l.cost} xu (hiện có ${l.now}). Nhà dân đóng thuế mỗi phút.`
} satisfies Wording<GuideLocked>

/** Bước kế tiếp sắp xuất hiện khi thị trấn chạm ngưỡng cần thiết. */
const upcoming = {
  lumberjack: (s) => `Tiếp theo: ${k("lumberjack")} và ${k("sawmill")}, khi ${g("planks")} giảm xuống dưới ${s.below} (hiện có ${s.now}).`,
  sawmill: (s) => `Tiếp theo: ${k("sawmill")}, khi ${g("planks")} giảm xuống dưới ${s.below} (hiện có ${s.now}).`,
  quarry: (s) => `Tiếp theo: ${k("quarry")}, khi ${g("stone")} giảm xuống dưới ${s.below} (hiện có ${s.now}).`
} satisfies Wording<GuideSoon>

export const guide = { chapters, steps, waiting, locked, upcoming }
