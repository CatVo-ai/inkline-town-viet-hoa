/**
 * Tiếng Việt cho các bảng chi tiết và thông tin hiển thị từ mô phỏng (`src/view`):
 * bảng công trình, nhà dân, công viên, phế tích, cảnh báo, chú thích bản đồ và nâng cấp.
 */
import { COMMUTE, home, type Crew, type GoodId, type GroundId, type Kind, type KindId, type Need, type PropId, type Tier } from "../../game/content/index.ts"
import type { Cause, RiskId, Street } from "../../game/rules/explain.ts"
import type { GoalId } from "../../game/rules/goals.ts"
import type { Salvage } from "../../game/rules/salvage.ts"
import type { Change } from "../../game/rules/upgrades.ts"
import type { Lock } from "../../game/said.ts"
import type { Status } from "../../game/schema.ts"
import type { AppealLabel, AppealPart, ParkLabel } from "../../game/world/appeal.ts"
import type { Problem } from "../../view/facts.ts"
import type { PlaceProblem } from "../../view/interaction/placing.ts"
import type { LegendKeys } from "../../view/overlay.ts"
import type { WantedReason } from "../../view/upgrades.ts"
import * as token from "../token.ts"
import { say, type Wording } from "../wording.ts"
import { capital, count, noun, signed } from "./grammar.ts"
import { built, goods, grounds, needs, props, tiers } from "./nouns.ts"
import { cost, lock, salvage } from "./said.ts"

const homes = noun("nhà", "căn"), cells = noun("ô"), roadCells = noun("ô đường"), residents = noun("cư dân")
const kindName = (id: KindId, level = 0) => built(id, level).noun.word
const chip = (id: KindId, shown?: string) => token.kind(id, shown)
const town = token.command("town")
const crewPeople = (crew: Crew) => tiers[crew === "citizens" ? 2 : 1].people
const seconds = (s: number) => `${Math.round(s * 10) / 10} giây`

interface Told {
  readonly why: string
  readonly fix?: string
}
interface ToldProblem extends Told {
  readonly label: string
}
interface Gain {
  readonly label: string
  readonly value?: string
  readonly note?: string
}

// ── Con phố và độ hấp dẫn ─────────────────────────────────────────────────

const source = {
  kind: (l) => kindName(l.kind, l.level),
  homes: () => "nhà đẹp bên cạnh",
  water: () => "mặt nước",
  woods: () => "rừng cây",
  paved: () => "đường lát đá",
  ruin: () => "phế tích",
  worn: () => "nhà xuống cấp",
  park: () => "công viên"
} satisfies Wording<AppealLabel>

const against = (parts: ReadonlyArray<AppealPart>, most = 2): string =>
  parts.filter((p) => p.value < 0).slice(0, most).map((p) => `${say(source, p.label)} ${signed(p.value)}`).join(", ")

const street = {
  source,
  against,
  short: (s: Street, needed: number): string => {
    const why = against(s.parts)
    return `${signed(s.desirability)} tại đây, cần ${needed}${why ? `: ${why}` : ""}`
  },
  advice: (dragged: boolean): string =>
    dragged ? `dời xưởng ra xa, hoặc thêm công viên, ${chip("chapel")} hay lát đá đường` : `thêm công viên, ${chip("chapel")} hoặc lát đá con phố bên cạnh`
}

// ── Lý do nhà thiếu nhu cầu ───────────────────────────────────────────────

const notLately = {
  food: "người bán chợ gần đây chưa đi qua",
  bread: "người bán chợ gần đây chưa mang bánh mì đi qua",
  cloth: "người bán chợ gần đây chưa mang vải đi qua",
  faith: "tu sĩ nhà nguyện gần đây chưa đi qua",
  furniture: "người bán chợ gần đây chưa mang nội thất đi qua"
} satisfies Record<Need, string>

const noneInTown = {
  food: { why: "kho thị trấn không còn thực phẩm", fix: `xây ${chip("fishery")} bên bờ nước: đây là cách nhanh nhất` },
  bread: { why: "thị trấn không có bánh mì", fix: `xây ${chip("bakery")}: ${token.good("wheat")} từ ${chip("farm")} sang ${chip("mill")}, rồi ${token.good("flour")} sang ${chip("bakery")}` },
  cloth: { why: "thị trấn không có vải", fix: `xây ${chip("weaver")} để dệt ${token.good("wool")} từ ${chip("sheep")}` },
  furniture: { why: "thị trấn không có nội thất", fix: `xây ${chip("carpenter")} để đóng ${token.good("furniture")} từ ${token.good("planks")}` }
} satisfies Record<Exclude<Need, "faith">, Told>

