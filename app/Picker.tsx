"use client";

import type {ChangeEvent, MouseEvent} from "react";
import {useContext, useState} from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import {emptyCharacter, CharactersContext, SelectedCharacterContext, type Character} from "./characters";

type PickerProps = {
  orientation?: "height" | "length";
};

type CropEdge = "left" | "right" | "top" | "bottom";

export function Picker({orientation = "height"}: PickerProps) {
  const {selectedCharacter, setSelectedCharacter} = useContext(SelectedCharacterContext);
  const {characters, setCharacters} = useContext(CharactersContext);
  const [activeEdge, setActiveEdge] = useState<CropEdge>("left");

  const isPicked = selectedCharacter !== -1;
  const isLengthPicker = orientation === "length";
  const character = characters[selectedCharacter] || emptyCharacter;
  const imageUrl = isLengthPicker ? character.lengthImageUrl : character.imageUrl;
  const imageHeight = isLengthPicker ? character.lengthImageHeight : character.imageHeight;
  const imageWidth = isLengthPicker ? character.lengthImageWidth : character.imageWidth;
  const selectorHeight = Math.min(400, 520 * imageHeight / imageWidth);
  const scale = selectorHeight / imageHeight;
  const leftX = isLengthPicker ? character.imageLengthStartX : character.imageCropLeftX;
  const rightX = isLengthPicker ? character.imageLengthEndX : character.imageCropRightX;
  const topY = isLengthPicker ? character.lengthImageTopY : imageHeight - character.imageHeadY;
  const bottomY = isLengthPicker ? character.lengthImageBottomY : imageHeight - character.imageFeetY;

  const updateCharacter = (patch: Partial<Character>) => {
    const next = [...characters];
    next[selectedCharacter] = {...(next[selectedCharacter] || emptyCharacter), ...patch};
    setCharacters(next);
  };

  const updateEdge = (edge: CropEdge, value: number) => {
    if (edge === "left") {
      const left = Math.max(0, Math.min(value, rightX - 1));
      updateCharacter(isLengthPicker
        ? {imageLengthStartX: left}
        : {imageCropLeftX: left});
    } else if (edge === "right") {
      const right = Math.min(imageWidth, Math.max(value, leftX + 1));
      updateCharacter(isLengthPicker
        ? {imageLengthEndX: right}
        : {imageCropRightX: right});
    } else if (edge === "top") {
      const top = Math.max(0, Math.min(value, bottomY - 1));
      updateCharacter(isLengthPicker
        ? {lengthImageTopY: top}
        : {imageHeadY: imageHeight - top});
    } else {
      const bottom = Math.min(imageHeight, Math.max(value, topY + 1));
      updateCharacter(isLengthPicker
        ? {lengthImageBottomY: bottom}
        : {imageFeetY: imageHeight - bottom});
    }
  };

  const onChangeEdge = (edge: CropEdge) => (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.value === "") return;
    const value = Number(event.target.value);
    if (Number.isFinite(value)) updateEdge(edge, value);
  };

  const onClickImage = (event: MouseEvent<HTMLImageElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round((event.clientX - rect.left) * imageWidth / rect.width);
    const y = Math.round((event.clientY - rect.top) * imageHeight / rect.height);
    updateEdge(activeEdge, activeEdge === "left" || activeEdge === "right" ? x : y);
  };

  const closePicker = () => {
    setActiveEdge("left");
    setSelectedCharacter(-1);
  };

  const lineWidth = imageWidth * scale;
  const edges: {edge: CropEdge; label: string}[] = [
    {edge: "left", label: "Left edge"},
    {edge: "right", label: "Right edge"},
    {edge: "top", label: "Top edge"},
    {edge: "bottom", label: "Bottom edge"},
  ];

  return (
    <Dialog
      open={isPicked}
      onClose={closePicker}
      maxWidth="sm"
      fullWidth
      aria-labelledby="crop-dialog-title"
    >
      <DialogTitle id="crop-dialog-title" sx={{pb: 0.5}}>
        Adjust {isLengthPicker ? "length" : "height"} crop
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
          Choose an edge, then click the image or enter its position.
        </Typography>
        <Stack direction="row" useFlexGap sx={{mb: 2, flexWrap: "wrap", gap: 1}}>
          {edges.map(({edge, label}) => (
            <Button
              key={edge}
              size="small"
              variant={activeEdge === edge ? "contained" : "outlined"}
              onClick={() => setActiveEdge(edge)}
            >
              Pick {label.toLowerCase()}
            </Button>
          ))}
        </Stack>
        <Stack
          direction="row"
          useFlexGap
          sx={{mb: 2, flexWrap: "wrap", gap: 1.5, "& > *": {flex: "1 1 130px"}}}
        >
          <TextField
            label="Left edge (X)"
            type="number"
            size="small"
            value={leftX}
            onChange={onChangeEdge("left")}
            slotProps={{htmlInput: {min: 0, max: imageWidth, step: 1}}}
          />
          <TextField
            label="Right edge (X)"
            type="number"
            size="small"
            value={rightX}
            onChange={onChangeEdge("right")}
            slotProps={{htmlInput: {min: 0, max: imageWidth, step: 1}}}
          />
          <TextField
            label="Top edge (Y)"
            type="number"
            size="small"
            value={topY}
            onChange={onChangeEdge("top")}
            slotProps={{htmlInput: {min: 0, max: imageHeight, step: 1}}}
          />
          <TextField
            label="Bottom edge (Y)"
            type="number"
            size="small"
            value={bottomY}
            onChange={onChangeEdge("bottom")}
            slotProps={{htmlInput: {min: 0, max: imageHeight, step: 1}}}
          />
        </Stack>

        <div className="picker-image-wrapper">
          <div
            className="picker-image-canvas"
            style={{width: `${lineWidth}px`, height: `${selectorHeight}px`}}
          >
            <img
              src={imageUrl}
              alt="Selected image crop"
              width={lineWidth}
              height={selectorHeight}
              onClick={onClickImage}
            />
            <div
              className="picker-character-crop-edge"
              style={{left: `${leftX * scale}px`, top: 0, height: `${selectorHeight}px`}}
            />
            <div
              className="picker-character-crop-edge"
              style={{left: `${rightX * scale}px`, top: 0, height: `${selectorHeight}px`}}
            />
            <div
              className="picker-character-crop-edge picker-character-crop-edge-horizontal"
              style={{top: `${topY * scale}px`, width: `${lineWidth}px`}}
            />
            <div
              className="picker-character-crop-edge picker-character-crop-edge-horizontal"
              style={{top: `${bottomY * scale}px`, width: `${lineWidth}px`}}
            />
          </div>
        </div>
      </DialogContent>
      <DialogActions sx={{px: 3, pb: 2.5}}>
        <Button onClick={closePicker}>Done</Button>
      </DialogActions>
    </Dialog>
  );
}
