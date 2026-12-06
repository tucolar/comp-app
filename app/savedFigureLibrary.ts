export type SavedFigureOrientation = "height" | "length";

export type SavedFigureImagePreset = {
  image: Blob;
  width: number;
  height: number;
};

export type SavedFigureViewPreset = {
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
  image: SavedFigureImagePreset;
  height?: SavedFigureViewPreset;
  length?: SavedFigureViewPreset;
  savedAt: number;
};

type LegacySavedFigureImagePreset = SavedFigureImagePreset & SavedFigureViewPreset;

const DATABASE_NAME = "comp-app-figure-library";
const DATABASE_VERSION = 2;
const STORE_NAME = "figures";

function isCrop(value: unknown): value is SavedFigureViewPreset["crop"] {
  if (typeof value !== "object" || value === null) return false;
  const crop = value as Record<string, unknown>;
  return ["left", "right", "top", "bottom"]
    .every((edge) => typeof crop[edge] === "number" && Number.isFinite(crop[edge]));
}

function isSavedFigureImagePreset(value: unknown): value is SavedFigureImagePreset {
  if (typeof value !== "object" || value === null) return false;
  const preset = value as Record<string, unknown>;
  return preset.image instanceof Blob
    && typeof preset.width === "number"
    && Number.isFinite(preset.width)
    && preset.width > 0
    && typeof preset.height === "number"
    && Number.isFinite(preset.height)
    && preset.height > 0;
}

function isSavedFigureViewPreset(value: unknown): value is SavedFigureViewPreset {
  if (typeof value !== "object" || value === null) return false;
  const preset = value as Record<string, unknown>;
  return typeof preset.measurementCM === "number"
    && Number.isFinite(preset.measurementCM)
    && isCrop(preset.crop)
    && typeof preset.mirrored === "boolean"
    && (preset.scaleAxis === "x" || preset.scaleAxis === "y")
    && typeof preset.transparency === "number"
    && Number.isFinite(preset.transparency);
}

function isLegacySavedFigureImagePreset(value: unknown): value is LegacySavedFigureImagePreset {
  return isSavedFigureImagePreset(value) && isSavedFigureViewPreset(value);
}

function isNormalizedSavedFigure(value: unknown): value is SavedFigurePreset {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string"
    && typeof record.name === "string"
    && typeof record.savedAt === "number"
    && Number.isFinite(record.savedAt)
    && isSavedFigureImagePreset(record.image)
    && (record.height === undefined || isSavedFigureViewPreset(record.height))
    && (record.length === undefined || isSavedFigureViewPreset(record.length))
    && (isSavedFigureViewPreset(record.height) || isSavedFigureViewPreset(record.length));
}

function fullImageCrop(width: number, height: number): SavedFigureViewPreset["crop"] {
  return {left: 0, right: width, top: 0, bottom: height};
}

function viewPresetFromLegacy(
  preset: LegacySavedFigureImagePreset,
  preserveCrop: boolean,
  imageWidth: number,
  imageHeight: number,
): SavedFigureViewPreset {
  return {
    measurementCM: preset.measurementCM,
    crop: preserveCrop ? preset.crop : fullImageCrop(imageWidth, imageHeight),
    mirrored: preset.mirrored,
    scaleAxis: preset.scaleAxis,
    transparency: preset.transparency,
  };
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

  if (isNormalizedSavedFigure(record)) {
    return {
      id: record.id,
      name: record.name,
      ...(typeof record.heightName === "string" ? {heightName: record.heightName} : {}),
      ...(typeof record.lengthName === "string" ? {lengthName: record.lengthName} : {}),
      image: record.image,
      ...(record.height ? {height: record.height} : {}),
      ...(record.length ? {length: record.length} : {}),
      savedAt: record.savedAt,
    };
  }

  const legacyHeight = isLegacySavedFigureImagePreset(record.height) ? record.height : undefined;
  const legacyLength = isLegacySavedFigureImagePreset(record.length) ? record.length : undefined;
  if (legacyHeight || legacyLength) {
    const savedFromLength = typeof record.lengthName === "string"
      && record.name === record.lengthName
      && record.name !== record.heightName;
    const sharedImage = (savedFromLength ? legacyLength : legacyHeight)
      ?? legacyHeight
      ?? legacyLength!;
    return {
      id: record.id,
      name: record.name,
      heightName: typeof record.heightName === "string" ? record.heightName : record.name,
      lengthName: typeof record.lengthName === "string" ? record.lengthName : record.name,
      image: {
        image: sharedImage.image,
        width: sharedImage.width,
        height: sharedImage.height,
      },
      ...(legacyHeight
        ? {height: viewPresetFromLegacy(legacyHeight, legacyHeight === sharedImage, sharedImage.width, sharedImage.height)}
        : {}),
      ...(legacyLength
        ? {length: viewPresetFromLegacy(legacyLength, legacyLength === sharedImage, sharedImage.width, sharedImage.height)}
        : {}),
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
  ) {
    throw new Error("The browser figure library contains an unsupported entry.");
  }

  const imageWidth = record.width;
  const imageHeight = record.height;
  const legacyPreset: LegacySavedFigureImagePreset = {
    image: record.image,
    width: imageWidth,
    height: imageHeight,
    measurementCM: record.measurementCM,
    crop,
    mirrored: record.mirrored,
    scaleAxis: record.scaleAxis,
    transparency: record.transparency,
  };
  if (!isLegacySavedFigureImagePreset(legacyPreset)) {
    throw new Error("The browser figure library contains an invalid entry.");
  }
  const viewPreset = viewPresetFromLegacy(legacyPreset, true, imageWidth, imageHeight);
  return {
    id: record.id,
    name: record.name,
    ...(orientation === "height" ? {heightName: record.name, height: viewPreset} : {}),
    ...(orientation === "length" ? {lengthName: record.name, length: viewPreset} : {}),
    image: {image: record.image, width: imageWidth, height: imageHeight},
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
  const figures = storedFigures.map(normalizeSavedFigure);
  for (let index = 0; index < storedFigures.length; index += 1) {
    if (!isNormalizedSavedFigure(storedFigures[index])) {
      await saveFigure(figures[index]);
    }
  }
  return figures.sort((left, right) => right.savedAt - left.savedAt);
}

export async function saveFigure(preset: SavedFigurePreset): Promise<void> {
  await withFigureStore("readwrite", (store) => store.put(preset));
}

export async function removeFigure(id: string): Promise<void> {
  await withFigureStore("readwrite", (store) => store.delete(id));
}