const risks = { fire: "hỏa hoạn", health: "dịch bệnh", order: "trộm cắp" } satisfies Record<RiskId, string>

const cause: Wording<Cause, Told> = {
  noWalker: (c) =>
    c.service === "market"
      ? { why: "không có người bán chợ nào đi tới phố này", fix: `xây ${chip("market")}: người của chợ đi ${c.range} ô đường, của ${chip("townhall")} đi ${c.hallRange} ô` }
      : { why: "không có tu sĩ nào đi tới phố này", fix: `xây ${chip("chapel")}: tu sĩ đi tuần ${c.range} ô đường` },
  tooPoor: (c) => ({
    why: `không giao ${needs[c.need]} tới đây: chỉ giao cho phố có độ hấp dẫn từ ${c.needed} trở lên, nơi này đang là ${signed(c.desirability)}`,
    fix: "nâng độ hấp dẫn con phố (xem mục con phố)"
  }),
  noneInTown: (c) => noneInTown[c.need],
  notLately: (c) => ({ why: notLately[c.need] }),
  unkept: (c) => ({
    why: `chưa kiểm soát được nguy cơ ${c.high.map((r) => risks[r]).join(", ")}`,
    fix: `cần có cả ${chip("firewatch")}, ${chip("healer")} và ${chip("watchhouse")} đi qua đây`
  })
}

// ── Lý do công trình ngừng hoạt động ──────────────────────────────────────

const sources = { stone: "đá", ore: "quặng", field: "ruộng chín" } as const

const problem: Wording<Problem, ToldProblem> = {
  unconnected: () => ({ label: "chưa nối đường", why: "cần đường chạm vào chính giữa một cạnh", fix: "mở đường dọc theo một cạnh công trình" }),
  noWorkersNear: (p) => ({
    label: "thiếu nhân công",
    why: `không có ${p.crew === "citizens" ? "nhà thị dân (hoặc nhà di dân)" : "nhà di dân"} trong phạm vi ${COMMUTE} ô đường`,
    fix: "dựng thêm nhà gần hơn hoặc nối đường tới khu dân cư gần đó"
  }),
  workersTaken: () => ({ label: "thiếu nhân công", why: "mọi người xung quanh đều đã có việc", fix: `dựng thêm nhà trong phạm vi ${COMMUTE} ô đường` }),
  full: () => ({ label: "đầy kho", why: "không còn chỗ chuyển hàng làm ra", fix: `xây ${chip("warehouse")} gần đó hoặc bán hàng dư trong bảng ${town}` }),
  paused: () => ({ label: "tạm dừng", why: "không dùng nhân công, tốn 1/4 phí bảo trì", fix: "tiếp tục hoạt động ở nút bên dưới" }),
  fishedOut: (p) => ({
    label: "hết cá",
    why: `vùng nước trong tầm đang cạn cá: mỗi đoạn nghỉ ${p.seconds} giây sau mỗi mẻ`,
    fix: `chọn bờ nước rộng hơn hoặc giảm bớt ${chip("fishery")} trên cùng mặt nước`
  }),
  noWater: (p) => ({ label: "không có nước", why: `không có mặt nước trong phạm vi ${p.radius} ô`, fix: "xây lại sát bờ nước" }),
  workedOut: (p) => ({
    label: "đã cạn vỉa",
    why: `vỉa đá đã khai thác chỉ còn cho ra ít ${goods[p.source].word} rất chậm`,
    fix: `xây cạnh vỉa mới hoặc mua ${token.good(p.source)} trong bảng ${town}`
  }),
  growing: (p) => ({ label: "đang chờ", why: `${p.source === "tree" ? "cây cối" : "ruộng lúa"} trong tầm vẫn đang lớn` }),
  noTrees: (p) => ({ label: "hết cây", why: `không có cây trưởng thành trong phạm vi ${p.radius} ô`, fix: `xây ${chip("forester")} gần đó để trồng lại` }),
  noSource: (p) => ({ label: `không có ${sources[p.source]}`, why: `không có ${sources[p.source]} trong phạm vi ${p.radius} ô`, fix: "xây lại gần nguồn hơn" }),
  noInput: (p) => ({
    label: `thiếu ${goods[p.good].word}`,
    why: `đang chờ ${goods[p.good].word}`,
    fix: p.maker ? `xây ${chip(p.maker)} hoặc mua ${token.good(p.good)} trong bảng ${town}` : `mua ${token.good(p.good)} trong bảng ${town}`
  }),
  nothingToHandOut: () => ({ label: "không có hàng phát", why: "không có cá, bánh mì hay vải tại đây", fix: "bổ sung kho hàng: chợ lấy hàng từ kho" }),
  noPlanks: () => ({ label: "thiếu ván gỗ", why: "không có vật liệu để tu sửa", fix: `xây ${chip("sawmill")}` }),
  waiting: () => ({ label: "đang chờ", why: "đang chờ" }),
  onFire: () => ({ label: "đang cháy!", why: "nhân công đã sơ tán", fix: `lính của ${chip("firewatch")} sẽ dập tắt đám cháy` })
}

