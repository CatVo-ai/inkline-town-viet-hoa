/**
 * Tên gọi tiếng Việt cho toàn bộ công trình (kèm các cấp nâng cấp), hàng hóa,
 * tầng lớp cư dân, cấp bậc thị trấn, vùng đất, mùa đông, công viên và tên phố.
 */
import type { GoodId, GroundId, KindId, LandId, Need, PropId, SizeId, Tier, WinterId } from "../../game/content/index.ts"
import type { Place } from "../../game/said.ts"
import { capital, noun, type Noun } from "./grammar.ts"

/** Một công trình hoặc hạng mục: tên gọi và mô tả ngắn một dòng. */
export interface Thing {
  readonly noun: Noun
  readonly blurb: string
}
const thing = (word: Noun, blurb: string): Thing => ({ noun: word, blurb })

/** Từng công trình ở cấp ban đầu và các cấp nâng cấp (xem `Kind.upgrade`). */
export const kinds = {
  townhall: [
    thing(noun("tòa thị chính"), "trái tim của thị trấn: lưu trữ hàng, thu thuế và có người đi phát nhu yếu phẩm"),
    thing(noun("nhà công hội"), "tòa thị chính có tháp đồng hồ: chứa gấp đôi, cử thêm phu khuân vác, người phát hàng đi xa hơn và giảm 10% phí hành chính"),
    thing(noun("đại sảnh thành phố"), "trụ sở mái vòm của thành phố: chứa nhiều nhất, cử nhiều phu nhất, đi xa nhất và giảm 20% phí hành chính")
  ],
  warehouse: [
    thing(noun("nhà kho"), "lưu trữ hàng hóa gần nơi sản xuất và tiêu thụ"),
    thing(noun("kho vận"), "có bãi bốc dỡ và ròng rọc: chứa hơn gấp đôi và cử thêm hai phu khuân vác")
  ],
  granary: [thing(noun("kho lương"), "chứa thực phẩm, giữ cá và bánh mì tươi lâu gấp năm lần")],
  lumberjack: [thing(noun("trại tiều phu"), "đốn cây trưởng thành xung quanh để lấy gỗ")],
  forester: [thing(noun("trạm trồng rừng"), "trồng cây mới trên đất trống xung quanh")],
  quarry: [
    thing(noun("mỏ đá"), "khai thác đá từ các khối đá gần đó"),
    thing(noun("xưởng thợ đá"), "có cần cẩu và lán thợ: tiếp tục khai thác mỏ đá đã cạn ở tốc độ tối đa thay vì 1/3; bụi hơn với nhà lân cận")
  ],
  mine: [thing(noun("mỏ quặng"), "đào quặng từ mỏ quặng gần đó")],
  fishery: [thing(noun("bến cá"), "đánh bắt cá; đặt trong phạm vi ba ô từ mặt nước hoặc mép biển (biển luôn có cá)")],
  smokehouse: [thing(noun("lò hun khói"), "hun khói cá để bảo quản được suốt mùa đông")],
  sawmill: [thing(noun("xưởng cưa"), "xẻ gỗ thành ván gỗ")],
  smithy: [thing(noun("lò rèn"), "rèn quặng thành dụng cụ")],
  farm: [
    thing(noun("nông trại"), "gieo trồng các cánh đồng xung quanh và thu hoạch lúa mì"),
    thing(noun("điền trang"), "có nhà kho và chuồng bồ câu: thêm nhân công giúp thu hoạch nhanh gấp rưỡi trên cùng diện tích")
  ],
  mill: [thing(noun("cối xay"), "xay lúa mì thành bột mì")],
  bakery: [
    thing(noun("tiệm bánh"), "nướng bột mì thành bánh mì"),
    thing(noun("xưởng nướng bánh"), "có lò thứ hai và thợ thứ ba: ra lò bánh mì mỗi 4 giây thay vì 6 giây")
  ],
  sheep: [thing(noun("trại cừu"), "xén lông cừu để lấy len")],
  weaver: [thing(noun("xưởng dệt"), "dệt len thành vải")],
  carpenter: [thing(noun("xưởng mộc"), "đóng nội thất từ ván gỗ cho các nhà phố của phú hộ")],
  market: [
    thing(noun("khu chợ"), "người bán hàng mang cá, bánh mì, vải và nội thất tới các nhà dọc đường đi qua"),
    thing(noun("nhà lồng chợ"), "chợ có mái che: người bán đi xa hơn, thường xuyên hơn và làm con phố quanh đó đẹp hơn")
  ],
  chapel: [
    thing(noun("nhà nguyện"), "tu sĩ đi tuần mang tín ngưỡng tới các nhà dọc đường đi qua"),
    thing(noun("nhà thờ"), "nhà thờ có tháp chuông: linh mục đi xa hơn, thường xuyên hơn và làm con phố quanh đó đẹp nhất")
  ],
  firewatch: [
    thing(noun("trạm canh lửa"), "lính canh kiểm tra nguy cơ cháy dọc đường; lính cứu hỏa chạy tới dập mọi đám cháy"),
    thing(noun("đội cứu hỏa"), "có tháp chuông và máy bơm: lính canh đi xa hơn, thường xuyên hơn và có bốn lính cứu hỏa thay vì hai")
  ],
  healer: [thing(noun("y xá"), "thầy thuốc ghé thăm các nhà dọc đường và chữa cho người bệnh")],
  hospital: [thing(noun("bệnh viện"), "thầy thuốc đi thăm thường xuyên hơn và xa hơn")],
  watchhouse: [thing(noun("đồn tuần tra"), "tuần đinh đi tuần dọc phố, giữ gìn trật tự cho các nhà đi qua")],
  builder: [thing(noun("xưởng thợ xây"), "thợ xây đi sửa chữa nhà cửa và công trình dọc đường bằng ván gỗ và đá")]
} satisfies Record<KindId, readonly [Thing, ...ReadonlyArray<Thing>]>

