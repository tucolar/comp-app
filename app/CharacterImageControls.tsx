"use client";

import {useContext, useState} from "react";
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
};

function loadImage(imageUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load image"));
    image.src = imageUrl;
  });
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
  const [imageError, setImageError] = useState("");
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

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
          }),
    };

    setCharacters(next);
  };

  const loadLibraryImage = async (image: (typeof characterImageLibrary)[number]) => {
    setImageError("");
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
        <Button variant="outlined" component="label" size="small" disabled={isProcessing}>
          Choose image
          <input hidden type="file" accept="image/*" onChange={onChangeFile} />
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => setIsLibraryOpen(true)}
          disabled={isProcessing}
        >
          Load from library
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => void rotateCharacterImage()}
          disabled={isProcessing}
        >
          {isProcessing ? "Rotating..." : "Rotate 90°"}
        </Button>
      </Stack>
      <FormControlLabel
        control={
          <Switch
            size="small"
            checked={imageMirrored ?? false}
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
      {imageError && (
        <Typography variant="body2" color="error" role="alert">
          {imageError}
        </Typography>
      )}
      <Dialog
        open={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby={`image-library-title-${id}-${orientation}`}
      >
        <DialogTitle id={`image-library-title-${id}-${orientation}`}>
          Load from library
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
            Choose a {isLengthImage ? "length" : "height"} image for this figure.
          </Typography>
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
