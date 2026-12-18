/**
 * Tiếng Việt cho thanh công cụ, lệnh điều khiển và các lớp bản đồ (`view/tools.ts`).
 */
import { home, PAVE_COST, PAVED_PACE, ROAD_COST } from "../../game/content/index.ts"
import type { CommandId, MapViewId, ToolbarId } from "../../view/tools.ts"
import * as token from "../token.ts"
import { cost } from "./said.ts"

/** Lệnh điều khiển: nhãn trên nút/chip và mô tả ngắn khi di chuột. */
export const commands = {
  select: { label: "chọn", title: "Chọn: bấm vào công trình hoặc nhà để xem thông tin" },
  road: { label: "đường", title: "Đường: kéo để mở một tuyến đường" },
  pave: { label: "lát đá", title: "Lát đá: kéo dọc theo đường để lát đá" },
  homes: { label: "nhà ở", title: "Nhà ở: kéo dọc theo đường để dựng một dãy nhà" },
  build: { label: "xây", title: "Mở danh sách công trình" },
  bulldoze: { label: "phá dỡ", title: "Phá dỡ: dọn bỏ những gì đang nằm trên ô đất" },
  town: { label: "thị trấn", title: "Mở bảng thị trấn: mục tiêu, thuế và giao thương" },
  speed: { label: "tốc độ", title: "Chạy thời gian nhanh hơn: 1×, 2×, 4×" },
  pause: { label: "tạm dừng", title: "Tạm dừng hoặc tiếp tục chạy thị trấn" }
} satisfies Record<CommandId, { readonly label: string; readonly title: string }>

/** Gợi ý của từng công cụ trên thanh công cụ khi di chuột. */
export const toolbar = {
  select: "Bấm vào công trình hoặc nhà để xem hoạt động · kéo để lia bản đồ · cuộn để phóng to/thu nhỏ",
  road: `Kéo để mở đường · ${token.coins(ROAD_COST)} mỗi ô`,
  pave: `Kéo dọc theo đường để lát đá: phu và người đi tuần di chuyển nhanh gấp ${PAVED_PACE}×, nhà ven đường cũng thích · ${token.coins(PAVE_COST.coins)} và ${token.amount("stone", PAVE_COST.stone)} mỗi ô`,
  homes: `Kéo dọc theo đường để dựng dãy nhà · ${cost(home.cost)} mỗi căn`,
  build: "Chọn công trình rồi bấm lên bản đồ để đặt · Esc để hủy",
  bulldoze: "Bấm vào công trình, nhà, đường, cây hoặc ruộng để dọn bỏ"
} satisfies Record<ToolbarId, string>

/** Các lớp bản đồ: nhãn trong danh sách, nhãn chip và chú thích. */
export const mapViews = {
  appeal: { label: "độ hấp dẫn", chip: "bản đồ hấp dẫn", title: "Tô màu bản đồ theo độ hấp dẫn" },
  workers: { label: "nhân công", chip: "bản đồ nhân công", title: "Tô màu bản đồ theo nhân công" },
  fire: { label: "hỏa hoạn", chip: "bản đồ hỏa hoạn", title: "Tô màu bản đồ theo nguy cơ cháy" },
  health: { label: "sức khỏe", chip: "bản đồ sức khỏe", title: "Tô màu bản đồ theo nguy cơ dịch bệnh" },
  order: { label: "trật tự", chip: "bản đồ trật tự", title: "Tô màu bản đồ theo nguy cơ trộm cắp" },
  condition: { label: "tình trạng", chip: "bản đồ tình trạng", title: "Tô màu bản đồ theo tình trạng công trình" }
} satisfies Record<MapViewId, { readonly label: string; readonly chip: string; readonly title: string }>
