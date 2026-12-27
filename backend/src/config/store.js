const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'local-db.json');

let writeQueue = Promise.resolve();

function readAll() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writeAll(obj) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_FILE);
}

function match(doc, filter = {}) {
  return Object.entries(filter || {}).every(([key, cond]) => {
    const val = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), doc);
    if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
      if ('$in' in cond && !cond.$in.includes(val)) return false;
      if ('$ne' in cond && val === cond.$ne) return false;
      if ('$regex' in cond) {
        const re = new RegExp(cond.$regex, cond.$options || '');
        if (!re.test(String(val ?? ''))) return false;
      }
      return true;
    }
    return JSON.stringify(val) === JSON.stringify(cond);
  });
}

function sortDocs(docs, spec = {}) {
  const entries = Object.entries(spec);
  if (!entries.length) return docs;
  return docs.slice().sort((a, b) => {
    for (const [key, dir] of entries) {
      const av = a[key] ?? 0;
      const bv = b[key] ?? 0;
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
    }
    return 0;
  });
}

function makeId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}

function fileCollection(name) {
  const list = () => {
    const all = readAll();
    if (!Array.isArray(all[name])) all[name] = [];
    return all;
  };
  return {
    async find(filter = {}, options = {}) {
      return sortDocs(list()[name].filter((d) => match(d, filter)), options.sort);
    },
    async findOne(filter = {}) {
      return list()[name].find((d) => match(d, filter)) || null;
    },
    async countDocuments(filter = {}) {
      return list()[name].filter((d) => match(d, filter)).length;
    },
    async insertOne(doc) {
      const insertedId = doc._id || makeId();
      const record = { ...doc, _id: insertedId };
      writeQueue = writeQueue.then(() => {
        const all = list();
        all[name].push(record);
        writeAll(all);
      });
      await writeQueue;
      return { insertedId, acknowledged: true };
    },
    async updateOne(filter = {}, update = {}, options = {}) {
      let matchedCount = 0;
      let modifiedCount = 0;
      let upsertedId = null;
      writeQueue = writeQueue.then(() => {
        const all = list();
        const idx = all[name].findIndex((d) => match(d, filter));
        if (idx >= 0) {
          matchedCount = 1;
          const cur = all[name][idx];
          const next = update.$set
            ? { ...cur, ...update.$set }
            : Object.keys(update).some((k) => k.startsWith('$'))
              ? cur
              : { ...cur, ...update };
          for (const k of Object.keys(update.$unset || {})) delete next[k];
          all[name][idx] = { ...next, _id: cur._id };
          modifiedCount = 1;
        } else if (options.upsert) {
          upsertedId = filter._id || makeId();
          const base = update.$set ? { ...filter, ...update.$set } : { ...filter, ...update };
          all[name].push({ ...base, _id: upsertedId });
        }
        writeAll(all);
      });
      await writeQueue;
      return { matchedCount, modifiedCount, upsertedId, acknowledged: true };
    },
    async deleteOne(filter = {}) {
      let deletedCount = 0;
      writeQueue = writeQueue.then(() => {
        const all = list();
        const idx = all[name].findIndex((d) => match(d, filter));
        if (idx >= 0) {
          all[name].splice(idx, 1);
          deletedCount = 1;
          writeAll(all);
        }
      });
      await writeQueue;
      return { deletedCount, acknowledged: true };
    },
  };
}

module.exports = { fileCollection };
