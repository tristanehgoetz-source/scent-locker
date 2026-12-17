import { type Data, validate } from "./model";
let db: IDBDatabase,
  rev = 0;
const name = "ScentLocker:" + new URL("./", location.href).pathname;
export function openLocker(seed: () => Data) {
  return new Promise<Data>((resolve, reject) => {
    const req = indexedDB.open(name, 1);
    req.onupgradeneeded = (e) => {
      if (e.oldVersion === 0) req.result.createObjectStore("state");
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(Error("Close other tabs before upgrading."));
    req.onsuccess = () => {
      db = req.result;
      db.onversionchange = () => db.close();
      const tx = db.transaction("state", "readwrite"),
        store = tx.objectStore("state"),
        read = store.get("locker");
      let data: Data;
      read.onsuccess = () => {
        try {
          if (read.result === undefined) {
            data = seed();
            rev = 1;
            store.add({ rev, data }, "locker");
          } else {
            data = validate(read.result.data);
            rev = read.result.rev;
          }
        } catch (err) {
          tx.abort();
          reject(err);
        }
      };
      tx.oncomplete = () => resolve(data);
      tx.onabort = () => reject(tx.error);
    };
  });
}
export async function commit(data: Data) {
  const checked = validate(data);
  return new Promise<Data>((resolve, reject) => {
    const tx = db.transaction("state", "readwrite"),
      store = tx.objectStore("state"),
      read = store.get("locker");
    read.onsuccess = () => {
      if (read.result?.rev !== rev) {
        tx.abort();
        reject(Error("Another tab saved changes. Reload before editing."));
        return;
      }
      store.put({ rev: rev + 1, data: checked }, "locker");
    };
    tx.oncomplete = () => {
      rev++;
      resolve(checked);
    };
    tx.onabort = () => reject(Error("Save failed. Check available storage."));
  });
}
