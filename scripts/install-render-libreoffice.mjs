import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const archive = fileURLToPath(new URL('../vendor/render/libreoffice-bookworm-amd64.tar.xz', import.meta.url));
const archiveSha256 = '4d41abbd38f909f6fbaa906e874e93b29fa171460bbd7bf2e7c9ae5a9ef7e85e';
const output = fileURLToPath(new URL('../.render/', import.meta.url));

async function install() {
  if (process.platform !== 'linux' || process.arch !== 'x64') {
    throw new Error('The Render workbook preview requires an x86-64 Linux build host.');
  }
  console.log('Preparing the bundled LibreOffice runtime.');
  await mkdir(output, { recursive: true });
  const working = await mkdtemp(join(output, 'libreoffice-build-'));
  try {
    const digest = createHash('sha256');
    for await (const chunk of createReadStream(archive)) digest.update(chunk);
    if (digest.digest('hex') !== archiveSha256) throw new Error('The bundled LibreOffice checksum did not match.');

    const bundle = join(working, 'bundle');
    await mkdir(bundle);
    await execute('tar', ['-xJf', archive, '-C', bundle]);

    const sample = join(working, 'preview-check.csv');
    await writeFile(sample, 'Market,Rate\nAustin,42\n');
    const result = await execute(join(bundle, 'soffice'), [
      '-env:UserInstallation=' + pathToFileURL(join(working, 'profile')).href, '--headless',
      '--convert-to', 'pdf:calc_pdf_Export', '--outdir', working, sample,
    ], { timeout: 20_000 });
    const pdf = await readFile(join(working, 'preview-check.pdf')).catch(() => null);
    if (pdf?.subarray(0, 5).toString() !== '%PDF-') {
      throw new Error('LibreOffice did not generate a preview during the build. ' + result.stderr.trim());
    }
    const destination = join(output, 'libreoffice');
    await rm(destination, { recursive: true, force: true });
    await rename(bundle, destination);
    console.log('LibreOffice converted the build sample to PDF successfully.');
  } finally {
    await rm(working, { recursive: true, force: true });
  }
}

if (process.env.RENDER === 'true' && !process.env.FINAL_FORE_SOFFICE_PATH) {
  try {
    await install();
  } catch (error) {
    console.error(error.stderr || error.message);
    process.exitCode = 1;
  }
}
