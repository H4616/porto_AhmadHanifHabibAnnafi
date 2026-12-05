import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import path from 'node:path';

/**
 * Creates an atomic JSON file storage service with per-file serialized write queues.
 */
export function createStorageService(storageDir) {
  const queues = new Map();

  function resolvePath(fileName) {
    const safeName = path.basename(fileName);
    return path.join(storageDir, safeName);
  }

  function enqueue(fileName, task) {
    const previous = queues.get(fileName) ?? Promise.resolve();
    const run = previous.then(task, task);
    queues.set(
      fileName,
      run.catch(() => {})
    );
    return run;
  }

  async function readFileOrDefault(filePath, defaultValue) {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      if (!raw.trim()) {
        return structuredClone(defaultValue);
      }
      return JSON.parse(raw);
    } catch (err) {
      if (err?.code === 'ENOENT' || err?.code === 'ENOTDIR') {
        return structuredClone(defaultValue);
      }
      throw err;
    }
  }

  async function writeAtomic(filePath, data) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tempPath = path.join(
      path.dirname(filePath),
      `.${path.basename(filePath)}.${process.pid}.${randomUUID()}.tmp`
    );
    const serialized = `${JSON.stringify(data, null, 2)}\n`;

    try {
      await fs.writeFile(tempPath, serialized, 'utf8');
      await fs.rename(tempPath, filePath);
    } catch (err) {
      await fs.rm(tempPath, { force: true }).catch(() => {});
      throw err;
    }
  }

  return {
    getStorageDir() {
      return storageDir;
    },

    async isReady() {
      try {
        await fs.mkdir(storageDir, { recursive: true });
        await fs.access(storageDir, fsConstants.R_OK | fsConstants.W_OK);
        return true;
      } catch {
        return false;
      }
    },

    readJson(fileName, defaultValue) {
      const filePath = resolvePath(fileName);
      return enqueue(fileName, () => readFileOrDefault(filePath, defaultValue));
    },

    updateJson(fileName, defaultValue, updater) {
      const filePath = resolvePath(fileName);
      return enqueue(fileName, async () => {
        const current = await readFileOrDefault(filePath, defaultValue);
        const updated = await updater(current);
        await writeAtomic(filePath, updated);
        return updated;
      });
    },
  };
}
