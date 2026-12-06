"use client";

import {useContext, useEffect, useRef, useState} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";

import {characterImageLibrary, CharactersContext, emptyCharacter, type Character} from "./characters";
import {
  listSavedFigures,
  removeFigure,
  saveFigure,
  type SavedFigureImagePreset,
  type SavedFigurePreset,
  type SavedFigureViewPreset,
} from "./savedFigureLibrary";

type CharacterImageControlsProps = {
  id: number;
  orientation?: "height" | "length";
};

type CharacterImageDefaults = {
  heightCM?: number;
  imageFeetY?: number;
  imageHeadY?: number;
  imageCropLeftX?: number;
  imageCropRightX?: number;
  lengthCM?: number;
  imageLengthStartX?: number;
  imageLengthEndX?: number;
  lengthImageTopY?: number;
  lengthImageBottomY?: number;
  heightScaleAxis?: "x" | "y";
  lengthScaleAxis?: "x" | "y";
  imageMirrored?: boolean;
  lengthImageMirrored?: boolean;
  heightTransparency?: number;
  lengthTransparency?: number;
};

function loadImage(imageUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load image"));
    image.src = imageUrl;
  });
}

async function loadImageBlob(imageUrl: string): Promise<Blob> {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Could not read image data (${response.status}).`);
  }
  return response.blob();
}

async function rotateImage90Clockwise(imageUrl: string): Promise<{url: string; width: number; height: number}> {
  const image = await loadImage(imageUrl);

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalHeight;
  canvas.height = image.naturalWidth;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not create image canvas");
  }

  context.translate(canvas.width, 0);
  context.rotate(Math.PI / 2);
  context.drawImage(image, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (value) => value ? resolve(value) : reject(new Error("Could not rotate image")),
      "image/png",
    );
  });

  return {
    url: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
  };
}

function rotateCropClockwise(
  left: number,
  right: number,
  top: number,
  bottom: number,
  imageWidth: number,
  imageHeight: number,
) {
  const cropLeft = Math.max(0, Math.min(left, imageWidth - 1));
  const cropRight = Math.max(cropLeft + 1, Math.min(right, imageWidth));
  const cropTop = Math.max(0, Math.min(top, imageHeight - 1));
  const cropBottom = Math.max(cropTop + 1, Math.min(bottom, imageHeight));

  return {
    left: imageHeight - cropBottom,
    right: imageHeight - cropTop,
    top: cropLeft,
    bottom: cropRight,
  };
}

export function CharacterImageControls({id, orientation = "height"}: CharacterImageControlsProps) {
  const {characters, setCharacters} = useContext(CharactersContext);
  const character = characters[id] || emptyCharacter;
  const isLengthImage = orientation === "length";
  const imageUrl = isLengthImage ? character.lengthImageUrl : character.imageUrl;
  const imageMirrored = isLengthImage ? character.lengthImageMirrored : character.imageMirrored;
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSavingToLibrary, setIsSavingToLibrary] = useState(false);
  const [imageError, setImageError] = useState("");
  const [libraryMessage, setLibraryMessage] = useState("");
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [savedFigures, setSavedFigures] = useState<SavedFigurePreset[]>([]);
  const [isLoadingSavedFigures, setIsLoadingSavedFigures] = useState(false);
  const [savedFigurePreviewUrls, setSavedFigurePreviewUrls] = useState<Record<string, string>>({});
  const savedFigurePreviewUrlsRef = useRef(new Map<string, string>());
  const libraryLoadRequestId = useRef(0);

  useEffect(() => () => {
    libraryLoadRequestId.current += 1;
    savedFigurePreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    savedFigurePreviewUrlsRef.current.clear();
  }, []);

  const clearSavedFigurePreviewUrls = () => {
    savedFigurePreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    savedFigurePreviewUrlsRef.current.clear();
    setSavedFigurePreviewUrls({});
  };

  const closeLibrary = () => {
    libraryLoadRequestId.current += 1;
    setIsLibraryOpen(false);
    setIsLoadingSavedFigures(false);
    clearSavedFigurePreviewUrls();
  };

  const openLibrary = () => {
    setImageError("");
    setLibraryMessage("");
    clearSavedFigurePreviewUrls();
    setSavedFigures([]);
    setIsLibraryOpen(true);
    setIsLoadingSavedFigures(true);
    const requestId = ++libraryLoadRequestId.current;
    void listSavedFigures()
      .then((figures) => {
        if (requestId !== libraryLoadRequestId.current) return;
        const previewUrls = new Map<string, string>();
        try {
          figures.forEach((figure) => {
            if (figure.height || figure.length) {
              previewUrls.set(figure.id, URL.createObjectURL(figure.image.image));
            }
          });
        } catch (error) {
          previewUrls.forEach((url) => URL.revokeObjectURL(url));
          throw error;
        }
        savedFigurePreviewUrlsRef.current = previewUrls;
        setSavedFigurePreviewUrls(Object.fromEntries(previewUrls));
        setSavedFigures(figures);
      })
      .catch((error: unknown) => {
        console.error("Could not load saved figures", error);
        if (requestId === libraryLoadRequestId.current) {
          setImageError("Could not load saved figures from this browser.");
        }
      })
      .finally(() => {
        if (requestId === libraryLoadRequestId.current) {
          setIsLoadingSavedFigures(false);
        }
      });
  };

  const updateCharacter = (patch: Partial<Character>) => {
    const next = [...characters];
    next[id] = {...(next[id] || emptyCharacter), ...patch};
    setCharacters(next);
  };

  const replaceImage = (
    imageUrl: string,
    width: number,
    height: number,
    name?: string,
    defaults?: CharacterImageDefaults,
  ) => {
    const next = [...characters];
    const previous = next[id] || emptyCharacter;
    const previousImageUrl = isLengthImage ? previous.lengthImageUrl : previous.imageUrl;

    if (previousImageUrl !== imageUrl && previousImageUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previousImageUrl);
    }

    next[id] = {
      ...previous,
      ...(isLengthImage
        ? {
            ...(name ? {lengthName: name} : {}),
            lengthImageUrl: imageUrl,
            lengthImageHeight: height,
            lengthImageWidth: width,
            lengthCM: defaults?.lengthCM ?? previous.lengthCM,
            imageLengthStartX: defaults?.imageLengthStartX ?? 0,
            imageLengthEndX: defaults?.imageLengthEndX ?? width,
            lengthImageTopY: defaults?.lengthImageTopY ?? 0,
            lengthImageBottomY: defaults?.lengthImageBottomY ?? height,
            lengthScaleAxis: defaults?.lengthScaleAxis ?? previous.lengthScaleAxis,
            lengthImageMirrored: defaults?.lengthImageMirrored ?? previous.lengthImageMirrored,
            lengthTransparency: defaults?.lengthTransparency ?? previous.lengthTransparency,
          }
        : {
            ...(name ? {name} : {}),
            imageUrl,
            imageHeight: height,
            imageWidth: width,
            heightCM: defaults?.heightCM ?? previous.heightCM,
            imageFeetY: defaults?.imageFeetY ?? 0,
            imageHeadY: defaults?.imageHeadY ?? height,
            imageCropLeftX: defaults?.imageCropLeftX ?? 0,
            imageCropRightX: defaults?.imageCropRightX ?? width,
            heightScaleAxis: defaults?.heightScaleAxis ?? previous.heightScaleAxis,
            imageMirrored: defaults?.imageMirrored ?? previous.imageMirrored,
            heightTransparency: defaults?.heightTransparency ?? previous.heightTransparency,
          }),
    };

    setCharacters(next);
  };

  const loadLibraryImage = async (image: (typeof characterImageLibrary)[number]) => {
    setImageError("");
    setLibraryMessage("");
    setIsProcessing(true);

    let imageUrl = image.src;
    let width = image.width;
    let height = image.height;
    let isImageStored = false;

    try {
      if (isLengthImage && image.rotateForLength) {
        const rotated = await rotateImage90Clockwise(image.src);
        imageUrl = rotated.url;
        width = rotated.width;
        height = rotated.height;
      }

      replaceImage(
        imageUrl,
        width,
        height,
        image.name,
        isLengthImage ? image.lengthDefaults : image.heightDefaults,
      );
      isImageStored = true;
      setIsLibraryOpen(false);
    } catch (error) {
      if (!isImageStored && imageUrl.startsWith("blob:")) {
        URL.revokeObjectURL(imageUrl);
      }
      console.error("Could not load library image", error);
      setImageError("Could not process this image. Please try another file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const saveCurrentFigure = async () => {
    if (isProcessing || isSavingToLibrary) return;
    setImageError("");
    setLibraryMessage("");
    setIsSavingToLibrary(true);

    try {
      const imageBlob = await loadImageBlob(imageUrl);
      const imageWidth = isLengthImage ? character.lengthImageWidth : character.imageWidth;
      const imageHeight = isLengthImage ? character.lengthImageHeight : character.imageHeight;
      const imagePreset: SavedFigureImagePreset = {
        image: imageBlob,
        width: imageWidth,
        height: imageHeight,
      };
      const fullCrop = {left: 0, right: imageWidth, top: 0, bottom: imageHeight};
      const heightPreset: SavedFigureViewPreset = {
        measurementCM: character.heightCM,
        crop: isLengthImage
          ? fullCrop
          : {
              left: character.imageCropLeftX,
              right: character.imageCropRightX,
              top: character.imageHeight - character.imageHeadY,
              bottom: character.imageHeight - character.imageFeetY,
            },
        mirrored: character.imageMirrored ?? false,
        scaleAxis: character.heightScaleAxis ?? "y",
        transparency: character.heightTransparency ?? 0,
      };
      const lengthPreset: SavedFigureViewPreset = {
        measurementCM: character.lengthCM,
        crop: isLengthImage
          ? {
              left: character.imageLengthStartX,
              right: character.imageLengthEndX,
              top: character.lengthImageTopY,
              bottom: character.lengthImageBottomY,
            }
          : fullCrop,
        mirrored: character.lengthImageMirrored ?? false,
        scaleAxis: character.lengthScaleAxis ?? "x",
        transparency: character.lengthTransparency ?? 0,
      };
      const name = (isLengthImage ? character.lengthName : character.name).trim()
        || (isLengthImage ? character.name : character.lengthName).trim()
        || "Untitled figure";
      const preset: SavedFigurePreset = {
        id: globalThis.crypto.randomUUID(),
        name,
        heightName: name,
        lengthName: name,
        image: imagePreset,
        height: heightPreset,
        length: lengthPreset,
        savedAt: Date.now(),
      };

      await saveFigure(preset);
      setSavedFigures((figures) => [preset, ...figures]);
      setLibraryMessage(`Saved "${name}" to this browser's library.`);
    } catch (error) {
      console.error("Could not save figure to library", error);
      setImageError("Could not save this figure to the browser library.");
    } finally {
      setIsSavingToLibrary(false);
    }
  };

  const loadSavedFigure = async (preset: SavedFigurePreset) => {
    if (isProcessing) return;
    setImageError("");
    setLibraryMessage("");
    setIsProcessing(true);

    const heightPreset = preset.height;
    const lengthPreset = preset.length;
    let heightImageUrl = "";
    let lengthImageUrl = "";
    let isImageStored = false;

    try {
      heightImageUrl = URL.createObjectURL(preset.image.image);
      lengthImageUrl = URL.createObjectURL(preset.image.image);
      const [heightImage, lengthImage] = await Promise.all([
        loadImage(heightImageUrl),
        loadImage(lengthImageUrl),
      ]);
      const previous = characters[id] || emptyCharacter;
      const next = [...characters];
      const nextCharacter = {...previous};
      const imageWidth = heightImage.naturalWidth;
      const imageHeight = heightImage.naturalHeight;
      const heightCrop = heightPreset?.crop ?? {
        left: 0,
        right: imageWidth,
        top: 0,
        bottom: imageHeight,
      };
      const lengthCrop = lengthPreset?.crop ?? {
        left: 0,
        right: imageWidth,
        top: 0,
        bottom: imageHeight,
      };

      nextCharacter.name = preset.heightName ?? preset.name;
      nextCharacter.imageUrl = heightImageUrl;
      nextCharacter.imageWidth = imageWidth;
      nextCharacter.imageHeight = imageHeight;
      nextCharacter.heightCM = heightPreset?.measurementCM ?? previous.heightCM;
      nextCharacter.imageFeetY = imageHeight - heightCrop.bottom;
      nextCharacter.imageHeadY = imageHeight - heightCrop.top;
      nextCharacter.imageCropLeftX = heightCrop.left;
      nextCharacter.imageCropRightX = heightCrop.right;
      nextCharacter.imageMirrored = heightPreset?.mirrored ?? previous.imageMirrored;
      nextCharacter.heightScaleAxis = heightPreset?.scaleAxis ?? previous.heightScaleAxis;
      nextCharacter.heightTransparency = heightPreset?.transparency ?? previous.heightTransparency;

      nextCharacter.lengthName = preset.lengthName ?? preset.name;
      nextCharacter.lengthImageUrl = lengthImageUrl;
      nextCharacter.lengthImageWidth = lengthImage.naturalWidth;
      nextCharacter.lengthImageHeight = lengthImage.naturalHeight;
      nextCharacter.lengthCM = lengthPreset?.measurementCM ?? previous.lengthCM;
      nextCharacter.imageLengthStartX = lengthCrop.left;
      nextCharacter.imageLengthEndX = lengthCrop.right;
      nextCharacter.lengthImageTopY = lengthCrop.top;
      nextCharacter.lengthImageBottomY = lengthCrop.bottom;
      nextCharacter.lengthImageMirrored = lengthPreset?.mirrored ?? previous.lengthImageMirrored;
      nextCharacter.lengthScaleAxis = lengthPreset?.scaleAxis ?? previous.lengthScaleAxis;
      nextCharacter.lengthTransparency = lengthPreset?.transparency ?? previous.lengthTransparency;

      const oldImageUrls = new Set([previous.imageUrl, previous.lengthImageUrl]);
      const retainedImageUrls = new Set<string>();
      oldImageUrls.forEach((url) => {
        if (url.startsWith("blob:") && !retainedImageUrls.has(url)) {
          URL.revokeObjectURL(url);
        }
      });

      next[id] = nextCharacter;
      setCharacters(next);
      isImageStored = true;
      closeLibrary();
    } catch (error) {
      console.error("Could not load saved figure", error);
      setImageError("Could not load this saved figure.");
    } finally {
      if (!isImageStored) {
        if (heightImageUrl) URL.revokeObjectURL(heightImageUrl);
        if (lengthImageUrl) URL.revokeObjectURL(lengthImageUrl);
      }
      setIsProcessing(false);
    }
  };

  const removeSavedFigure = async (preset: SavedFigurePreset) => {
    if (isProcessing) return;
    setImageError("");
    setLibraryMessage("");
    setIsProcessing(true);

    try {
      await removeFigure(preset.id);
      setSavedFigures((figures) => figures.filter((figure) => figure.id !== preset.id));
      const previewUrl = savedFigurePreviewUrlsRef.current.get(preset.id);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      savedFigurePreviewUrlsRef.current.delete(preset.id);
      setSavedFigurePreviewUrls((urls) => {
        const nextUrls = {...urls};
        delete nextUrls[preset.id];
        return nextUrls;
      });
      setLibraryMessage(`Removed "${preset.name}" from this browser's library.`);
    } catch (error) {
      console.error("Could not remove saved figure", error);
      setImageError("Could not remove this figure from the browser library.");
    } finally {
      setIsProcessing(false);
    }
  };

  const onChangeFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";

    const previewUrl = URL.createObjectURL(file);
    let isImageStored = false;
    setImageError("");
    setIsProcessing(true);

    try {
      const image = await loadImage(previewUrl);
      replaceImage(previewUrl, image.naturalWidth, image.naturalHeight);
      isImageStored = true;
    } catch (error) {
      console.error("Could not load uploaded image", error);
      setImageError("Could not process this image. Please try another file.");
    } finally {
      if (!isImageStored) {
        URL.revokeObjectURL(previewUrl);
      }
      setIsProcessing(false);
    }
  };

  const rotateCharacterImage = async () => {
    if (isProcessing) return;
    setImageError("");
    setIsProcessing(true);

    try {
      const rotated = await rotateImage90Clockwise(imageUrl);
      const previous = characters[id] || emptyCharacter;
      const crop = isLengthImage
        ? rotateCropClockwise(
            previous.imageLengthStartX,
            previous.imageLengthEndX,
            previous.lengthImageTopY,
            previous.lengthImageBottomY,
            previous.lengthImageWidth,
            previous.lengthImageHeight,
          )
        : rotateCropClockwise(
            previous.imageCropLeftX,
            previous.imageCropRightX,
            previous.imageHeight - previous.imageHeadY,
            previous.imageHeight - previous.imageFeetY,
            previous.imageWidth,
            previous.imageHeight,
          );
      if (imageUrl !== rotated.url && imageUrl.startsWith("blob:")) {
        URL.revokeObjectURL(imageUrl);
      }

      const next = [...characters];
      next[id] = {
        ...previous,
        ...(isLengthImage
          ? {
              lengthImageUrl: rotated.url,
              lengthImageWidth: rotated.width,
              lengthImageHeight: rotated.height,
              imageLengthStartX: crop.left,
              imageLengthEndX: crop.right,
              lengthImageTopY: crop.top,
              lengthImageBottomY: crop.bottom,
              lengthScaleAxis: (previous.lengthScaleAxis ?? "x") === "x" ? "y" : "x",
            }
          : {
              imageUrl: rotated.url,
              imageWidth: rotated.width,
              imageHeight: rotated.height,
              imageCropLeftX: crop.left,
              imageCropRightX: crop.right,
              imageHeadY: rotated.height - crop.top,
              imageFeetY: rotated.height - crop.bottom,
              heightScaleAxis: (previous.heightScaleAxis ?? "y") === "y" ? "x" : "y",
            }),
      };
      setCharacters(next);
    } catch (error) {
      console.error("Could not rotate image", error);
      setImageError("Could not rotate this image.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2" sx={{fontWeight: 700}}>Image</Typography>
      <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: "wrap"}}>
        <Button
          variant="outlined"
          component="label"
          size="small"
          disabled={isProcessing || isSavingToLibrary}
        >
          Choose image
          <input hidden type="file" accept="image/*" onChange={onChangeFile} />
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={openLibrary}
          disabled={isProcessing || isSavingToLibrary}
        >
          Load from library
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => void saveCurrentFigure()}
          disabled={isProcessing || isSavingToLibrary}
        >
          {isSavingToLibrary ? "Saving..." : "Save to library"}
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => void rotateCharacterImage()}
          disabled={isProcessing || isSavingToLibrary}
        >
          {isProcessing ? "Rotating..." : "Rotate 90°"}
        </Button>
      </Stack>
      <FormControlLabel
        control={
          <Switch
            size="small"
            checked={imageMirrored ?? false}
            disabled={isSavingToLibrary}
            onChange={(event) => updateCharacter(
              isLengthImage
                ? {lengthImageMirrored: event.target.checked}
                : {imageMirrored: event.target.checked},
            )}
          />
        }
        label={<Typography variant="body2">Mirror image</Typography>}
      />
      <FormControlLabel
        control={
          <Switch
            size="small"
            checked={(isLengthImage ? character.lengthScaleAxis : character.heightScaleAxis)
              === (isLengthImage ? "y" : "x")}
            disabled={isSavingToLibrary}
            onChange={(event) => updateCharacter(
              isLengthImage
                ? {lengthScaleAxis: event.target.checked ? "y" : "x"}
                : {heightScaleAxis: event.target.checked ? "x" : "y"},
            )}
          />
        }
        label={
          <Typography variant="body2">
            Scale using {isLengthImage
              ? character.lengthScaleAxis === "y" ? "vertical" : "horizontal"
              : character.heightScaleAxis === "x" ? "horizontal" : "vertical"} crop
          </Typography>
        }
      />
      {imageError && !isLibraryOpen && (
        <Typography variant="body2" color="error" role="alert">
          {imageError}
        </Typography>
      )}
      {libraryMessage && !isLibraryOpen && (
        <Typography variant="body2" color="success.main" role="status">
          {libraryMessage}
        </Typography>
      )}
      <Dialog
        open={isLibraryOpen}
        onClose={closeLibrary}
        maxWidth="sm"
        fullWidth
        aria-labelledby={`image-library-title-${id}-${orientation}`}
      >
        <DialogTitle id={`image-library-title-${id}-${orientation}`}>
          Load from library
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
            Choose a {isLengthImage ? "length" : "height"} image, or load a saved figure to restore both views.
          </Typography>
          {imageError && (
            <Typography variant="body2" color="error" role="alert" sx={{mb: 1.5}}>
              {imageError}
            </Typography>
          )}
          {libraryMessage && (
            <Typography variant="body2" color="success.main" role="status" sx={{mb: 1.5}}>
              {libraryMessage}
            </Typography>
          )}
          <Typography variant="subtitle2" sx={{mb: 1}}>Saved figures (shared across both views)</Typography>
          {isLoadingSavedFigures && (
            <Typography variant="body2" color="text.secondary" sx={{mb: 1.5}}>
              Loading saved figures...
            </Typography>
          )}
          {!isLoadingSavedFigures && savedFigures.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{mb: 1.5}}>
              No saved figures yet.
            </Typography>
          )}
          <Stack spacing={1} sx={{mb: 2}}>
            {savedFigures.map((preset) => {
              const previewPreset = preset.height ?? preset.length;
              const previewUrl = savedFigurePreviewUrls[preset.id];
              const details = [
                preset.height && `Height: ${preset.height.measurementCM} cm`,
                preset.length && `Length: ${preset.length.measurementCM} cm`,
              ].filter(Boolean).join(" · ");

              return (
                <Stack key={preset.id} direction="row" spacing={1} sx={{alignItems: "stretch"}}>
                  <Button
                    variant="outlined"
                    onClick={() => void loadSavedFigure(preset)}
                    disabled={isProcessing}
                    sx={{flex: 1, minWidth: 0, justifyContent: "flex-start", textAlign: "left"}}
                  >
                    <Stack direction="row" spacing={1.5} sx={{alignItems: "center", width: "100%"}}>
                      {previewPreset && previewUrl && (
                        <Box
                          sx={{
                            width: 52,
                            height: 68,
                            flexShrink: 0,
                            display: "grid",
                            placeItems: "center",
                            overflow: "hidden",
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 1,
                            bgcolor: "background.paper",
                          }}
                        >
                          <Box
                            component="img"
                            src={previewUrl}
                            alt=""
                            sx={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain",
                              opacity: 1 - previewPreset.transparency / 100,
                              transform: previewPreset.mirrored ? "scaleX(-1)" : undefined,
                            }}
                          />
                        </Box>
                      )}
                      <Box sx={{minWidth: 0}}>
                        <Typography variant="body2" sx={{fontWeight: 650, overflowWrap: "anywhere"}}>
                          {preset.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {details}
                        </Typography>
                      </Box>
                    </Stack>
                  </Button>
                  <Button
                    color="error"
                    onClick={() => void removeSavedFigure(preset)}
                    disabled={isProcessing}
                    aria-label={`Remove ${preset.name} from saved figures`}
                  >
                    Remove
                  </Button>
                </Stack>
              );
            })}
          </Stack>
          <Typography variant="subtitle2" sx={{mb: 1}}>Built-in library</Typography>
          <Stack direction="row" useFlexGap sx={{flexWrap: "wrap", gap: 1.5}}>
            {characterImageLibrary.map((image) => (
              <Button
                key={image.name}
                variant="outlined"
                onClick={() => void loadLibraryImage(image)}
                disabled={isProcessing}
                sx={{
                  flex: "1 1 110px",
                  minWidth: 110,
                  minHeight: 132,
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.75,
                  textTransform: "none",
                }}
              >
                <Box
                  component="img"
                  src={image.src}
                  alt=""
                  sx={{width: 64, height: 84, objectFit: "contain"}}
                />
                <Typography variant="body2">{image.name}</Typography>
              </Button>
            ))}
          </Stack>
        </DialogContent>
      </Dialog>
    </Stack>
  );
}
