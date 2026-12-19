/**
 * Share, the guide, save, load, new town, and the language: a row of icons
 * in the bottom right (folded into one menu on a phone). Founding or loading
 * replaces the town, so each asks first.
 */
import type { Catalog } from "../../i18n/index.ts"
import type { Interaction, Stats } from "../../view/contracts.ts"
import type { IconName } from "../../view/icons.ts"
import type { Controls, Fold } from "./controls.ts"
import { createCreditCorner } from "./brand/credit.ts"
import { el } from "./kit/dom.ts"
import { iconEl } from "./kit/icons.ts"

export const createSystemMenu = (
  t: Catalog,
  ui: Interaction,
  persistence: () => {
    readonly save: () => string | null
    readonly load: () => { readonly said: string }
    readonly exportFile: () =>
      | { readonly ok: true; readonly name: string; readonly content: string; readonly said: string }
      | { readonly ok: false; readonly said: string }
    readonly importFile: (text: string) => { readonly loaded: boolean; readonly said: string }
  },
  resetCamera: () => void,
  fold: () => Fold | null,
  controls: Pick<Controls, "toast" | "confirmLeave" | "openCharter" | "openShare" | "openLanguage" | "setFold">
) => {
  const said = t.page.system
  const system = el("div", "system")
  const downloadFile = (name: string, content: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: "application/json" }))
    const link = document.createElement("a")
    link.href = url
    link.download = name
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const pickSaveFile = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json,application/json"
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      void file.text().then((text) => controls.toast(persistence().importFile(text).said))
    }
    input.click()
  }
  const action = (name: IconName, words: { readonly label: string; readonly tip: string }, run: (button: HTMLElement) => void) => {
    const button = el("button", name === "share" ? "labelled" : "")
    button.title = words.tip
    button.append(iconEl(name), document.createTextNode(words.label))
    button.onclick = () => run(button)
    system.append(button)
  }
  action("share", said.share, () => controls.openShare())
  // The guide, on or off (it is on for a new mayor).
  const guideButton = el("button", "guide-toggle")
  guideButton.title = said.guide.tip
  guideButton.append(iconEl("hint"), document.createTextNode(said.guide.label))
  let guideOff = false
  guideButton.onclick = () => ui.guide.push({ type: guideOff ? "on" : "off" })
  system.append(guideButton)
  action("save", said.save, () => controls.toast(persistence().save() ?? t.page.save.saved))
  action("load", said.load, () => controls.confirmLeave(said.leave.load, () => controls.toast(persistence().load().said)))
  action("download", said.exportFile, () => {
    const exported = persistence().exportFile()
    if (exported.ok) downloadFile(exported.name, exported.content)
    controls.toast(exported.said)
  })
  action("upload", said.importFile, () => controls.confirmLeave(said.leave.importFile, pickSaveFile))
  action("newTown", said.newTown, () => controls.confirmLeave(said.leave.newTown, () => controls.openCharter(true)))
  action("language", said.language, (button) => controls.openLanguage(button))
  // A phone has no camera bar: this puts the camera back.
  action("view", said.recentre, resetCamera)
  system.lastElementChild!.classList.add("phone-only")
  // The maker's credit rides just above the bar, wherever the bar goes.
  system.append(createCreditCorner(t))
  // A choice from the menu folds it.
  system.addEventListener("click", () => {
    if (fold() === "more") controls.setFold(null)
  })
  return {
    element: system,
    update: (s: Stats) => {
      guideOff = s.guide.off
      guideButton.classList.toggle("on", !s.guide.off)
      guideButton.title = s.guide.off ? said.guide.turnOn : said.guide.turnOff
    }
  }
}