// ── Nâng cấp ──────────────────────────────────────────────────────────────

const change: Wording<Change, Gain> = {
  output: (c) => ({ label: goods[c.good].word, value: `${c.from} → ${c.to}/phút (mỗi mẻ ${seconds(c.secondsFrom)} → ${seconds(c.secondsTo)})` }),
  workers: (c) => ({ label: "nhân công", value: `${c.from} → ${c.to}` }),
  holds: (c) => ({ label: "sức chứa", value: `${c.from} → ${c.to} mỗi loại hàng` }),
  carriers: (c) => ({ label: "phu khuân vác", value: `${c.from} → ${c.to}` }),
  firefighters: (c) => ({ label: "lính cứu hỏa", value: `${c.from} → ${c.to}` }),
  reach: (c) => ({ label: "tầm đi tuần", value: `${c.from} → ${c.to} ô đường` }),
  calls: (c) => ({ label: "xuất phát mỗi", value: `${seconds(c.from)} → ${seconds(c.to)}` }),
  deep: () => ({ label: "khai thác mỏ đã cạn ở tốc độ tối đa thay vì 1/3" }),
  admin: (c) => ({ label: "phí hành chính", value: `giảm ${c.from}% → ${c.to}%` }),
  appeal: (c) => ({
    label: "độ hấp dẫn quanh đó",
    value: `${c.from === null ? "0" : signed(c.from)} → ${signed(c.to)}`,
    ...(c.reach === null ? {} : { note: `lan tới ${c.reach} ô` })
  }),
  upkeep: (c) => ({ label: "bảo trì", value: `${c.from} → ${token.rate(c.to)}` })
}

const wanted = {
  nextRank: "cấp bậc tiếp theo yêu cầu nâng cấp này",
  shelvesFull: "kệ hàng đã đầy",
  rockWorked: "mỏ đá trong tầm đã khai thác cạn",
  millsWait: `${chip("mill")} đang phải chờ ${token.good("wheat")}`,
  breadShort: `nhà dân thiếu ${token.good("bread")} dù tiệm chạy hết công suất`,
  unreached: "có nhà nằm ngoài tầm mọi người phát thực phẩm",
  beyondPriest: "có nhà nằm ngoài tầm đi tuần của tu sĩ",
  fireRisk: "nhà dân trên phố này có nguy cơ cháy cao"
} satisfies Record<WantedReason, string>

const upgrade = {
  change,
  line: (g: Gain): string => `${[g.label, ...(g.value === undefined ? [] : [g.value])].join(" ")}${g.note === undefined ? "" : `, ${g.note}`}`,
  price: (c: Kind["cost"]): string => {
    const carried = cost({ coins: 0, materials: c.materials })
    return `trả ngay ${token.coins(c.coins)}${carried ? ` · phu chuyển ${carried}` : ""}`
  },
  short: (n: number): string => `thiếu ${token.coins(n)}`,
  wanted,
  hint: (h: { readonly reason: WantedReason; readonly kind: KindId; readonly level: number }): string =>
    `${wanted[h.reason]}: ${chip(h.kind, kindName(h.kind, h.level))} có thể nâng cấp thành ${kindName(h.kind, h.level + 1)}. ${token.device("Chạm", "Bấm")} vào công trình dưới mũi tên vàng để khởi công`,
  path: (kind: KindId, level: number): string => `${kindName(kind, level)} → ${kindName(kind, level + 1)}`,
  underWay: "đang thi công: phu đang chuyển vật liệu tới",
  begin: "bấm để khởi công: công trình vẫn hoạt động trong lúc nâng cấp",
  pick: (kind: KindId): string => `nâng cấp: chọn một ${kindName(kind)} · Esc để hủy`,
  pickOne: "Chọn một công trình để nâng cấp",
  already: (kind: KindId): string => `${capital(kindName(kind))} này đang được nâng cấp rồi`,
  becoming: (kind: KindId, level: number): string => `đang nâng lên ${kindName(kind, level)}`,
  built: "hoàn thành",
  stillBring: (left: string): string => `phu vẫn đang chuyển ${left}; công trình vẫn hoạt động bình thường`,
  allIn: "đã đủ vật liệu; thợ xây đang hoàn thiện, công trình vẫn hoạt động bình thường"
}

