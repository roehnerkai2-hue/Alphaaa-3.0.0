import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const UPLOADS_APK_DIR = path.join(ROOT_DIR, 'uploads', 'apk');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const APK_TARGETS = ['netffly', 'scanner', 'tablet', 'handy', 'watch'] as const;
type ApkTargetKey = (typeof APK_TARGETS)[number];

interface ApkMeta {
  version?: string;
  builtAt?: string;
  sizeBytes?: number;
  sha256?: string;
}

const releaseSubscribers = new Set<string>();

// Pure-Node ZIP builder (for Netlify-ready dist/ Web-Build ZIP download without extra dependencies)
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function collectFilesRecursive(dir: string, baseDir = dir): Array<{ relPath: string; absPath: string }> {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: Array<{ relPath: string; absPath: string }> = [];
  for (const entry of entries) {
    const absPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(absPath, baseDir));
    } else if (entry.isFile()) {
      const relPath = path.relative(baseDir, absPath).split(path.sep).join('/');
      results.push({ relPath, absPath });
    }
  }
  return results;
}

function buildZipBuffer(sourceDir: string): Buffer {
  const files = collectFilesRecursive(sourceDir);
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const rawData = fs.readFileSync(file.absPath);
    const compressed = zlib.deflateRawSync(rawData, { level: 6 });
    const crc = crc32(rawData);
    const nameBuf = Buffer.from(file.relPath, 'utf8');

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(rawData.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(rawData.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(files.length, 8);
  endRecord.writeUInt16LE(files.length, 10);
  endRecord.writeUInt32LE(centralDir.length, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, endRecord]);
}

function getApkStatusMap() {
  const result: Record<
    ApkTargetKey,
    {
      available: boolean;
      downloadUrl: string | null;
      version?: string;
      builtAt?: string;
      sizeBytes?: number;
    }
  > = {
    netffly: { available: false, downloadUrl: null },
    scanner: { available: false, downloadUrl: null },
    tablet: { available: false, downloadUrl: null },
    handy: { available: false, downloadUrl: null },
    watch: { available: false, downloadUrl: null },
  };

  for (const key of APK_TARGETS) {
    const apkPath = path.join(UPLOADS_APK_DIR, `${key}.apk`);
    const metaPath = path.join(UPLOADS_APK_DIR, `${key}.meta.json`);
    if (fs.existsSync(apkPath)) {
      const stat = fs.statSync(apkPath);
      let meta: ApkMeta = {};
      if (fs.existsSync(metaPath)) {
        try {
          meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as ApkMeta;
        } catch {
          meta = {};
        }
      }
      result[key] = {
        available: true,
        downloadUrl: `/downloads/${key}.apk`,
        version: meta.version || '2.0.0-alpha',
        builtAt: meta.builtAt || stat.mtime.toISOString(),
        sizeBytes: stat.size,
      };
    }
  }

  return result;
}

function getWebBuildInfo() {
  const indexFile = path.join(DIST_DIR, 'index.html');
  const exists = fs.existsSync(indexFile);
  if (!exists) {
    return {
      available: false,
      downloadUrl: '/api/web-build/download',
      fileCount: 0,
      totalBytes: 0,
      builtAt: null as string | null,
    };
  }
  const files = collectFilesRecursive(DIST_DIR);
  let totalBytes = 0;
  for (const f of files) {
    try {
      totalBytes += fs.statSync(f.absPath).size;
    } catch {
      // ignore
    }
  }
  const stat = fs.statSync(indexFile);
  return {
    available: true,
    downloadUrl: '/api/web-build/download',
    fileCount: files.length,
    totalBytes,
    builtAt: stat.mtime.toISOString(),
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, server: '$coolZz.HooD', time: Date.now() });
  });

  app.get('/api/apks/status', (_req: Request, res: Response) => {
    res.json({
      ...getApkStatusMap(),
      webBuild: getWebBuildInfo(),
    });
  });

  app.get('/api/web-build/status', (_req: Request, res: Response) => {
    res.json(getWebBuildInfo());
  });

  app.get('/api/web-build/download', async (_req: Request, res: Response) => {
    try {
      if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
        const { build } = await import('vite');
        await build({ root: ROOT_DIR, logLevel: 'silent' });
      }
      if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
        res.status(404).json({ error: 'Web-Build (dist/) ist noch nicht verfügbar.' });
        return;
      }
      const zipBuf = buildZipBuffer(DIST_DIR);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="coolzz-hood-web-build-dist.zip"'
      );
      res.setHeader('Content-Length', String(zipBuf.length));
      res.send(zipBuf);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Web-Build konnte nicht erstellt werden.',
      });
    }
  });

  app.post('/api/web-build/rebuild', async (_req: Request, res: Response) => {
    try {
      const { build } = await import('vite');
      await build({ root: ROOT_DIR, logLevel: 'silent' });
      res.json({ ok: true, webBuild: getWebBuildInfo() });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Web-Build fehlgeschlagen.',
      });
    }
  });

  app.post('/api/release-notify', (req: Request, res: Response) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Bitte eine gültige E-Mail-Adresse angeben.' });
      return;
    }
    releaseSubscribers.add(email);
    res.json({ ok: true, email });
  });

  if (fs.existsSync(UPLOADS_APK_DIR)) {
    app.use('/downloads', express.static(UPLOADS_APK_DIR));
  }
  if (fs.existsSync(PUBLIC_DIR)) {
    app.use(express.static(PUBLIC_DIR));
  }

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: ROOT_DIR,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`$coolZz.HooD server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