/** Công trình tại cấp nâng cấp tương ứng (0: nguyên bản). */
export const built = (id: KindId, level = 0): Thing => {
  const levels: readonly [Thing, ...ReadonlyArray<Thing>] = kinds[id]
  return levels[Math.max(0, Math.min(level, levels.length - 1))] ?? levels[0]
}

/** Hàng hóa và tài nguyên. */
export const goods = {
  wood: noun("gỗ"),
  planks: noun("ván gỗ"),
  stone: noun("đá"),
  ore: noun("quặng"),
  tools: noun("dụng cụ"),
  fish: noun("cá"),
  smoked: noun("cá hun khói"),
  wheat: noun("lúa mì"),
  flour: noun("bột mì"),
  bread: noun("bánh mì"),
  wool: noun("len"),
  cloth: noun("vải"),
  furniture: noun("nội thất")
} satisfies Record<GoodId, Noun>

/** Tầng lớp cư dân và kiểu nhà tương ứng. */
export const tiers = {
  1: { people: "di dân", home: noun("nhà di dân") },
  2: { people: "thị dân", home: noun("nhà thị dân") },
  3: { people: "phú hộ", home: noun("nhà phố") }
} satisfies Record<Tier, { readonly people: string; readonly home: Noun }>

/** Cấp bậc thị trấn, từ thấp đến cao. */
export const ranks = [noun("ấp"), noun("làng"), noun("thị trấn"), noun("thành phố")] as const

export const sizes = { small: "nhỏ", medium: "vừa", large: "lớn" } satisfies Record<SizeId, string>
export const lands = {
  rich: { name: "trù phú", blurb: "rừng rậm, dồi dào đá và quặng, hai hồ nước, ngân khố đầy đủ" },
  fair: { name: "trung bình", blurb: "đủ mọi thứ nếu biết dùng tiết kiệm" },
  harsh: { name: "khắc nghiệt", blurb: "rừng thưa, ít đá, một mỏ quặng, một hồ nước" }
} satisfies Record<LandId, { readonly name: string; readonly blurb: string }>
export const winters = { mild: "nhẹ", normal: "thường", hard: "khắc nghiệt" } satisfies Record<WinterId, string>