// ── Đặt công trình ────────────────────────────────────────────────────────

const gathered = { tree: "cây cối", stone: "đá sáng màu", ore: "quặng sẫm màu", water: "mặt nước" } as const

const place = {
  problem: {
    noRoad: () => "cần đường chạm vào chính giữa một cạnh",
    nothingNear: (p) => `không có ${gathered[p.source]} trong phạm vi ${p.radius} ô`
  } satisfies Wording<PlaceProblem>,
  refused: (kind: KindId, why: string): string => `${capital(kindName(kind))} ${why}`
}

// ── Chú giải lớp bản đồ ───────────────────────────────────────────────────

const legend = {
  appeal: {
    title: "độ hấp dẫn",
    keys: {
      townhouses: `${home.tiers[3].appeal}+: nhà phố`,
      citizens: `${home.tiers[2].appeal}+: thị dân`,
      settlers: "0 đến 4: chỉ di dân",
      fewer: "dưới 0: ít dân hơn, thuế thấp hơn",
      squalid: `${home.squalid} trở xuống: tồi tàn`
    },
    note: "Mỗi điểm đều quan trọng: dưới 0 khiến nhà chứa ít dân và đóng ít thuế hơn, trên 0 giúp thu thuế cao hơn. Xưởng sản xuất làm giảm hấp dẫn; công viên (càng nhiều tiện ích càng lan xa), nhà nguyện, khu chợ và đường lát đá làm tăng hấp dẫn."
  },
  workers: {
    title: "nhân công",
    keys: { staffed: "đủ nhân công", short: "thiếu nhân công", none: "không có nhân công", settlers: "nhà di dân", citizens: "nhà thị dân" },
    note: `Cư dân đi làm xa tối đa ${COMMUTE} ô đường. Chọn một nơi làm việc để xem tầm với và các căn nhà nằm trong phạm vi.`
  },
  fire: {
    title: "hỏa hoạn",
    keys: { good: "được canh phòng", fair: "đang tăng", bad: "nguy cơ cao hoặc đang cháy" },
    note: "Công trình cũng được tô màu. Lính canh của trạm canh lửa sẽ hạ nguy cơ của mọi nhà và xưởng đi qua; màu đỏ son là quá nửa ngưỡng, vẫn còn kịp xử lý. Nhà gỗ, lò nướng, lò rèn và mật độ đông làm tăng nguy cơ."
  },
  health: {
    title: "sức khỏe",
    keys: { good: "được thăm khám", fair: "đang tăng", bad: "nguy cơ cao hoặc đang bệnh" },
    note: "Thầy thuốc của y xá giúp hạ nguy cơ và chữa bệnh. Đói kém, đông đúc, tồi tàn, bụi mỏ đá và nước tù làm tăng nguy cơ dịch bệnh."
  },
  order: {
    title: "trật tự",
    keys: { good: "ổn định", fair: "đang tăng", bad: "có trộm cắp" },
    note: "Tuần đinh của đồn tuần tra giữ gìn trật tự. Tín nhiệm thấp, phố tồi tàn và nhà thưa người làm tăng nguy cơ; trước tiên là bị trộm, sau đó nhà sẽ bỏ hoang."
  },
  condition: {
    title: "tình trạng",
    keys: { good: "còn tốt", fair: "cần tu sửa", bad: "xuống cấp: chạy nửa tốc độ" },
    note: "Xưởng thợ xây dùng ván gỗ và đá để tu sửa công trình dọc đường đi qua. Nếu tụt về không, công trình sẽ đổ sập."
  }
} satisfies { readonly [V in keyof LegendKeys]: { readonly title: string; readonly keys: Readonly<Record<LegendKeys[V], string>>; readonly note: string } }

// ── Công viên và phế tích ─────────────────────────────────────────────────

const parkWorth = (value: number, reach: number): string => `độ hấp dẫn ${signed(value)} lan tới ${reach} ô`
const ruinCause = { burnt: "cháy rụi", collapsed: "đổ sập", derelict: "hoang phế" }

// ── Phần xuất ra của danh mục ─────────────────────────────────────────────

