import { expect, test } from '@playwright/test'
import { lastCopied, recordClipboard } from './clipboard'

for (const width of [360, 1280]) {
  test(`copy labels stay centered before and after copying at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await recordClipboard(page)
    await page.goto('examples/')
    const buttons = page.locator('.string-example [data-string-copy]')
    await expect(buttons).toHaveCount(6)
    await page.evaluate(() => document.fonts.ready)
    for (const button of await buttons.all()) {
      const offset = await button.evaluate(el => {
        const box = el.getBoundingClientRect()
        const text = document.createRange()
        text.selectNodeContents(el.querySelector('span')!)
        const label = text.getBoundingClientRect()
        return Math.abs(label.top + label.height / 2 - box.top - box.height / 2)
      })
      expect(offset).toBeLessThan(2)
      await expect(button).toHaveCSS('align-items', 'center')
    }
    const first = buttons.first()
    const before = await first.boundingBox()
    await first.click()
    await expect(first).toHaveAttribute('data-string-copy-state', 'copied')
    expect(await lastCopied(page)).toBe('primary-button-hover')
    await expect(first.locator(':scope > span')).toBeHidden()
    expect(await first.evaluate(el => getComputedStyle(el, '::after').visibility)).toBe('visible')
    expect((await first.boundingBox())!.width).toBe(before!.width)
    await expect(first.locator(':scope > span')).toBeVisible()
  })
}
