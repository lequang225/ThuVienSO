import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../uploads');

const driver = process.env.STORAGE_DRIVER || 'local';

async function ensureUploadDir() {
  await fs.mkdir(uploadDir, { recursive: true });
}

export async function saveFile({ buffer, originalName }) {
  const ext = path.extname(originalName).toLowerCase() || '.pdf';
  const key = `${crypto.randomUUID()}${ext}`;

  if (driver === 'local') {
    await ensureUploadDir();
    const fullPath = path.join(uploadDir, key);
    await fs.writeFile(fullPath, buffer);
    return { key, size: buffer.length };
  }

  throw new Error(`Chưa hỗ trợ driver: ${driver}`);
}

export async function getReadTarget(key) {
  if (driver === 'local') {
    const safeName = path.basename(key);
    const fullPath = path.join(uploadDir, safeName);
    await fs.access(fullPath);
    return { type: 'file', path: fullPath };
  }

  throw new Error(`Chưa hỗ trợ driver: ${driver}`);
}

export async function deleteFile(key) {
  if (driver === 'local') {
    const safeName = path.basename(key);
    const fullPath = path.join(uploadDir, safeName);
    await fs.rm(fullPath, { force: true });
    return;
  }

  throw new Error(`Chưa hỗ trợ driver: ${driver}`);
}