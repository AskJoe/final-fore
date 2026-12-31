import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { StorageError } from '../store';
import { orderPdfMarkup, type PrintOrder } from './print-markup';
import { withRadioGenre } from './radio-display';

export { orderPdfMarkup } from './print-markup';

export const ORDER_PDF_VERSION = 'ffm-media-order-v15';

let rendering = false;
export async function renderOrderPdf(doc: PrintOrder, markets: Readonly<Record<string, string>>, clientOrder = false, draft = false, draftLabel?:string) {
  if (rendering) throw new StorageError('Another order PDF is being prepared. Try again shortly.');
  rendering = true;
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
  try {
    const logo = await readFile(path.join(process.cwd(), 'public/brand/media-order-logo.png'));
    browser = await chromium.launch({ headless: true, timeout: 15_000 });
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.route('**/*', route => route.abort());
    const printable = clientOrder ? {...doc, lines:doc.lines.map(withRadioGenre)} : doc;
    await page.setContent(orderPdfMarkup(printable, 'data:image/png;base64,' + logo.toString('base64'), markets, draft, clientOrder, draftLabel), { timeout: 12_000 });
    // Austin V1 uses a 90% Letter print scale. Longer orders flow to additional pages.
    const isClientSheet = clientOrder && (await page.locator('footer .due').count()) > 0;
    const scale = isClientSheet ? 0.9 : 1;
    if (isClientSheet) {
      await page.emulateMedia({media:'print'});
      // Measure at the effective Letter content width, including the print scale.
      await page.setViewportSize({width:Math.floor((612-64)*4/3/scale),height:Math.floor((792-42)*4/3/scale)});
      await page.evaluate(() => {
        if (document.body.getBoundingClientRect().height > innerHeight - 4) {
          document.body.classList.add('compact');
        }
      });
    }
    const controller = new AbortController();
    try {
      return await Promise.race([
        page.pdf({ scale, preferCSSPageSize: true, printBackground: true, tagged: true }),
        delay(20_000, undefined, { signal:controller.signal, ref:false }).then(() => {
          throw new Error('PDF render timed out.');
        }),
      ]);
    } finally {
      controller.abort();
    }
  } catch {
    throw new StorageError(draftLabel?'The proposed order PDF could not be prepared. Try again.':'The order PDF could not be prepared. Your saved order is available to retry.');
  } finally {
    await browser?.close().catch(() => undefined);
    rendering = false;
  }
}
