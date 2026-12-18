/**
 * Tiếng Việt cho các sự kiện và phản hồi từ mô phỏng (`game/said.ts`):
 * biên niên sử, thông báo khi thao tác, lý do kết thúc nhiệm kỳ và chi phí/thu hồi.
 */
import type { GoodId, Kind, KindId } from "../../game/content/index.ts"
import type { Salvage } from "../../game/rules/salvage.ts"
import type { Event, Lock, Notice, Reason } from "../../game/said.ts"
import * as token from "../token.ts"
import { say, type Wording } from "../wording.ts"
import { and, capital, count, noun, signed } from "./grammar.ts"
import { built, goods, lands, names, place, props, sizes, winters } from "./nouns.ts"

const rank = (n: number) => names.rank(n)
/** Một công trình trong biên niên sử dạng chip theo tên ở cấp hiện tại. */
const building = (id: KindId, level = 0, cap = false) => token.kind(id, cap ? capital(built(id, level).noun.word) : built(id, level).noun.word)
const ware = (id: GoodId) => token.good(id)

// ── Chi phí ───────────────────────────────────────────────────────────────

const entries = (materials: Partial<Record<GoodId, number>>) =>
  (Object.entries(materials) as Array<[GoodId, number]>).filter(([, n]) => n > 0)

/** Chi phí hiển thị ngang: số xu (nếu có), sau đó đến từng vật liệu. */
export const cost = (c: Kind["cost"]): string =>
  [...(c.coins > 0 ? [token.coins(c.coins)] : []), ...entries(c.materials).map(([g, n]) => token.amount(g, n))].join(" · ")

/** Chi phí và vật liệu thu hồi khi phá dỡ: "−25 xu · thu lại 2 ván gỗ, 3 đá". */
export const salvage = (s: Salvage): string => {
  const back = entries(s.back).map(([g, n]) => token.amount(g, n)).join(", ")
  return [...(s.fee !== 0 ? [token.coins(-s.fee, true)] : []), ...(back ? [`thu lại ${back}`] : [])].join(" · ")
}

const figure = (n: number, marked: boolean) => (marked ? signed(n) : `${n}`)

/** Số lượng dạng chữ khi không dùng biểu tượng: "25 xu", "+3 xu/phút", "2 ván gỗ". */
export const amount = {
  coins: (n: number, marked = false): string => `${figure(n, marked)} xu`,
  rate: (n: number, marked = false): string => `${figure(n, marked)} xu/phút`,
  good: (id: GoodId, n: number): string => `${n} ${goods[id].word}`,
  perMinute: "/phút"
}

// ── Biên niên sử ──────────────────────────────────────────────────────────

