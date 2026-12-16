import { createReadStream } from 'node:fs';
import { chromium } from 'playwright-core';

const syntheticFiles = {
  'notes.txt': 'Synthetic browser lab note.',
  'offer.txt': 'Synthetic offer.',
  'one.txt': 'One',
  'two.txt': 'Two',
  'inventory.csv': 'sku,qty\nA1,3\n',
};

export async function launchBrowser() {
  return chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome',
    executablePath: process.env.CHROME_PATH || undefined,
    headless: true,
  });
}

export async function browserCase(browser, origin, scenario) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 850 }, reducedMotion: 'reduce', acceptDownloads: true });
  let active;
  let pendingDialog;
  let downloaded;
  let calls = 0;
  const downloads = new Set();

  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    const allowedPath = url.pathname === scenario.path || url.pathname === scenario.path + '/receipt'
      || url.pathname.startsWith('/fixture/') || url.pathname.startsWith('/_next/');
    return url.origin === origin && allowedPath ? route.continue() : route.abort();
  });
  context.on('page', page => {
    active = page;
    page.setDefaultTimeout(4500);
    page.on('dialog', dialog => { pendingDialog = dialog; });
    page.on('download', download => {
      const task = (async () => {
        const name = download.suggestedFilename();
        if (!['inventory.csv', 'receipt.json'].includes(name)) return;
        const file = await download.path();
        let content = '';
        for await (const chunk of createReadStream(file, { encoding: 'utf8', end: 10000 })) content += chunk;
        downloaded = { name, content };
      })().catch(() => undefined);
      downloads.add(task);
      void task.finally(() => downloads.delete(task));
    });
  });
  try {
    active = await context.newPage();
    const response = await active.goto(origin + scenario.path);
    if (response?.status() !== 200 || new URL(active.url()).pathname !== scenario.path) {
      throw new Error('Case route did not open. Check the benchmark origin.');
    }
  } catch (error) {
    await context.close();
    throw error;
  }

  function locate(target) {
    if (!target || typeof target !== 'object') throw new Error('A target is required.');
    const frame = active.frames()[target.frame ?? 0];
    if (!frame) throw new Error('Frame not found. Call observe.');
    const scope = target.within ? frame.locator(target.within) : frame;
    let locator;
    if (target.role) locator = scope.getByRole(target.role, { name: target.name, exact: true });
    else if (target.label) locator = scope.getByLabel(target.label, { exact: true });
    else if (target.text) locator = scope.getByText(target.text, { exact: true });
    else if (target.selector) locator = scope.locator(target.selector);
    else throw new Error('Target needs a role, label, text or selector.');
    return target.nth === undefined ? locator : locator.nth(target.nth);
  }

  function files(names) {
    if (!Array.isArray(names) || !names.length || names.length > 3) throw new Error('Choose one to three synthetic fixtures.');
    return names.map(name => {
      if (!Object.hasOwn(syntheticFiles, name)) throw new Error('Unknown synthetic file.');
      return { name, mimeType: name.endsWith('.csv') ? 'text/csv' : 'text/plain', buffer: Buffer.from(syntheticFiles[name]) };
    });
  }

  async function observe() {
    if (pendingDialog) return { dialog: pendingDialog.type(), message: pendingDialog.message() };
    await Promise.allSettled(downloads);
    const frames = await Promise.all(active.frames().map(async (frame, index) => ({
      index,
      title: index === 0 ? 'Main page' : await frame.frameElement().then(element => element.getAttribute('title')),
      tree: (await frame.locator('body').ariaSnapshot({ timeout: 4500 })).slice(0, 9500),
    })));
    return { page: active.url(), tabs: context.pages().map(page => page.url()), frames, download: downloaded };
  }

  async function perform(args) {
    const { kind, target, destination, value, x = 0, y = 0, width = 390, height = 844, tab } = args;
    if (pendingDialog && !['dialogAccept', 'dialogDismiss'].includes(kind)) throw new Error('Handle the open browser dialog first.');
    switch (kind) {
      case 'dialogAccept':
      case 'dialogDismiss': {
        if (!pendingDialog) throw new Error('No browser dialog is open.');
        const dialog = pendingDialog;
        pendingDialog = undefined;
        await (kind === 'dialogAccept' ? dialog.accept(value) : dialog.dismiss());
        break;
      }
      case 'reload': await active.reload(); break;
      case 'back': await active.goBack(); break;
      case 'resize':
        if (!Number.isInteger(width) || width < 320 || width > 1600 || !Number.isInteger(height) || height < 480 || height > 1200) throw new Error('Unsupported viewport.');
        await active.setViewportSize({ width, height });
        break;
      case 'switchTab':
        if (!context.pages()[tab]) throw new Error('Tab does not exist.');
        active = context.pages()[tab];
        break;
      case 'press':
        if (!value) throw new Error('A key is required.');
        if (/^(?=.*(?:Control|Meta|Shift))(?=.*(?:[+][cvx]$|[+]Insert$))/i.test(value)) throw new Error('Use the dedicated clipboard fixture action.');
        await (target ? locate(target).press(value) : active.keyboard.press(value));
        break;
      case 'click':
      case 'doubleClick':
      case 'rightClick': {
        const page = active;
        const element = locate(target);
        if (kind === 'click' && await element.getAttribute('target') === '_blank') {
          const [popup] = await Promise.all([page.waitForEvent('popup'), element.click()]);
          await popup.waitForLoadState('domcontentloaded');
          active = popup;
          break;
        }
        let opened;
        const interruption = new Promise(resolve => { opened = () => resolve(); page.once('dialog', opened); });
        try {
          await Promise.race([interruption, kind === 'doubleClick' ? element.dblclick() : element.click({ button: kind === 'rightClick' ? 'right' : 'left' })]);
        } finally {
          page.off('dialog', opened);
        }
        break;
      }
      case 'hover': await locate(target).hover(); break;
      case 'fill': await locate(target).fill(value ?? ''); break;
      case 'select': await locate(target).selectOption(value); break;
      case 'check': await locate(target).check(); break;
      case 'uncheck': await locate(target).uncheck(); break;
      case 'drag': await locate(target).dragTo(locate(destination)); break;
      case 'scroll':
        if (![x, y].every(number => Number.isInteger(number) && Math.abs(number) <= 6000)) throw new Error('Unsupported scroll distance.');
        if (target) await locate(target).hover();
        await active.mouse.wheel(x, y);
        break;
      case 'upload': await locate(target).setInputFiles(files(args.files)); break;
      case 'dropFiles': {
        const fixtureFiles = files(args.files).map(file => ({ name: file.name, mimeType: file.mimeType, text: file.buffer.toString() }));
        const dataTransfer = await active.evaluateHandle(entries => {
          const transfer = new DataTransfer();
          for (const entry of entries) transfer.items.add(new File([entry.text], entry.name, { type: entry.mimeType }));
          return transfer;
        }, fixtureFiles);
        try { await locate(target).dispatchEvent('drop', { dataTransfer }); }
        finally { await dataTransfer.dispose(); }
        break;
      }
      case 'pasteClipboard': {
        if (scenario.id !== 'copy-clipboard') throw new Error('Clipboard fixture is not active.');
        try { await active.locator('.bal-fixture').getByText('已复制', { exact: true }).waitFor({ timeout: 1200 }); }
        catch { throw new Error('Copy the synthetic fixture value before pasting.'); }
        await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
        const content = await active.evaluate(async expected => {
          const clipboard = await navigator.clipboard.readText();
          return clipboard === expected ? clipboard : null;
        }, scenario.expected);
        if (content === null) throw new Error('Clipboard no longer contains the synthetic fixture value.');
        await locate(target).fill(content);
        break;
      }
      default: throw new Error('Unsupported browser action.');
    }
    return pendingDialog ? { dialog: pendingDialog.type(), message: pendingDialog.message() } : { page: active.url(), tabs: context.pages().length };
  }

  return {
    async tool(name, args = {}) {
      calls++;
      try {
        if (name === 'screenshot') {
          if (pendingDialog) throw new Error('Handle the open browser dialog first.');
          const image = await active.screenshot({ type: 'jpeg', quality: 76, timeout: 4500 });
          return { content: [{ type: 'image', mimeType: 'image/jpeg', data: image.toString('base64') }] };
        }
        if (!['observe', 'action'].includes(name)) throw new Error('Unknown browser tool.');
        return { content: [{ type: 'text', text: JSON.stringify(name === 'observe' ? await observe() : await perform(args)) }] };
      } catch (error) {
        return { isError: true, content: [{ type: 'text', text: error.message.split('\n')[0] }] };
      }
    },
    async result() {
      let actual = '';
      const receipts = [];
      for (const page of context.pages()) {
        if (pendingDialog || page.isClosed()) continue;
        const expectedPage = [scenario.path, scenario.path + '/receipt'].includes(new URL(page.url()).pathname);
        if (!expectedPage || new URL(page.url()).origin !== origin) continue;
        const result = page.locator('[data-case-result][data-case-id="' + scenario.id + '"]');
        if (!await result.count()) continue;
        receipts.push(result.and(page.locator('[data-case-result=passed]')));
        actual = await result.textContent({ timeout: 1000 });
      }
      const checks = await Promise.all(receipts.map(async passed => {
        try { return await passed.textContent({ timeout: 1200 }) === scenario.expected; }
        catch { return false; }
      }));
      if (checks.some(Boolean)) return { passed: true, actual: scenario.expected, calls };
      return { passed: false, actual, calls };
    },
    close: () => context.close(),
  };
}
