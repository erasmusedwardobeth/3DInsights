import type { CourseDraft } from "./courseDrafts";

export async function getModelFromDB(modelUrl: string): Promise<Blob | null> {
  const db = await openDatabase();
  const tx = db.transaction("models", "readonly");
  const request = tx.objectStore("models").get(modelUrl);

  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve((request.result as Blob | undefined) ?? null);
    request.onerror = () => reject(request.error);
  });
}

export async function saveModelToDB(modelUrl: string, modelBlob: Blob): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction("models", "readwrite");
  tx.objectStore("models").put(modelBlob, modelUrl);

  return transactionResult(tx);
}

export async function getCourseDraft(courseId: string): Promise<CourseDraft | null> {
  const db = await openDatabase();
  const tx = db.transaction("courseDrafts", "readonly");
  const request = tx.objectStore("courseDrafts").get(courseId);

  return new Promise((resolve, reject) => {
    request.onsuccess = () =>
      resolve((request.result as CourseDraft | undefined) ?? null);
    request.onerror = () => reject(request.error);
  });
}

export async function saveCourseDraft(draft: CourseDraft): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction("courseDrafts", "readwrite");
  tx.objectStore("courseDrafts").put(draft, draft.courseId);
  return transactionResult(tx);
}

export async function deleteCourseDraft(courseId: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction("courseDrafts", "readwrite");
  tx.objectStore("courseDrafts").delete(courseId);
  return transactionResult(tx);
}

function transactionResult(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
  });
}

async function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    throw new Error("This browser doesn't support IndexedDB");
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open("3DModelDB", 2);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("models")) {
        db.createObjectStore("models");
      }
      if (!db.objectStoreNames.contains("courseDrafts")) {
        db.createObjectStore("courseDrafts");
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(new Error("IndexedDB upgrade is blocked by another open tab"));
  });
}