export const chronicle = {
  founded: (e) => `Lập ấp trên vùng đất ${sizes[e.size]}, ${lands[e.land].name}, nhiệm kỳ ${e.term} phút.`,
  nextTerm: (e) => `Nhiệm kỳ ${e.term}: thị trưởng tiếp tục tại vị thêm ${e.minutes} phút.`,
  residents: (e) => `Đạt ${e.mark} cư dân.`,
  treasuryEmpty: () => "Ngân khố cạn sạch: không đủ tiền trả lương.",
  uproar: () => "Thị trấn đang dậy sóng bất bình.",
  bankrupt: () => "Phá sản: Hoàng gia đã thu hồi ngân khố khỏi tay thị trưởng.",
  revolt: () => "Bạo loạn: dân chúng đã phế truất thị trưởng.",
  abandoned: () => "Bỏ hoang: toàn bộ cư dân đã rời bỏ thị trấn.",
  dismissed: (e) => `Bị bãi nhiệm: Hoàng gia thay thế thị trưởng sau ${e.patience} lần liên tiếp không đáp ứng yêu cầu.`,
  termOver: (e) => `Nhiệm kỳ ${e.term} kết thúc; ${rank(e.rank)} vẫn đứng vững.`,
  goalsMet: (e) => `Mọi mục tiêu của ${rank(e.rank)} đã đạt: thị trấn chỉ cần giữ vững.`,
  rankReached: (e) => `Thị trấn nay trở thành ${rank(e.rank)}: Hoàng gia ban thưởng ${e.reward} xu.`,
  crownAsks: (e) => `Hoàng gia yêu cầu ${e.amount} ${ware(e.good)} trong ${e.minutes} phút, thưởng ${e.reward} xu.`,
  crownUnanswered: (e) => `Không đáp ứng yêu cầu ${e.amount} ${ware(e.good)} của Hoàng gia: bị phạt ${e.fine} xu.`,
  crownSent: (e) => `Đã giao Hoàng gia ${e.amount} ${ware(e.good)}, nhận thưởng ${e.reward} xu.`,
  winter: (e) => `Mùa đông ${winters[e.severity]}, năm ${e.year}: đồng ruộng ngừng canh tác và bến cá chỉ đạt ${e.fishing}% sản lượng${e.heating ? "; nhà dân đốt lửa sưởi ấm" : ""}.`,
  spring: (e) => `Mùa xuân năm ${e.year}.`,
  winterComing: (e) => `Một phút nữa vào đông, lịch báo năm nay mùa đông ${winters[e.severity]}: kho còn ${e.larder} thực phẩm; thị trấn tiêu thụ ${e.eats} mỗi phút.`,
  fire: (e) => `Hỏa hoạn tại ${place(e.place)}!`,
  fireOver: (e) => {
    const took = [...(e.homes > 0 ? [count(e.homes, noun("nhà", "căn"))] : []), ...(e.buildings > 0 ? [count(e.buildings, noun("công trình"))] : [])]
    return `Hỏa hoạn tại ${place(e.place)}: ${took.length > 0 ? `thiêu rụi ${and(took)}` : "đã được dập tắt"}.`
  },
  sickness: (e) => `Dịch bệnh tại ${place(e.place)}: thầy thuốc có thể chữa trị.`,
  theftCoins: (e) => `Kẻ trộm tại ${place(e.place)} đã cuỗm mất ${e.coins} xu.`,
  theftGoods: (e) => `Kẻ trộm tại ${place(e.place)} đã cuỗm mất ${ware(e.good)}.`,
  derelict: (e) => `Một căn nhà tại ${place(e.place)} bỏ trống sau các vụ trộm và trở nên hoang phế.`,
  collapsed: (e) => `${e.kind === null ? "Một căn nhà" : building(e.kind, 0, true)} tại ${place(e.place)} đã đổ sập vì không ai tu sửa.`,
  rotted: (e) =>
    `${e.rotted} phần cá hoặc bánh mì bị hỏng trong kho phút vừa qua: ${
      e.made === null
        ? `${building("granary")} giữ ${ware("fish")} và ${ware("bread")} lâu gấp năm lần, còn ${ware("smoked")} để được quanh mùa`
        : `thị trấn làm khoảng ${e.made} thực phẩm/phút và ăn ${e.eaten}: giảm bớt ${building("fishery")}, xây ${building("smokehouse")} hoặc bán ${ware("fish")} sẽ tránh lãng phí`
    }.`,
  lastRock: (e) =>
    e.ore
      ? `Phần ${ware("ore")} lộ thiên cuối cùng đã khai thác hết: vỉa đá cũ vẫn cho ra một ít nhưng rất chậm. Thương nhân có bán ${ware("ore")} và ${ware("tools")}.`
      : `Phần ${ware("stone")} lộ thiên cuối cùng đã khai thác hết: vỉa đá cũ vẫn cho ra một ít nhưng rất chậm. Thương nhân có bán ${ware("stone")}.`,
  worksBegin: (e) => `Khởi công nâng cấp ${building(e.kind, e.level - 1)} thành ${built(e.kind, e.level).noun.word}.`,
  upgraded: (e) => `${building(e.kind, e.level - 1, true)} nay đã trở thành ${built(e.kind, e.level).noun.word}.`,
  legacy: (e) => e.text
} satisfies Wording<Event>

// ── Lý do kết thúc nhiệm kỳ ───────────────────────────────────────────────

/** Lý do kết thúc nhiệm kỳ trên tiêu đề bảng tổng kết. */
export const ended = {
  bankrupt: "phá sản",
  revolt: "bạo loạn",
  abandoned: "bỏ hoang",
  dismissed: "bị bãi nhiệm",
  over: "hết nhiệm kỳ"
} satisfies Record<Exclude<Reason, "none">, string>

// ── Phản hồi thao tác ─────────────────────────────────────────────────────

/** Điều kiện dân số còn thiếu để mở khóa công trình. */
export const lock = {
  residents: (l) => `cần ${l.needs} cư dân (hiện có ${l.has})`,
  citizens: (l) => `cần ${l.needs} thị dân (hiện có ${l.has})`
} satisfies Wording<Lock>

/** Điều kiện cấp bậc thị trấn để nâng cấp. */
export const needsRank = (n: number): string => `cần thị trấn đạt cấp ${rank(n)}`

export const notice = {
  locked: (n) => `${names.kind.title(n.kind)} ${say(lock, n.lock)}`,
  pieceLocked: (n) => `${capital(props[n.prop].noun.word)} cần thị trấn lớn hơn`,
  noRoom: () => "Không đủ chỗ ở đây",
  short: (n) => `Không đủ ${n.of === "coins" ? "xu" : goods[n.of].word}`,
  parkFirst: () => "Hãy đặt nền công viên trước",
  rockUnworked: () => "Phải khai thác hết trước: chỉ dọn được mỏ đã cạn",
  hallStays: () => "Không thể phá bỏ tòa thị chính",
  salvageFee: (n) => `Phí phá dỡ là ${token.coins(n.fee)}`,
  pulledDown: (n) => `${n.cancelled ? "Đã hủy" : "Đã phá dỡ"} · ${salvage(n.salvage)}${n.lost > 0 ? ` (${n.lost} bị mất vì kho đầy)` : ""}`,
  crownSent: (n) => `Đã gửi · ${token.coins(n.reward, true)}`,
  upgradeBlocked: (n) => `${names.kind.title(n.kind, n.level)} ${needsRank(n.rank)}`,
  worksBegun: (n) => `${names.kind.title(n.kind, n.level)} · ${token.coins(-n.coins, true)} · phu sẽ chuyển ${cost({ coins: 0, materials: n.materials })}`
} satisfies Wording<Notice>