export const view = {
  status: {
    building: "đang xây", idle: "nhàn rỗi", working: "đang chạy", starved: "thiếu nguyên liệu", blocked: "đầy kho", unstaffed: "thiếu nhân công", unconnected: "chưa nối đường", paused: "tạm dừng"
  } satisfies Record<Status, string>,
  street,
  cause,
  causeLine: (told: Told): string => (told.fix === undefined ? told.why : `${told.why}: ${told.fix}`),
  problem,
  problemLine: (told: ToldProblem): string => `${told.label}: ${told.why}`,
  upgrade,
  place,
  legend,
  risk: { ok: "ổn", some: (percent: number): string => `${percent}%`, high: (percent: number): string => `cao, ${percent}%` },
  salvage: (s: { readonly cancelled: boolean; readonly salvage: Salvage }): string => {
    const said = salvage(s.salvage)
    return `${s.cancelled ? "hủy xây" : "phá dỡ"}${said ? `: ${said}` : ""}`
  },

  mood: {
    base: "tâm lý chung của thị trấn",
    needs: "nhu cầu được đáp ứng",
    taxes: "thuế hiện tại",
    grudge: "bất mãn từ thuế trước đây",
    debt: "nợ lương",
    crown: "Hoàng gia không hài lòng",
    winter: "mùa đông đói kém"
  },

  goal: {
    text: {
      residents: (target) => `${target} cư dân`,
      citizens: (target) => `${target}% là thị dân`,
      burghers: (target) => `${target}% là phú hộ`,
      approval: (target) => `tín nhiệm từ ${target} trở lên`,
      income: (target) => `${target} xu/phút, không nợ`,
      hall: (target) => kindName("townhall", target)
    } satisfies Record<GoalId, (target: number) => string>,
    value: {
      residents: (value) => `${value}`,
      citizens: (value) => `${value}%`,
      burghers: (value) => `${value}%`,
      approval: (value) => `${value}`,
      income: (value) => `${value}`,
      hall: (value, target): string => (value >= target ? "đã xây" : "chưa có")
    } satisfies Record<GoalId, (value: number, target: number) => string>
  },

  alerts: {
    fire: (burning: number, watched: boolean): string =>
      `${burning} nơi đang cháy: ${watched ? `lính cứu hỏa của ${chip("firewatch")} đang trên đường tới` : `hãy xây ${chip("firewatch")} gần đó để lính cứu hỏa dập lửa`}`,
    sick: (sick: number, healed: boolean): string =>
      `${count(sick, homes)} bị dịch bệnh, chỉ chứa một nửa dân số: ${healed ? `${chip("healer")} trong tầm đường sẽ chữa trị` : `hãy xây ${chip("healer")} giữa khu dân cư`}`,
    idle: (waiting: ReadonlyArray<{ readonly kind: KindId; readonly good: GoodId; readonly n: number }>): string =>
      `ngừng chạy: ${waiting.map((w) => `${chip(w.kind)} cần ${token.good(w.good)}${w.n > 1 ? ` ×${w.n}` : ""}`).join(", ")}. Hãy xây thêm xưởng sản xuất hoặc mua trong bảng ${town}`,
    remote: (remote: ReadonlyArray<{ readonly kind: KindId; readonly n: number }>): string =>
      `thiếu nhân công tại ${remote.map((w) => `${chip(w.kind)}${w.n > 1 ? ` ×${w.n}` : ""}`).join(", ")}: dựng ${token.command("homes")} trong phạm vi ${COMMUTE} ô đường hoặc nối đường tới khu nhà gần đó`,
    hungry: `kho hết thực phẩm, nhà dân bị đói và không đóng thuế: xây thêm ${chip("fishery")} hoặc mua ${token.good("fish")} trong bảng ${town}`
  },

  building: {
    beingBuilt: "đang xây dựng",
    waitingFor: "đang chờ",
    carriersBring: "phu chuyển vật liệu từ kho: mua phần thiếu trong bảng thị trấn",
    builders: "thợ xây",
    atWork: "đang thi công",
    workers: "nhân công",
    staffed: (assigned: number, needed: number): string => `${assigned}/${needed}`,
    nobodyNear: (crew: Crew): string => `không có ${crewPeople(crew)} nào sống trong phạm vi ${COMMUTE} ô đường: hãy dựng nhà gần hơn`,
    allTaken: `mọi người gần đây đều đã có việc: hãy dựng thêm nhà trong phạm vi ${COMMUTE} ô đường`,
    apprentices: "di dân làm thay thị dân với tốc độ bằng 3/4",
    makes: "sản xuất",
    recipe: (input: GoodId | null, output: GoodId): string => (input ? `${token.good(input)} → ${token.good(output)}` : goods[output].word),
    walkersOut: "người đang đi tuần",
    handedOut: "đã phát trong phút vừa qua",
    handedTo: (n: number): string => `cho ${count(n, homes)} dọc tuyến đi`,
    nothing: "chưa có",
    nobodyNeeded: "không căn nhà nào dọc đường cần hàng đang mang",
    shelf: "đang có trên kệ",
    holds: "đang chứa",
    tools: "dụng cụ",
    none: "không có",
    noTools: "chạy nửa tốc độ cho tới khi có dụng cụ: lò rèn tạo ra hoặc mua trong bảng thị trấn",
    upkeep: "bảo trì",
    upkeepValue: (coins: number): string => token.rate(coins),
    condition: "tình trạng",
    runDown: "chạy nửa tốc độ và có nguy cơ sập: xưởng thợ xây sẽ tu sửa",
    wearing: "xưởng thợ xây sẽ tu sửa khi thợ đi ngang qua",
    fireRisk: "nguy cơ cháy",
    fireCure: "lính canh lửa sẽ hạ nguy cơ khi đi ngang qua",
    appeal: "độ hấp dẫn quanh đó",
    work: "hoạt động",
    running: "vận hành",
    help: {
      upkeep: "Phí bảo trì trả mỗi phút công trình tồn tại, giảm còn 1/4 khi tạm dừng.",
      condition: "Mọi công trình đều hao mòn theo thời gian; xưởng thợ xây sẽ tu sửa.",
      hot: "Có lò nướng hoặc lò rèn: gây nguy cơ cháy cho chính nó và các nhà trong phạm vi 2 ô.",
      appeal: (reach: number, worse: boolean): string =>
        `Ảnh hưởng độ đẹp của các con phố trong phạm vi ${reach} ô${worse ? ": nhà ở sát bên chứa ít dân và đóng ít thuế hơn" : ""}.`
    }
  },

  house: {
    household: "hộ gia đình",
    beingBuilt: "đang xây dựng",
    builders: "thợ xây",
    waitingPlank: "đang chờ ván gỗ",
    closed: "đã đóng cửa",
    empty: "bỏ trống",
    closedNote: "không đóng thuế và không tốn phí hành chính: mở lại để di dân dọn vào",
    fewer: {
      sick: "chỉ chứa một nửa khi đang có bệnh",
      disapproval: "ít dân hơn khi thị trấn bất mãn với thị trưởng",
      street: (advice: string): string => `ít dân hơn trên phố xấu: ${advice}`,
      taxed: (rate: number): string => `ít dân hơn khi thuế ở mức ${rate}%: một số rời đi`,
      needs: "ít dân hơn cho đến khi đủ mọi nhu cầu"
    },
    onFire: "đang cháy",
    fled: "mọi người đã sơ tán",
    sick: "đang bệnh",
    halved: "giảm một nửa",
    sickNote: "sẽ tự khỏi sau một phút, hoặc khi thầy thuốc của y xá ghé qua",
    residents: "cư dân",
    living: (n: number, room: number): string => `${n}/${room}`,
    pays: "đóng thuế",
    paying: (coins: number): string => token.rate(coins),
    hungry: "đang đói",
    hungryNote: "đang đói: không có thực phẩm, không đóng thuế",
    could: (coins: number): string => `${token.rate(coins)} khi đủ mọi nhu cầu`,
    worksAt: "làm việc tại",
    workplace: (kind: KindId): string => kindName(kind),
    nothingNearby: "không có nơi làm việc gần đây",
    needs: "nhu cầu",
    met: "✓",
    missing: "còn thiếu",
    forTier: (tier: Tier): string => `để lên ${tiers[tier].people}`,
    street: "con phố",
    streetOf: (desirability: number, needed: number): string => `${signed(desirability)}/${needed}`,
    desirability: (d: number): string => signed(d),
    services: "dịch vụ",
    rebuilding: "nâng cấp nhà",
    rebuilt: "xong ✓",
    shortOf: (short: Kind["cost"]): string =>
      `thị trấn còn thiếu ${[...(short.coins > 0 ? [token.coins(short.coins)] : []), ...(Object.entries(short.materials) as Array<[GoodId, number]>).map(([g, n]) => token.amount(g, n))].join(", ")}`,
    waitsForStore: `nhà giữ nguyên cấp cho đến khi kho đủ hàng: hãy sản xuất hoặc mua trong bảng ${town}`,
    rebuiltAlready: "đã từng xây cấp này: nâng cấp lại không tốn phí",
    readyFor: (tier: Tier): string => `sẵn sàng đón ${tiers[tier].people}`,
    readyNote: "sẽ nâng cấp khi có thêm cư dân dọn vào và thanh toán chi phí lúc đó",
    safety: "rủi ro & hao mòn",
    risks: "rủi ro",
    allLow: "đều thấp",
    riskOf: { fire: "nguy cơ cháy", health: "nguy cơ bệnh", order: "nguy cơ trộm" } satisfies Record<RiskId, string>,
    cure: { fire: "lính canh lửa sẽ hạ nguy cơ", health: "thầy thuốc y xá sẽ hạ nguy cơ", order: "tuần đinh sẽ hạ nguy cơ" } satisfies Record<RiskId, string>,
    robbed: "bị trộm",
    times: (n: number): string => `${n}×`,
    condition: "tình trạng",
    runDown: "kéo độ hấp dẫn con phố xuống và có thể sập: xưởng thợ xây sẽ tu sửa",
    wearing: "xưởng thợ xây sẽ tu sửa khi thợ đi ngang qua",
    needsHelp: {
      1: `Đỏ: cần ngay bây giờ. Vàng cam: cần để lên nhà thị dân (chứa và đóng thuế gấp đôi). Chỉ riêng bánh mì đã giúp nhà di dân đóng thuế gấp rưỡi. Người đi tuần mang nhu yếu phẩm dọc đường; con phố là độ đẹp của khu vực (cần độ hấp dẫn ${home.tiers[2].appeal} cho thị dân).`,
      2: `Đỏ: cần ngay, nếu không sẽ tụt về nhà di dân. Vàng cam: cần để lên nhà phố của phú hộ, trên con phố đạt độ hấp dẫn ${home.tiers[3].appeal} và có đủ trạm canh lửa, y xá, đồn tuần tra đi qua.`,
      3: "Đỏ: cần ngay, nếu không sẽ tụt về nhà thị dân."
    } satisfies Record<Tier, string>,
    safetyHelp: "Nguy cơ cháy, dịch bệnh và trộm cắp của mỗi căn nhà tăng dần theo thời gian; người đi tuần từ dịch vụ tương ứng sẽ hạ thấp khi đi qua.",
    summary: (n: number): string => count(n, residents)
  },

  park: {
    worth: parkWorth,
    part: {
      ground: (l): string => (l.capped ? "nền (đã đạt mức tối đa)" : "nền"),
      ways: () => "lối vào từ đường",
      prop: (l) => props[l.prop].noun.word
    } satisfies Wording<ParkLabel>,
    size: "quy mô",
    sizeOf: (n: number, beauty: number): string => `${count(n, cells)} · vẻ đẹp ${beauty}`,
    madeOf: "cấu thành",
    parts: (parts: ReadonlyArray<{ readonly label: string; readonly value: number }>): string => parts.map((p) => `${p.label} ${p.value}`).join(", ") || "chưa có gì",
    streets: "các con phố xung quanh",
    ways: "lối vào từ đường",
    waysIn: (n: number): string => `${n}${n > 2 ? " (tính tối đa 2)" : ""}`,
    none: "chưa có",
    noWays: "đặt lối sỏi hoặc sân lát đá nối ra đường: +1.5 mỗi lối, tính tối đa hai lối",
    furnishings: "tiện ích được tính",
    furnished: (placed: number, room: number): string => `${placed}/${room}`,
    crowded: (n: number): string => `dư ${n} món: cứ 2 ô công viên tính 1 tiện ích, hãy mở rộng nền`,
    nicerWith: "đẹp hơn nếu có",
    missing: (ids: ReadonlyArray<PropId>): string => ids.map((id) => props[id].noun.word).join(", "),
    upkeep: "bảo trì",
    upkeepValue: (coins: number): string => token.rate(coins)
  },

  ruin: {
    cause: ruinCause,
    happened: "nguyên nhân",
    what: { burnt: "đã bị thiêu rụi", collapsed: "đã đổ sập vì không được tu sửa", derelict: "bỏ hoang sau các vụ trộm cắp" },
    appeal: "độ hấp dẫn quanh đó",
    untilCleared: "kéo dài đến khi dọn dẹp: dùng công cụ phá dỡ"
  },

  tooltip: {
    building: (b: { readonly kind: KindId; readonly level: number; readonly state: string; readonly works: { readonly level: number; readonly percent: number } | null }): string =>
      `${kindName(b.kind, b.level)} · ${b.state}${b.works ? ` · đang lên ${kindName(b.kind, b.works.level)}, xong ${b.works.percent}%` : ""}`,
    bulldozeBuilding: (kind: KindId, level: number, back: string): string => `${kindName(kind, level)} · ${back}`,
    hallStays: "không thể phá bỏ tòa thị chính",
    bulldozeHome: (tier: Tier, back: string): string => `${tiers[tier].home.word} · ${back}`,
    homeClosed: (tier: Tier): string => `${tiers[tier].home.word} · đã đóng cửa`,
    home: (h: { readonly tier: Tier; readonly residents: number; readonly desirability: number; readonly burning: boolean; readonly sick: boolean }): string =>
      `${tiers[h.tier].home.word} · ${count(h.residents, residents)} · độ hấp dẫn ${h.desirability}${h.burning ? " · đang cháy!" : h.sick ? " · đang bệnh" : ""}`,
    ruin: (cause: "burnt" | "collapsed" | "derelict"): string => `phế tích · ${ruinCause[cause]} · phá dỡ để dọn`,
    park: (what: { readonly prop: PropId } | { readonly ground: GroundId }, whole: { readonly cells: number; readonly value: number; readonly reach: number } | null): string =>
      `công viên · ${"prop" in what ? props[what.prop].noun.word : grounds[what.ground].noun.word}${whole ? ` · ${whole.cells} ô · ${parkWorth(whole.value, whole.reach)}` : ""}`,
    placeLocked: (kind: KindId, l: Lock): string => `${kindName(kind)} · ${say(lock, l)}`,
    placeNoRoom: (kind: KindId): string => `${kindName(kind)} · không đủ chỗ`,
    placeProblem: (kind: KindId, why: string): string => `${kindName(kind)} · ${why}`,
    placeCost: (kind: KindId, c: Kind["cost"]): string => `${kindName(kind)} · ${cost(c)}`,
    pave: (c: { readonly coins: number; readonly stone: number }): string => `lát đá · ${token.coins(c.coins)} và ${token.amount("stone", c.stone)} mỗi ô · đi lại nhanh hơn`,
    desirability: (d: number): string => `độ hấp dẫn ${d}`,
    cancel: "thả tại đây để hủy",
    homesWorth: (coins: number): string => (coins > 0 ? ` · ${token.rate(coins, true)} khi đủ ăn` : " · chi phí cao hơn thuế thu về: nhà cấp cao đóng thuế tốt hơn"),
    homes: (c: Kind["cost"], worth: string | null): string => `nhà ở · ${cost(c)} mỗi căn${worth ?? " · đặt dọc theo đường"}`,
    road: (coins: number): string => `đường · ${token.coins(coins)} mỗi ô`,
    roadStroke: (n: number, c: Kind["cost"]): string => `${count(n, roadCells)} · ${cost(c)}`,
    homesStroke: (n: number, c: Kind["cost"], worth: string): string => `${count(n, homes)} · ${cost(c)}${worth}`,
    paveStroke: (n: number, c: Kind["cost"]): string => `lát đá ${count(n, cells)} · ${cost(c)}`,
    groundStroke: (ground: GroundId, n: number, c: Kind["cost"]): string => `${grounds[ground].noun.word} · ${count(n, cells)} · ${cost(c)}`,
    ground: (ground: GroundId, c: Kind["cost"], park: number | null): string => `${grounds[ground].noun.word} · ${cost(c)}${park === null ? "" : ` · công viên ${signed(park)} hấp dẫn`}`,
    prop: (prop: PropId, c: Kind["cost"], park: { readonly value: number; readonly before: number | null; readonly crowded: boolean } | null): string =>
      `${props[prop].noun.word} · ${cost(c)}${park ? ` · công viên ${signed(park.value)} hấp dẫn${park.before === null ? "" : ` (hiện ${signed(park.before)})`}` : ""}${park?.crowded ? " · quá dày tiện ích" : ""}`,
    propNeedsPark: (prop: PropId): string => `${props[prop].noun.word} · đặt nền công viên trước`,
    removeProp: (prop: PropId): string => `dỡ bỏ ${props[prop].noun.word}`,
    removeGround: (ground: GroundId): string => `dỡ bỏ ${grounds[ground].noun.word}`,
    workedFace: (ore: boolean): string => `vỉa ${ore ? "quặng" : "đá"} đã cạn · phá dỡ để dọn`,
    rock: (ore: boolean, left: number): string => `${ore ? "quặng" : "đá"} · còn ${left}`,
    walkersReach: (range: number): string => `người đi tuần vươn tới ${range} ô đường tính từ cửa`,
    workersFrom: `nhân công đến từ các nhà trong phạm vi ${COMMUTE} ô đường`,
    residentsWalk: `cư dân đi làm trong phạm vi ${COMMUTE} ô đường`
  }
}
