export type SavedFigureOrientation = "height" | "length";

export type SavedFigureImagePreset = {
  image: Blob;
  width: number;
  height: number;
  measurementCM: number;
  crop: {
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
  mirrored: boolean;
  scaleAxis: "x" | "y";
  transparency: number;
};

export type SavedFigurePreset = {
  id: string;
  name: string;
  heightName?: string;
  lengthName?: string;
  height?: SavedFigureImagePreset;
  length?: SavedFigureImagePreset;
  savedAt: number;
};

const DATABASE_NAME = "comp-app-figure-library";
const DATABASE_VERSION = 2;
const STORE_NAME = "figures";

function isCrop(value: unknown): value is SavedFigureImagePreset["crop"] {
  if (typeof value !== "object" || value === null) return false;
  const crop = value as Record<string, unknown>;
  return ["left", "right", "top", "bottom"]
    .every((edge) => typeof crop[edge] === "number" && Number.isFinite(crop[edge]));
}

function isSavedImagePreset(value: unknown): value is SavedFigureImagePreset {
  if (typeof value !== "object" || value === null) return false;
  const preset = value as Record<string, unknown>;
  return preset.image instanceof Blob
    && typeof preset.width === "number"
    && Number.isFinite(preset.width)
    && typeof preset.height === "number"
    && Number.isFinite(preset.height)
    && typeof preset.measurementCM === "number"
    && Number.isFinite(preset.measurementCM)
    && isCrop(preset.crop)
    && typeof preset.mirrored === "boolean"
    && (preset.scaleAxis === "x" || preset.scaleAxis === "y")
    && typeof preset.transparency === "number"
    && Number.isFinite(preset.transparency);
}

function normalizeSavedFigure(value: unknown): SavedFigurePreset {
  if (typeof value !== "object" || value === null) {
    throw new Error("The browser figure library contains an invalid entry.");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string"
    || typeof record.name !== "string"
    || typeof record.savedAt !== "number"
    || !Number.isFinite(record.savedAt)
  ) {
    throw new Error("The browser figure library contains an invalid entry.");
  }

  if (isSavedImagePreset(record.height) && isSavedImagePreset(record.length)) {
    return {
      id: record.id,
      name: record.name,
      heightName: typeof record.heightName === "string" ? record.heightName : record.name,
      lengthName: typeof record.lengthName === "string" ? record.lengthName : record.name,
      height: record.height,
      length: record.length,
      savedAt: record.savedAt,
    };
  }

  const orientation = record.orientation;
  const crop = record.crop;
  if (
    (orientation !== "height" && orientation !== "length")
    || !(record.image instanceof Blob)
    || typeof record.width !== "number"
    || typeof record.height !== "number"
    || typeof record.measurementCM !== "number"
    || !isCrop(crop)
    || typeof record.mirrored !== "boolean"
    || (record.scaleAxis !== "x" && record.scaleAxis !== "y")
    || typeof record.transparency !== "number"
    || typeof record.savedAt !== "number"
  ) {
    throw new Error("The browser figure library contains an unsupported entry.");
  }

  const imagePreset: SavedFigureImagePreset = {
    image: record.image,
    width: record.width,
    height: record.height,
    measurementCM: record.measurementCM,
    crop,
    mirrored: record.mirrored,
    scaleAxis: record.scaleAxis,
    transparency: record.transparency,
  };
  if (!isSavedImagePreset(imagePreset)) {
    throw new Error("The browser figure library contains an invalid entry.");
  }
  return {
    id: record.id,
    name: record.name,
    ...(orientation === "height" ? {heightName: record.name, height: imagePreset} : {}),
    ...(orientation === "length" ? {lengthName: record.name, length: imagePreset} : {}),
    savedAt: record.savedAt,
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("This browser does not support persistent figure libraries."));
      return;
    }

    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    let wasBlocked = false;

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, {keyPath: "id"});
      }
    };
    request.onblocked = () => {
      wasBlocked = true;
      reject(new Error("The figure library is in use by another tab. Close it and try again."));
    };
    request.onerror = () => {
      reject(request.error ?? new Error("Could not open the figure library."));
    };
    request.onsuccess = () => {
      const database = request.result;
      if (wasBlocked) {
        database.close();
        return;
      }
      database.onversionchange = () => database.close();
      resolve(database);
    };
  });
}

function withFigureStore<T>(
  mode: IDBTransactionMode,
  requestForStore: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDatabase().then((database) => new Promise<T>((resolve, reject) => {
    let settled = false;
    let result: {complete: false} | {complete: true; value: T} = {complete: false};

    const fail = (error: Error) => {
      if (settled) return;
      settled = true;
      database.close();
      reject(error);
    };

    try {
      const transaction = database.transaction(STORE_NAME, mode);
      const request = requestForStore(transaction.objectStore(STORE_NAME));

      request.onsuccess = () => {
        result = {complete: true, value: request.result};
      };
      request.onerror = () => {
        fail(request.error ?? new Error("Could not access the figure library."));
      };
      transaction.oncomplete = () => {
        if (settled) return;
        settled = true;
        database.close();
        if (!result.complete) {
          reject(new Error("The figure library request completed without a result."));
          return;
        }
        resolve(result.value);
      };
      transaction.onerror = () => {
        fail(transaction.error ?? new Error("Could not access the figure library."));
      };
      transaction.onabort = () => {
        fail(transaction.error ?? new Error("The figure library request was cancelled."));
      };
    } catch (error) {
      fail(error instanceof Error ? error : new Error("Could not access the figure library."));
    }
  }));
}

export async function listSavedFigures(): Promise<SavedFigurePreset[]> {
  const storedFigures: unknown[] = await withFigureStore(
    "readonly",
    (store) => store.getAll(),
  );
  return storedFigures
    .map(normalizeSavedFigure)
    .sort((left, right) => right.savedAt - left.savedAt);
}

export async function saveFigure(preset: SavedFigurePreset): Promise<void> {
  await withFigureStore("readwrite", (store) => store.put(preset));
}

export async function removeFigure(id: string): Promise<void> {
  await withFigureStore("readwrite", (store) => store.delete(id));
}
