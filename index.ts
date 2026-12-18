/**
 * Danh mục bản dịch tiếng Việt cho Inkline Town, kiểm tra kiểu trực tiếp
 * theo cấu trúc `Catalog` của tiếng Anh.
 */
import type { Catalog } from "../en/index.ts"
import { and, grouping, or, signed } from "./grammar.ts"
import { guide } from "./guide.ts"
import { names } from "./nouns.ts"
import { page } from "./page.ts"
import { amount, chronicle, cost, ended, lock, needsRank, notice, salvage } from "./said.ts"
import { commands, mapViews, toolbar } from "./tools.ts"
import { view } from "./view.ts"

export const vi = {
  locale: "vi",
  format: { signed, grouping, and, or },
  ...names,
  cost,
  salvage,
  amount,
  chronicle,
  ended,
  notice,
  lock,
  needsRank,
  commands,
  toolbar,
  mapViews,
  guide,
  view,
  page
} satisfies Catalog