export const grounds = {
  lawn: thing(noun("thảm cỏ"), "cỏ xanh để mở nền công viên"),
  flowers: thing(noun("bồn hoa"), "luống hoa trồng dọc lối: đẹp hơn thảm cỏ"),
  path: thing(noun("lối sỏi"), "đường dạo bộ xuyên công viên"),
  square: thing(noun("sân lát đá"), "đá lát vuông vắn để đặt tượng đài hoặc đài phun nước")
} satisfies Record<GroundId, Thing>
export const props = {
  lamp: thing(noun("đèn đường"), "cột đèn sắt dọc lối đi"),
  fountain: thing(noun("đài phun nước"), "bể đá phun nước mát lành"),
  statue: thing(noun("tượng đài"), "tượng đá người lập ấp, niềm tự hào của công viên")
} satisfies Record<PropId, Thing>

export const needs = { food: "thực phẩm", bread: "bánh mì", cloth: "vải", faith: "tín ngưỡng", furniture: "nội thất" } satisfies Record<Need, string>

/** Tên địa danh dùng để đặt tên phố gần công trình đó. */
const streets = {
  townhall: "Thị Chính", warehouse: "Nhà Kho", granary: "Kho Lương", lumberjack: "Tiều Phu", forester: "Trồng Rừng", quarry: "Mỏ Đá",
  mine: "Mỏ Quặng", fishery: "Bến Cá", smokehouse: "Hun Khói", sawmill: "Xưởng Cưa", smithy: "Lò Rèn", farm: "Nông Trại", mill: "Cối Xay",
  bakery: "Tiệm Bánh", sheep: "Trại Cừu", weaver: "Xưởng Dệt", market: "Chợ", chapel: "Nhà Nguyện", firewatch: "Canh Lửa", healer: "Y Xá",
  hospital: "Bệnh Viện", watchhouse: "Tuần Tra", builder: "Thợ Xây", carpenter: "Xưởng Mộc"
} satisfies Record<KindId, string>
/** Các kiểu tên đường: khớp đúng số lượng `STREET_WAYS`. */
const ways = ["Ngõ", "Phố", "Dãy", "Đường", "Hẻm", "Lối"] as const

/** Nơi xảy ra sự kiện: "Ngõ Cối Xay", "Quảng trường Thị Chính" hoặc "vùng ven thị trấn". */
export const place = (where: Place): string =>
  where === null ? "vùng ven thị trấn" : `${where.kind === "townhall" ? "Quảng trường" : ways[where.way % ways.length]} ${streets[where.kind]}`

/** Tên gọi hoàn chỉnh dùng cho giao diện. */
export const names = {
  kind: {
    title: (id: KindId, level = 0): string => capital(built(id, level).noun.word),
    name: (id: KindId, level = 0): string => built(id, level).noun.word,
    blurb: (id: KindId, level = 0): string => built(id, level).blurb
  },
  good: {
    name: (id: GoodId): string => goods[id].word
  },
  tier: {
    people: (tier: Tier): string => tiers[tier].people,
    home: (tier: Tier): string => tiers[tier].home.word
  },
  rank: (rank: number): string => (ranks[Math.max(0, Math.min(rank, ranks.length - 1))] ?? ranks[0]).word,
  size: (id: SizeId): string => sizes[id],
  land: { name: (id: LandId): string => lands[id].name, blurb: (id: LandId): string => lands[id].blurb },
  winter: (id: WinterId): string => winters[id],
  ground: { title: (id: GroundId): string => capital(grounds[id].noun.word), name: (id: GroundId): string => grounds[id].noun.word, blurb: (id: GroundId): string => grounds[id].blurb },
  prop: { title: (id: PropId): string => capital(props[id].noun.word), name: (id: PropId): string => props[id].noun.word, blurb: (id: PropId): string => props[id].blurb },
  need: (need: Need): string => needs[need],
  place
}
