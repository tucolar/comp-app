"use client";

import {useContext, useState} from "react";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";

import {CharactersContext, emptyCharacter, type Character} from "./characters";

type CharacterImageControlsProps = {
  id: number;
  orientation?: "height" | "length";
};

async function rotateImage90Clockwise(imageUrl: string): Promise<{url: string; width: number; height: number}> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = imageUrl;
  });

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

export function CharacterImageControls({id, orientation = "height"}: CharacterImageControlsProps) {
  const {characters, setCharacters} = useContext(CharactersContext);
  const character = characters[id] || emptyCharacter;
  const isLengthImage = orientation === "length";
  const imageUrl = isLengthImage ? character.lengthImageUrl : character.imageUrl;
  const imageMirrored = isLengthImage ? character.lengthImageMirrored : character.imageMirrored;
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageError, setImageError] = useState("");

  const updateCharacter = (patch: Partial<Character>) => {
    const next = [...characters];
    next[id] = {...(next[id] || emptyCharacter), ...patch};
    setCharacters(next);
  };

  const replaceImage = (imageUrl: string, width: number, height: number) => {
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
            lengthImageUrl: imageUrl,
            lengthImageHeight: height,
            lengthImageWidth: width,
            imageLengthStartX: 0,
            imageLengthEndX: width,
          }
        : {
            imageUrl,
            imageHeight: height,
            imageWidth: width,
            imageFeetY: 0,
            imageHeadY: height,
          }),
    };

    setCharacters(next);
  };

  const onChangeFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";

    const previewUrl = URL.createObjectURL(file);
    setImageError("");
    setIsProcessing(true);

    try {
      const rotated = await rotateImage90Clockwise(previewUrl);
      replaceImage(rotated.url, rotated.width, rotated.height);
    } catch (error) {
      console.error("Could not rotate uploaded image", error);
      setImageError("Could not process this image. Please try another file.");
    } finally {
      URL.revokeObjectURL(previewUrl);
      setIsProcessing(false);
    }
  };

  const rotateCharacterImage = async () => {
    if (isProcessing) return;
    setImageError("");
    setIsProcessing(true);

    try {
      const rotated = await rotateImage90Clockwise(imageUrl);
      replaceImage(rotated.url, rotated.width, rotated.height);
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
      {imageError && (
        <Typography variant="body2" color="error" role="alert">
          {imageError}
        </Typography>
      )}
    </Stack>
  );
}
