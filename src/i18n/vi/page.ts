/**
 * Tiếng Việt cho toàn bộ giao diện trang (`ui/dom` và `app/browser.ts`):
 * nút bấm, tiêu đề, chú thích, hộp thoại, bảng thị trấn, màn hình lập ấp và bảng tổng kết.
 */
import { COMMUTE, home, mood, park, type Category, type GoodId, type GroundId, type KindId, type LandId, type PropId, type SizeId, type Tier, type WinterId } from "../../game/content/index.ts"
import type { Status } from "../../game/schema.ts"
import type { Trouble } from "../../platform/save.ts"
import type { Offered, ShareFailure } from "../../platform/share/client.ts"
import type { Panel } from "../../view/contracts.ts"
import * as token from "../token.ts"
import type { Wording } from "../wording.ts"
import { capital, signed } from "./grammar.ts"
import { built, goods, grounds, lands, names, props, sizes, tiers, winters } from "./nouns.ts"

const rank = (n: number) => names.rank(n)
const plus = (n: number) => `${n > 0 ? "+" : ""}${n}`

interface ShortPlace {
  readonly title: string
  readonly assigned: number
  readonly needed: number
  readonly nobodyNear: boolean
}

const warning = (lead: string, text: string) => ({ lead, text })
const leave = (title: string, text: string, saveThen: string, without: string) => ({ title, text, saveThen, without })

export const page = {
  chips: {
    goTo: (id: KindId): string => `Đi tới ${built(id).noun.word}`,
    place: (id: KindId): string => `Xây ${built(id).noun.word}`,
    build: (id: KindId): string => `Xây ${built(id).noun.word}: ${built(id).blurb}`
  },
  ago: {
    now: "vừa xong",
    minutes: (n: number): string => `${n} phút trước`,
    hours: (n: number): string => `${n} giờ trước`,
    yesterday: "hôm qua",
    days: (n: number): string => `${n} ngày trước`
  },
  common: {
    close: "Đóng",
    closeEsc: "Đóng (Esc)",
    cancel: "Hủy",
    whatThisMeans: "Giải thích",
    showWhere: "Chỉ vị trí",
    dismiss: "Bỏ qua",
    coins: "xu"
  },

  // ── Bản đồ và công cụ ───────────────────────────────────────────────────

  map: {
    place: (id: KindId): string => {
      const what = built(id).noun.word
      return token.device(`Chạm vị trí đặt ${what}, rồi chạm lần nữa để xây`, `Bấm để đặt ${what} · Esc để hủy`)
    },
    layGround: (id: GroundId): string => {
      const what = grounds[id].noun.word
      return token.device(`Kéo thành hình chữ nhật để lát ${what}, rồi chạm Xây`, `Kéo thành hình chữ nhật để lát ${what} · Esc để hủy`)
    },
    furnish: (id: PropId): string => {
      const what = props[id].noun.word
      return token.device(`Chạm một ô công viên để đặt ${what}, rồi chạm lần nữa để xác nhận`, `Bấm vào ô công viên để đặt ${what} · Esc để hủy`)
    },
    tapAgain: { remove: "chạm lần nữa để dỡ bỏ", build: "chạm lần nữa để xây tại đây" },
    overlays: "Lớp bản đồ",
    stroke: { build: "Xây", cancel: "Hủy" }
  },
  toolbar: {
    town: { label: "thị trấn", title: "Mục tiêu, số liệu, thuế và giao thương của thị trấn (T)" },
    more: "Chia sẻ, hướng dẫn, lưu, tải, thị trấn mới",
    pause: "Tạm dừng hoặc tiếp tục chạy thị trấn (space)",
    runAt: (speed: string, key: string): string => `Chạy thị trấn ở tốc độ ${speed} (${key})`,
    cycle: "Đổi tốc độ: 1×, 2×, 4×",
    run: "Chạy thị trấn",
    pauseNow: "Tạm dừng thị trấn",
    runAtLast: (last: number): string => `Chạy thị trấn ở tốc độ ${last}×`
  },
  mapViews: {
    title: "lớp bản đồ",
    help: "Tô màu bản đồ theo một tiêu chí để xem khu vực nào đang tốt hoặc gặp vấn đề. Nhấn lại phím (hoặc bấm lại) để ẩn.",
    show: (label: string, key: string): string => `Hiện lớp ${label} trên bản đồ (${key}); nhấn lại để ẩn`
  },
  system: {
    share: { label: "chia sẻ", tip: "Chia sẻ ảnh thị trấn hoặc liên kết để ai cũng có thể xem và chơi tiếp" },
    guide: {
      label: "hướng dẫn",
      tip: "Bật hoặc tắt hướng dẫn: chỉ cho thị trưởng mới biết bước tiếp theo và lý do",
      turnOn: "Bật lại hướng dẫn: hiển thị bước tiếp theo và lý do ở đầu bảng tin",
      turnOff: "Tắt hướng dẫn"
    },
    language: { label: "ngôn ngữ", tip: "Chọn ngôn ngữ hiển thị cho thị trấn" },
    save: { label: "lưu", tip: "Lưu thị trấn trong trình duyệt này (cũng tự động lưu mỗi hai phút)" },
    load: { label: "tải", tip: "Tải bản lưu mới nhất: bản lưu tay hoặc bản tự động lưu, tùy bản nào mới hơn" },
    exportFile: { label: "xuất file", tip: "Tải thị trấn về máy dưới dạng tệp lưu (.json) để mang sang máy khác" },
    importFile: { label: "nhập file", tip: "Nạp thị trấn từ tệp lưu (.json) trên máy bạn" },
    newTown: { label: "thị trấn mới", tip: "Lập thị trấn mới trên vùng đất mới" },
    recentre: { label: "về giữa", tip: "Quay lại góc nhìn và vị trí trung tâm ban đầu" },
    leave: {
      load: leave("tải bản lưu mới nhất?", "Thị trấn hiện tại sẽ bị thay thế bởi bản lưu mới nhất (lưu tay hoặc tự động lưu).", "Lưu rồi tải", "Tải không cần lưu"),
      importFile: leave("nhập tệp lưu?", "Thị trấn hiện tại sẽ bị thay thế bởi tệp lưu bạn chọn.", "Lưu rồi nhập", "Nhập không cần lưu"),
      newTown: leave("lập thị trấn mới?", "Thị trấn hiện tại sẽ mất vĩnh viễn nếu không lưu lại trước.", "Lưu rồi chọn đất mới", "Chọn đất mới không lưu"),
      stay: "Chơi tiếp"
    }
  },
  camera: {
    label: "Góc nhìn bản đồ",
    pan: { label: "Lia", title: "Kéo để lia bản đồ; công cụ đường, lát đá, nhà ở và nền công viên sẽ kéo để xây" },
    rotate: { label: "Xoay", title: "Kéo để xoay góc nhìn thay vì đặt công trình. Kéo chuột phải cũng xoay được, phím Q và E xoay 1/8 vòng." },
    zoomOut: "Thu nhỏ",
    zoom: "Thu phóng góc nhìn",
    zoomIn: "Phóng to",
    reset: { label: "Đặt lại góc nhìn", title: "Góc nhìn và tâm ban đầu (Home)" }
  },
  language: {
    current: (name: string): string => `${name} (đang dùng)`,
    notKept: "Trình duyệt này không cho lưu lựa chọn nên ngôn ngữ giữ nguyên như cũ"
  },
  credit: {
    typeonce: "Typeonce Games: các trò chơi khác từ tác giả Inkline Town",
    ritmo: "ritmo trên GitHub: bộ máy ECS tạo nên Inkline Town",
    madeWith: "Tạo bằng",
    madeBy: "Thực hiện bởi Typeonce",
    newTab: (label: string): string => `${label} (mở tab mới)`
  },

  // ── Thanh trạng thái (HUD) ──────────────────────────────────────────────

  hud: {
    goods: {
      wood: "trại tiều phu đốn gỗ; xưởng cưa xẻ thành ván gỗ",
      planks: "dùng để xây nhà và công trình: xưởng cưa xẻ từ gỗ",
      stone: "dùng để xây dựng và lát đá: mỏ đá khai thác từ các khối đá có hạn",
      ore: "chỉ dùng rèn dụng cụ: khi có 10 thị dân, mỏ quặng đào từ vỉa màu gỉ sắt và lò rèn rèn thành dụng cụ",
      tools: "dùng khi xây dựng, và các xưởng làm mòn 1 dụng cụ mỗi 50–60 lượt: lò rèn tạo ra hoặc đặt mua",
      fish: "thực phẩm cho di dân: bến cá đánh bắt ven nước; để trong kho khoảng 3 phút sẽ hỏng",
      smoked: "cá bảo quản được suốt mùa đông: lò hun khói chế biến từ cá",
      wheat: "nông trại trồng lúa mì; cối xay nghiền thành bột mì (không mọc vào mùa đông)",
      flour: "do cối xay tạo ra; tiệm bánh nướng thành bánh mì",
      bread: "thực phẩm thị dân cần, và nhà di dân có bánh mì đóng thuế gấp rưỡi: để kho khoảng 5 phút sẽ hỏng",
      wool: "trại cừu xén lông cừu; xưởng dệt dệt thành vải",
      cloth: "thị dân cần vải: chỉ giao tới các con phố có độ hấp dẫn từ 5 trở lên",
      furniture: "phú hộ cần cho nhà phố: xưởng mộc đóng từ ván gỗ; chỉ giao tới con phố đủ đẹp cho nhà phố"
    } satisfies Record<GoodId, string>,
    good: (name: string, help: string): string => `${name}: ${help}`,
    goodFlow: (f: { readonly made: number; readonly used: number; readonly traded: number; readonly stock: number; readonly elsewhere: number }): string =>
      `Phút vừa qua: làm ${f.made}, dùng ${f.used}${f.traded !== 0 ? `, ${f.traded > 0 ? "mua" : "bán"} ${Math.abs(f.traded)}` : ""}. ${f.stock} trong kho, ${f.elsewhere} lưu thông trong thị trấn (ở xưởng, chợ và đang vận chuyển).`,
    stock: "Hàng hóa trong kho thị trấn và xu hướng tăng/giảm · bấm để xem chi tiết sản xuất và tiêu thụ",
    goodsChip: "Hàng hóa trong kho",
    folk: "Mở bảng số liệu, mục tiêu và điều chỉnh của thị trấn (T)",
    treasury: {
      plain: "Số xu trong ngân khố và mức thu/chi mỗi phút theo tỷ lệ hiện tại · bấm để xem biến động phút vừa qua",
      counted: (f: { readonly change: number; readonly made: number; readonly used: number; readonly traded: number; readonly net: number }): string =>
        `Xu trong ngân khố · bấm để xem phút vừa qua\nPhút vừa qua: ${signed(f.change)} (thu ${f.made}, chi ${f.used}${f.traded !== 0 ? `, giao thương ${signed(f.traded)}` : ""})\nTheo tốc độ hiện tại: ${signed(f.net)}/phút (thuế, giao thương, bảo trì, hành chính)`
    },
    clock: {
      paused: "tạm dừng",
      year: (year: number, until: string): string => `năm ${year} · ${until}`,
      winter: (severity: WinterId, spring: string): string => `đông ${winters[severity]} · xuân sau ${spring}`,
      winterIn: (left: string, coming: WinterId): string => `đông sau ${left} (${winters[coming]})`,
      noMoreWinters: "không còn mùa đông trong nhiệm kỳ này",
      title: (c: { readonly winter: boolean; readonly coming: WinterId | null; readonly after: WinterId | null; readonly fishing: Readonly<Record<WinterId, number>> }): string =>
        `${c.winter ? "Mùa đông: đồng ruộng nghỉ, đánh cá chậm và nhà dân ăn nhiều hơn" : "Thời gian còn lại của nhiệm kỳ"}\nNiên lịch: mùa đông tới sẽ ${c.coming === null ? "qua nhiệm kỳ này" : winters[c.coming]}, mùa đông kế tiếp ${c.after === null ? "qua nhiệm kỳ này" : winters[c.after]}.\nNhẹ: đánh cá đạt ${c.fishing.mild}%. Thường: ${c.fishing.normal}%. Khắc nghiệt: kéo dài gấp rưỡi, đánh cá còn ${c.fishing.hard}%, và sưởi ấm gây nguy cơ cháy.`
    },
    approval: "tín nhiệm",
    settlers: "di dân",
    citizens: "thị dân",
    burghers: (n: number): string => `${n} phú hộ`,
    jobs: {
      short: (n: number): string => `thiếu ${n} · bấm`,
      filled: "đủ nhân công",
      filledTitle: `Số người đang làm trên tổng nhu cầu: mọi nơi làm việc đều đủ người. Cư dân đi làm xa tối đa ${COMMUTE} ô đường.`,
      shortTitle: (n: number, places: ReadonlyArray<ShortPlace>): string =>
        `Số người đang làm trên tổng nhu cầu. Có ${n} nơi thiếu nhân công: ${places.map((w) => `${w.title} ${w.assigned}/${w.needed}${w.nobodyNear ? ` (không có nhà trong ${COMMUTE} ô đường)` : ""}`).join(", ")}. Bấm để đi tới từng nơi.`
    },
    flow: {
      counting: "Đang thống kê hàng hóa của thị trấn: số liệu đầu tiên sẽ có sau nửa phút…",
      made: { label: "sản xuất", title: "Sản lượng từ các xưởng và trạm khai thác trong phút vừa qua" },
      used: { label: "tiêu thụ", title: "Đã ăn, chế biến, xây dựng, bị hỏng hoặc gửi đi trong phút vừa qua" },
      traded: { label: "giao thương", title: "Mua vào (+) hoặc bán ra (−) trong phút vừa qua" },
      storage: { label: "trong kho", title: "Đang lưu tại tòa thị chính, nhà kho và kho lương" },
      about: { label: "lưu thông", title: "Trong xưởng, chợ, giỏ người phát hàng và thùng hàng của phu" }
    },
    crown: {
      asks: (amount: string, good: string): string => `Hoàng gia yêu cầu ${amount} ${good}`,
      inStore: (n: number): string => `kho có ${n}`,
      terms: (inStore: string, due: string, reward: string): string => `${inStore} · hạn ${due} · ${reward}`,
      reward: (coins: number): string => `+${coins} xu`,
      send: "gửi",
      sendTitle: (good: GoodId, amount: number, reward: number): string => `Gửi ${amount} ${goods[good].word} cho Hoàng gia để nhận ${reward} xu`,
      notEnough: (good: GoodId): string => `Kho chưa đủ ${goods[good].word}`
    },
    warnings: {
      bankruptIn: (left: string) => warning("Đang nợ:", `phá sản sau ${left} nếu ngân khố không hồi phục`),
      debt: warning("Đang nợ:", "không đủ tiền trả lương"),
      revoltIn: (left: string) => warning("Bất bình:", `dân chúng sẽ phế truất thị trưởng sau ${left}`),
      restless: warning("Bất ổn:", "tín nhiệm đang giảm về ngưỡng bạo loạn"),
      emptying: warning("Thưa dân:", "cư dân đang rời bỏ thị trấn"),
      patience: (streak: number) => warning("Kiên nhẫn Hoàng gia:", `đã lỡ ${streak} yêu cầu liên tiếp; lỡ thêm một lần sẽ bị bãi nhiệm`),
      rises: (to: number, left: string) => warning("Đạt đủ mục tiêu:", `thị trấn lên cấp ${rank(to)} sau ${left}`)
    }
  },

  // ── Bảng tin & Hướng dẫn (Ticker) ───────────────────────────────────────

  ticker: {
    bulb: "Hướng dẫn và các việc cần chú ý ngay",
    tucked: "Hướng dẫn được cất trong biểu tượng bóng đèn ở góc trên phải",
    guideOff: "Đã tắt hướng dẫn · bật lại ở nút góc dưới phải",
    ago: {
      now: "vừa xong",
      seconds: (n: number): string => `${n} giây trước`,
      minutes: (n: number): string => `${n} phút trước`
    },
    guide: (chapter: string): string => `hướng dẫn · ${chapter}`,
    step: (at: number, of: number): string => `bước ${at}/${of}`,
    firstSteps: "Những bước đầu xây dựng thị trấn mới",
    hide: "tắt hướng dẫn",
    hideTitle: "Tắt hướng dẫn (có thể bật lại bằng nút hướng dẫn ở góc dưới phải)",
    doneWhen: (goal: string): string => `xong khi ${goal}`,
    skip: "Bỏ qua bước này",
    tuck: "Thu gọn: hướng dẫn vẫn nằm trong bóng đèn ở góc trên phải",
    now: "hiện tại",
    lately: "gần đây"
  },

  // ── Các bảng điều khiển ─────────────────────────────────────────────────

  town: {
    title: "thị trấn",
    sub: (c: { readonly size: SizeId; readonly land: LandId; readonly rank: number; readonly term: number; readonly minutes: number }): string =>
      `đất ${sizes[c.size]}, ${lands[c.land].name} · cấp ${rank(c.rank)} · nhiệm kỳ ${c.term}, ${c.minutes} phút`,
    seed: (seed: number): string => `mã bản đồ ${seed}`,
    goals: {
      title: "mục tiêu",
      help: "Thị trấn thăng cấp từ ấp lên làng, thị trấn và thành phố. Đạt cùng lúc mọi mục tiêu của cấp tiếp theo và giữ vững trong hai phút: Hoàng gia sẽ thưởng xu và trò chơi tiếp tục. Cấp bậc đã đạt không bao giờ bị mất.",
      top: (now: number): string => `Cấp ${rank(now)}, cấp bậc cao nhất: hãy giữ vững qua từng nhiệm kỳ.`,
      holding: (now: number, left: string): string => `Đã đạt tất cả: giữ vững thêm ${left} để ${rank(now)} lên cấp ${rank(now + 1)}.`,
      toward: (now: number): string => `Hiện là ${rank(now)}: đạt các mục tiêu sau để lên cấp ${rank(now + 1)}.`
    },
    approval: {
      title: "tín nhiệm",
      help: "Tín nhiệm cao giúp nhà chứa đông cư dân hơn, tín nhiệm thấp làm dân thưa dần. Nếu tụt ở mức −50 suốt hai phút, dân chúng sẽ phế truất thị trưởng.",
      heading: "hiện tại → xu hướng"
    },
    treasury: {
      title: "ngân khố",
      help: "Số xu mỗi phút. Thuế chỉ thu từ các căn nhà đủ ăn, tỷ lệ theo mức đáp ứng nhu cầu. Phí hành chính tính theo từng căn nhà và tăng nhanh hơn quy mô thị trấn: ở thị trấn lớn, thêm nhà di dân gần như hòa vốn, còn nhà thị dân hay nhà phố chứa đông gấp hai, ba lần với cùng chi phí. Nợ liên tiếp ba phút sẽ phá sản.",
      taxes: "thuế",
      supplied: "nếu mọi nhà đủ nhu cầu",
      trade: "giao thương",
      upkeep: "bảo trì",
      admin: "hành chính",
      net: "mỗi phút",
      netCoins: (n: number): string => `${signed(n)} xu`,
      leftOnTable: (gap: number): string => `đang bỏ lỡ ${gap} xu/phút: nhà đói không đóng thuế, nhà di dân có bánh mì đóng gấp rưỡi, phố đẹp đóng thêm 1/4`
    },
    taxes: {
      title: "mức thuế",
      help: `Thuế thấp tăng tín nhiệm, thuế cao giảm tín nhiệm theo tỷ trọng từng tầng lớp. Trên 100% sẽ có cư dân bỏ đi (di dân đi sớm hơn thị dân), nên thuế cao hơn chưa chắc thu nhiều hơn: dòng bên dưới ước tính tiền thuế ở từng nấc khi dân số ổn định. Vượt ${mood.grudge.above}% sẽ tích tụ bất mãn kéo dài: hạ thuế phút chót không xóa ngay được sự chèn ép cả nhiệm kỳ.`,
      slider: "Kéo để chỉnh mức thuế; nhấp đúp để về mức chuẩn 100%",
      effect: (sway: number, grudge: boolean): string =>
        `${sway === 0 ? "mức thuế chuẩn" : `${signed(sway)} tín nhiệm`}${grudge ? " · bất mãn tích tụ khi giữ mức cao này và tan rất chậm" : ""}`,
      outlook: (steps: ReadonlyArray<{ readonly rate: number; readonly taxes: number }>, best: number): string =>
        `thuế/phút khi ổn định: ${steps.map((o) => `${o.rate}% ${o.taxes}`).join(" · ")} · cao nhất ở ${best}%`,
      outlookTitle: "Ước tính thuế mỗi phút từ mọi căn nhà nếu giữ mức này đến khi ổn định: cư dân rời đi trên mức 100% và tín nhiệm thay đổi theo thuế"
    },
    people: {
      title: "dân cư",
      settlers: "di dân",
      citizens: "thị dân",
      burghers: "trong đó, phú hộ",
      homes: "nhà ở",
      jobs: "việc làm",
      jobsOf: (employed: number, jobs: number): string => `${employed}/${jobs}`,
      staffed: "mọi nơi làm việc đều đủ nhân công",
      short: (n: number, places: ReadonlyArray<ShortPlace>, more: boolean): string =>
        `${n} nơi thiếu nhân công: ${places.map((w) => `${w.title} ${w.assigned}/${w.needed}${w.nobodyNear ? " (không có nhà trong tầm)" : ""}`).join(", ")}${more ? ", …" : ""} · bấm bộ đếm việc làm để xem`
    },
    needs: {
      title: "cung ứng hộ dân",
      help: "Nhà đói không đóng thuế. Di dân cần thực phẩm (cá, cá hun khói hoặc bánh mì) từ chợ, và nhà di dân có thêm bánh mì đóng thuế gấp rưỡi; mỗi lượt phát cần 1 phần cá hoặc bánh cho mỗi 4 cư dân, nên nhà thị dân ăn gấp đôi và nhà phố gấp ba nhà di dân. Thị dân và phú hộ cần bánh mì, vải và tín ngưỡng; phú hộ cần thêm nội thất từ xưởng mộc. Vải chỉ giao tới phố có độ hấp dẫn từ 5 trở lên, nội thất từ 12 trở lên. Cá hỏng sau khoảng 3 phút và bánh mì sau 5 phút; kho lương giữ lâu gấp 5 lần.",
      larder: "thực phẩm trong kho",
      eaten: "đã ăn · hỏng phút qua",
      trouble: "nhà bệnh · đang cháy"
    },
    crown: {
      title: "Hoàng gia",
      help: "Đáp ứng yêu cầu của Hoàng gia giúp nhận thưởng xu. Bỏ lỡ sẽ bị phạt tiền và thị trấn chịu điều tiếng một thời gian; bỏ lỡ quá nhiều lần liên tiếp Hoàng gia sẽ bãi nhiệm thị trưởng.",
      tally: "đáp ứng · bỏ lỡ",
      wants: (what: string, left: string, reward: string): string => `Cần ${what} · còn ${left} · ${reward}`,
      what: (good: GoodId, amount: number): string => `${amount} ${goods[good].word}`,
      reward: (coins: number): string => `+${coins} xu`,
      next: (left: string, patience: number): string => `Yêu cầu tiếp theo sau ${left} · lỡ ${patience} lần liên tiếp sẽ kết thúc nhiệm kỳ`
    },
    trade: {
      title: "hàng hóa & giao thương",
      help: "Thương nhân ghé qua mỗi vài giây. Kéo thanh trượt sang trái để bán phần vượt mức dự trữ, sang phải để mua bổ sung đến mức đó (giá mua cao gấp rưỡi), để ở giữa là không giao thương; kéo càng xa lượng giao dịch mỗi chuyến càng lớn. Giá giảm khi bán và tăng nhanh gấp ba khi mua; giá đắt hạ xuống rất chậm nên chỉ nên mua bù phần thiếu chứ không nên nuôi cả thị trấn bằng thực phẩm mua ngoài.",
      keep: "mức dự trữ kho",
      keepTitle: "Lượng hàng tối thiểu thị trấn giữ lại: chỉ bán phần vượt mức này và chỉ mua cho đủ mức này",
      keepNote: "mỗi loại hàng: chỉ bán khi vượt mức này, chỉ mua tới mức này",
      deal: (good: GoodId): string => `Kéo trái để bán ${goods[good].word}, kéo phải để mua; kéo càng xa lượng mỗi chuyến càng nhiều. Nhấp đúp để ngừng giao thương.`,
      none: "không giao dịch",
      sell: (most: number): string => `bán ≤${most}/phút`,
      buy: (most: number): string => `mua ≤${most}/phút`,
      price: (coins: number, percent: number | null): string => `${coins}x${percent === null ? "" : ` (${percent}%)`}`,
      asks: "giá thương nhân bán ra",
      pays: "giá thương nhân thu mua"
    },
    chronicle: "biên niên sử"
  },
  build: {
    title: "xây dựng",
    sub: token.device("Chọn công trình rồi chạm lên bản đồ để đặt", "Chọn công trình rồi bấm lên bản đồ · Esc để hủy"),
    categories: { storage: "kho bãi", gathering: "khai thác", crafts: "thủ công", food: "thực phẩm", services: "dịch vụ" } satisfies Record<Category, string>,
    cost: "chi phí",
    does: "công dụng",
    needsResidents: (n: number): string => `cần ${n} cư dân`,
    needsCitizens: (n: number): string => `cần ${n} thị dân`,
    recipe: (r: { readonly input: GoodId | null; readonly inputs: number; readonly output: GoodId; readonly batch: number; readonly seconds: number }): string =>
      `${r.input ? `chuyển ${r.inputs} ${goods[r.input].word} thành ${r.batch} ${goods[r.output].word}` : `tạo ${r.batch} ${goods[r.output].word}`} mỗi ${r.seconds} giây`,
    serves: (range: number): string => `người đi tuần phục vụ các nhà trong phạm vi ${range} ô đường từ cửa`,
    holds: (cap: number, keeps: number | null): string => `chứa tối đa ${cap} mỗi loại hàng${keeps === null ? "" : `, giữ thực phẩm lâu gấp ${keeps} lần`}`,
    crew: (workers: number, tier: Tier): string => `cần ${workers} ${tiers[tier].people} làm việc, từ nhà trong phạm vi ${COMMUTE} ô đường`,
    appeal: (value: number, reach: number): string => `độ hấp dẫn ${plus(value)} xung quanh, lan tới ${reach} ô${value < 0 ? ": nên đặt xa khu nhà" : ": nhà dân rất thích"}`,
    upkeep: "bảo trì: số xu mỗi phút khi hoạt động (giảm còn 1/4 khi tạm dừng)",
    option: (id: KindId, k: { readonly workers: number; readonly citizens: boolean; readonly range: number | null; readonly appeal: { readonly value: number; readonly reach: number } | null; readonly upkeep: number }): string =>
      `${names.kind.title(id)}: ${built(id).blurb}${k.workers > 0 ? ` · ${k.workers} ${k.citizens ? "thị dân" : "di dân"} trong phạm vi ${COMMUTE} ô đường` : ""}${k.range === null ? "" : ` · tầm đi tuần ${k.range} ô đường`}${k.appeal ? ` · độ hấp dẫn ${plus(k.appeal.value)} lan ${k.appeal.reach} ô` : ""} · ${k.upkeep} xu/phút`,
    parks: {
      title: "công viên",
      help: `Đặt nền trước, rồi bố trí tiện ích lên trên. Các ô nền liền kề tạo thành một công viên: càng nhiều hạng mục phố quanh đó càng đẹp (thị dân cần ${home.tiers[2].appeal}, nhà phố cần ${home.tiers[3].appeal}). Cứ ${park.cellsPerProp} ô nền tính 1 tiện ích; khi hai công viên giáp nhau, công viên đẹp hơn được tính trọn vẹn.`,
      ground: "nền · kéo hình chữ nhật",
      furnishings: "tiện ích · bấm vào ô công viên",
      beauty: "vẻ đẹp cộng thêm cho công viên",
      upkeep: "phí bảo trì, xu mỗi phút",
      piece: (name: string, blurb: string, p: { readonly beauty: number; readonly upkeep: number; readonly ground: boolean }): string =>
        `${name}: ${blurb} · vẻ đẹp +${p.beauty}${p.ground ? " mỗi ô" : ""} · ${p.upkeep} xu/phút`
    }
  },
  selection: {
    park: "công viên",
    ruin: "phế tích",
    home: {
      1: "di dân sống tại đây và làm các công việc phổ thông",
      2: "thị dân sống tại đây, làm việc có tay nghề và đóng thuế gấp đôi",
      3: "phú hộ sống tại đây và đóng mức thuế cao nhất"
    } satisfies Record<Tier, string>,
    aboutRuin: "dùng công cụ phá dỡ để dọn sạch lô đất",
    aboutPark: "mọi ô nền liền kề tạo thành công viên này: mở rộng thêm hoặc đặt tiện ích để làm đẹp các con phố xung quanh",
    status: "trạng thái",
    statuses: {
      building: "đang xây",
      idle: "nhàn rỗi",
      working: "đang chạy",
      starved: "thiếu nguyên liệu",
      blocked: "đầy kho",
      unstaffed: "thiếu nhân công",
      unconnected: "chưa nối đường",
      paused: "tạm dừng"
    } satisfies Record<Status, string>,
    causes: { burnt: "cháy rụi", collapsed: "đổ sập", derelict: "hoang phế" } satisfies Record<Extract<Panel, { readonly type: "ruin" }>["cause"], string>,
    parkWorth: (value: number, reach: number): string => `${plus(value)} lan tới ${reach} ô`,
    whatMakesIt: "yếu tố ảnh hưởng",
    whatIsLeft: "vật liệu còn lại",
    pause: "Tạm dừng",
    resume: "Tiếp tục chạy",
    pauseTitle: "Công trình tạm dừng không dùng nhân công và chỉ tốn 1/4 phí bảo trì",
    closeHome: "Đóng cửa nhà",
    reopenHome: "Mở lại nhà",
    closeTitle: "Nhà đóng cửa để trống: không đóng thuế và không tốn phí hành chính. Mở lại để di dân dọn vào.",
    remove: "Phá dỡ"
  },
  upgrade: {
    title: (id: KindId, to: number): string => `nâng cấp lên ${built(id, to).noun.word}`,
    begin: (id: KindId, to: number): string => `Khởi công ${built(id, to).noun.word}`,
    needed: (why: string): string => `cần lúc này: ${why}`,
    notNeeded: "chưa cần thiết lúc này: mũi tên vàng sẽ hiện khi cần",
    pay: "chi phí",
    get: "nhận được",
    now: "trả ngay khi khởi công",
    price: (coins: number): string => token.coins(coins),
    short: (coins: number): string => `thiếu ${token.coins(coins)}`,
    later: "vật liệu chuyển sau",
    lacks: (lacking: ReadonlyArray<{ readonly good: GoodId; readonly count: number }>): string =>
      `kho còn thiếu ${lacking.map((l) => token.amount(l.good, l.count)).join(", ")}: công trình sẽ chờ đủ hàng`,
    fromStore: "lấy từ kho: thi công ngay khi vật liệu được chuyển tới",
    upkeepAfter: "bảo trì sau nâng cấp",
    goesOn: "công trình vẫn hoạt động trong lúc nâng cấp và giàn giáo sẽ dựng bên trong lô đất"
  },

  // ── Các màn hình hộp thoại ──────────────────────────────────────────────

  charter: {
    by: "tác giả",
    sub: "Chọn vùng đất, rồi phát triển thị trấn đạt mục tiêu trước khi hết nhiệm kỳ.",
    land: {
      title: "vùng đất",
      note: (residents: string, income: string): string => `cấp thị trấn ở mức ${residents}${income}`,
      residents: (n: number): string => `${n} cư dân`,
      income: (coins: number): string => `+${coins}/phút`,
      tip: (residents: number, income: number): string => `Cấp thị trấn yêu cầu ${residents} cư dân và thu nhập ${income} xu/phút; cấp làng thấp hơn, cấp thành phố cao hơn`
    },
    term: {
      title: "nhiệm kỳ",
      label: (minutes: number): string => `${minutes} phút`,
      years: (years: number, minutes: number): string => `${years} năm × ${minutes} phút`,
      winters: (n: number): string => `${n} mùa đông`,
      tip: (minutes: number, years: number): string => `${minutes} phút ở tốc độ 1×: gồm ${years} năm, cuối mỗi năm sau năm đầu đều có mùa đông`
    },
    richness: {
      title: "trù phú",
      coins: (n: number): string => `khởi đầu ${n} xu`
    },
    reroll: "↻ đổi bản đồ",
    rerollTitle: (seed: number): string => `Tạo vùng đất khác (mã hiện tại ${seed})`,
    cells: (n: number): string => `${n} ô`,
    trees: (n: number): string => `${n} cây`,
    stone: (n: number): string => `${n} đá`,
    ore: (n: number): string => `${n} quặng`,
    start: "Bắt đầu mới",
    resume: "Tiếp tục bản lưu",
    resumeTitle: (title: string, saved: string | null): string => `Chơi tiếp thị trấn đã lưu trong trình duyệt này: ${title}${saved === null ? "" : `, lưu ${saved}`}`,
    importFile: "Nhập tệp lưu",
    importFileTitle: "Nạp thị trấn từ tệp lưu (.json) trên máy bạn"
  },
  reckoning: {
    lost: "thất bại nhiệm kỳ · xem chi tiết",
    over: (term: number): string => `hết nhiệm kỳ ${term} · xem chi tiết`,
    title: (term: number, verdict: string): string => `hết nhiệm kỳ ${term}: ${verdict}`,
    verdict: { unrooted: "thị trấn chưa kịp bén rễ", flourishing: "phồn thịnh", holding: "đứng vững", declining: "suy giảm" },
    facts: {
      rank: "cấp bậc",
      minutes: "số phút tại vị",
      residents: "cư dân",
      citizens: "thị dân · phú hộ",
      coins: "xu",
      approval: "tín nhiệm",
      crown: "Hoàng gia đạt · lỡ",
      score: "điểm số"
    },
    legend: "— cư dân (nét đứt: cấp kế tiếp) · xu · - - tín nhiệm · vùng xám: mùa đông",
    next: "Nhiệm kỳ tiếp",
    nextTitle: (minutes: number): string => `Tiếp tục tại vị thêm ${minutes} phút: giữ nguyên thị trấn, mùa đông mới, yêu cầu Hoàng gia bắt đầu lại từ mức nhỏ`,
    retire: "Từ nhiệm: lập thị trấn mới",
    found: "Lập thị trấn mới",
    look: "Ngắm lại thị trấn",
    share: "Chia sẻ thị trấn",
    shareTitle: "Ảnh chụp thị trấn kèm kết quả, hoặc liên kết ai cũng mở xem được"
  },
  card: {
    lost: (ended: string): string => capital(ended),
    over: (now: number, term: number, verdict: string): string => `Cấp ${rank(now)}: hết nhiệm kỳ ${term}, ${verdict}`,
    playing: (now: number, year: number, term: number): string => `Cấp ${rank(now)} · năm ${year} · nhiệm kỳ ${term}`,
    land: (size: SizeId, land: LandId, minutes: number): string => `Đất ${sizes[size]}, ${lands[land].name} · nhiệm kỳ ${minutes} phút`,
    residents: "cư dân",
    citizens: "thị dân",
    coins: "xu",
    approval: "tín nhiệm"
  },
  share: {
    title: "chia sẻ thị trấn",
    sub: "Đăng ảnh ở bất cứ đâu hoặc tạo liên kết: người mở sẽ thấy thị trấn đang chạy đúng từ góc nhìn hiện tại và có thể chơi tiếp từ đây.",
    sharePicture: "Chia sẻ ảnh",
    savePicture: "Lưu ảnh",
    makeLink: "Tạo liên kết",
    making: "Đang tạo liên kết…",
    again: "Thử tạo lại liên kết",
    shareLink: "Chia sẻ liên kết",
    copyLink: "Sao chép liên kết",
    open: "Mở",
    noPicture: "Không thể tạo ảnh chụp",
    offered: {
      shared: () => "Đã chia sẻ",
      notShared: () => "Chưa chia sẻ",
      saved: (o) => `Đã lưu ảnh thành ${o.name}`,
      copied: () => "Đã sao chép liên kết",
      link: (o) => o.url
    } satisfies Wording<Offered>,
    failed: {
      unreachable: (f): string => (f.sending ? "Không kết nối được máy chủ để chia sẻ thị trấn" : "Không kết nối được máy chủ để mở thị trấn đó"),
      notFound: () => "Không tìm thấy thị trấn nào ở liên kết này (bản chia sẻ được giữ trong sáu tháng)",
      refused: (f) => `${f.sending ? "Không thể chia sẻ thị trấn" : "Không thể mở thị trấn đó"}: ${f.error ?? `máy chủ phản hồi ${f.status}`}`,
      unpacked: () => "Không thể đóng gói dữ liệu thị trấn"
    } satisfies Wording<ShareFailure>,
    notShared: "Không thể chia sẻ thị trấn",
    notOpened: "Không thể mở thị trấn đó"
  },
  visit: {
    shared: "thị trấn được chia sẻ",
    play: "Chơi tiếp từ đây",
    playTitle: "Tiếp quản thị trấn này: xây dựng, điều hành và tự động lưu trong trình duyệt này",
    yours: "Thị trấn đã thuộc về bạn và sẽ tự động lưu khi chơi",
    own: "Tự lập thị trấn riêng"
  },
  save: {
    notReady: "Chưa sẵn sàng",
    saved: "Đã lưu",
    exported: (name: string): string => `Đã xuất tệp ${name}`,
    title: (c: { readonly size: SizeId; readonly land: LandId; readonly year: number; readonly minutes: number }): string =>
      `đất ${sizes[c.size]}, ${lands[c.land].name} · năm ${c.year} · phút ${c.minutes}`,
    untitled: "một thị trấn",
    earlier: "bản lưu trước đó",
    loaded: (title: string): string => `Đã tải ${title}`,
    loadedAuto: (title: string): string => `Đã tải bản tự động lưu: ${title}`,
    trouble: {
      nothingSaved: (e): string => (e.auto ? "Chưa có bản tự động lưu" : "Chưa có bản lưu nào"),
      unreadable: () => "Không thể đọc tệp lưu",
      wrongVersion: (e): string => (e.older ? "Bản lưu này thuộc phiên bản cũ hơn của trò chơi" : "Bản lưu này thuộc phiên bản mới hơn của trò chơi"),
      rejected: (e) => `Bản lưu không tương thích với trò chơi: ${e.reason}`,
      storageFailed: (e) => `Không thể lưu: ${e.reason}`,
      unsaveable: (e) => `Không thể lưu thị trấn: ${e.reason}`
    } satisfies Wording<Trouble>
  },
  signup: {
    label: "Trò chơi mới từ Typeonce Games",
    moment: { lead: "Mùa xuân năm 3.", text: "Thị trấn đã vượt qua mùa đông đầu tiên." },
    headline: "Chơi sớm trò chơi tiếp theo của Typeonce",
    body: "Inkline Town được thực hiện bởi Typeonce Games. Để lại email để nhận trò chơi miễn phí kế tiếp ngay ngày ra mắt.",
    email: "Địa chỉ email",
    placeholder: "ban@example.com",
    submit: "Nhận tin game mới",
    keep: "Chơi tiếp",
    outcome: {
      ok: "Hãy kiểm tra hộp thư để xác nhận.",
      invalid_email: "Địa chỉ email có vẻ không hợp lệ.",
      rate_limited: "Thử quá nhiều lần. Vui lòng đợi một phút rồi thử lại.",
      unavailable: "Không gửi được lúc này. Vui lòng thử lại."
    }
  },
  loading: "đang vẽ thị trấn…",
  fatal: {
    start: (why: string): string => `Không thể khởi chạy thị trấn: ${why}`,
    frame: (delta: number): string => `Bước thời gian khung hình không hợp lệ: ${delta}`,
    stopped: "Thị trấn đã dừng do lỗi hệ thống.",
    loop: (field: string): string => `Tùy chọn vòng lặp cố định không hợp lệ: ${field}`
  }
}
