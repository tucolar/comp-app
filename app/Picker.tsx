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

export function Picker({orientation = "height"}: PickerProps) {
    const {selectedCharacter, setSelectedCharacter} = useContext(SelectedCharacterContext)
    const {characters, setCharacters} = useContext(CharactersContext);
    const [lengthPickerTarget, setLengthPickerTarget] = useState<"left" | "right">("left");

    const isPicked = selectedCharacter != -1;
    const isLengthPicker = orientation === "length";
    const character = characters[selectedCharacter] || emptyCharacter
    const imageUrl = isLengthPicker ? character.lengthImageUrl : character.imageUrl;
    const imageHeight = isLengthPicker ? character.lengthImageHeight : character.imageHeight;
    const imageWidth = isLengthPicker ? character.lengthImageWidth : character.imageWidth;
    const selectorHeight = isLengthPicker
        ? Math.min(400, 520 * imageHeight / imageWidth)
        : 400;
    const scale = selectorHeight / imageHeight;
    const startX = character.imageLengthStartX ?? 0;
    const endX = character.imageLengthEndX ?? imageWidth;

    const updateCharacter = (patch: Partial<Character>) => {
        const next = [...characters];
        next[selectedCharacter] = { ...(next[selectedCharacter] || emptyCharacter), ...patch };
        setCharacters(next);
    };

    const onChangeHead = (e: ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        if (Number.isNaN(value)) return;
        updateCharacter({ imageHeadY: Math.max(character.imageFeetY + 1, Math.min(value, character.imageHeight)) });
    };

    const onChangeFeet = (e: ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        if (Number.isNaN(value)) return;
        updateCharacter({ imageFeetY: Math.min(character.imageHeadY - 1, Math.max(value, 0)) });
    };

    const onClickImage = (e: MouseEvent<HTMLImageElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();

        if (isLengthPicker) {
            const x = Math.round((e.clientX - rect.left) * imageWidth / rect.width);
            if (lengthPickerTarget === "left") {
                updateCharacter({imageLengthStartX: Math.max(0, Math.min(x, endX - 1))});
                setLengthPickerTarget("right");
            } else {
                updateCharacter({imageLengthEndX: Math.min(imageWidth, Math.max(x, startX + 1))});
            }
            return;
        }

        const y = Math.round(imageHeight - (e.clientY - rect.top) * imageHeight / rect.height);

        if (y > imageHeight / 2) {
            updateCharacter({imageHeadY: Math.max(character.imageFeetY + 1, Math.min(y, imageHeight))});
        } else {
            updateCharacter({imageFeetY: Math.min(character.imageHeadY - 1, Math.max(y, 0))});
        }
    }

    const headOffset = (imageHeight - character.imageHeadY) * scale;
    const feetOffset = (imageHeight - character.imageFeetY) * scale;
    const lineWidth = imageWidth * scale;
    const startOffset = startX * scale;
    const endOffset = endX * scale;

    const closePicker = () => {
        setLengthPickerTarget("left");
        setSelectedCharacter(-1);
    };

    return (
        <Dialog
            open={isPicked}
            onClose={closePicker}
            maxWidth="sm"
            fullWidth
            aria-labelledby="crop-dialog-title"
        >
            <DialogTitle id="crop-dialog-title" sx={{pb: 0.5}}>
                {isLengthPicker ? "Adjust length boundaries" : "Adjust figure crop"}
            </DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
                    {isLengthPicker
                        ? "Choose an edge, then click the image to set its position."
                        : "Click near the head and feet to set the figure&apos;s measured height."}
                </Typography>
                {isLengthPicker && (
                    <Stack direction="row" spacing={1} sx={{mb: 2}}>
                        <Button
                            variant={lengthPickerTarget === "left" ? "contained" : "outlined"}
                            onClick={() => setLengthPickerTarget("left")}
                        >
                            Pick left edge
                        </Button>
                        <Button
                            variant={lengthPickerTarget === "right" ? "contained" : "outlined"}
                            onClick={() => setLengthPickerTarget("right")}
                        >
                            Pick right edge
                        </Button>
                    </Stack>
                )}
                <Stack direction="row" spacing={1.5} sx={{mb: 2}}>
                    <TextField
                        label={isLengthPicker ? "Left position" : "Head position"}
                        type="number"
                        size="small"
                        fullWidth
                        value={isLengthPicker ? startX : character.imageHeadY}
                        onChange={isLengthPicker
                            ? (event) => {
                                const value = parseInt(event.target.value, 10);
                                if (!Number.isNaN(value)) {
                                    updateCharacter({imageLengthStartX: Math.max(0, Math.min(value, endX - 1))});
                                }
                            }
                            : onChangeHead}
                    />
                    <TextField
                        label={isLengthPicker ? "Right position" : "Feet position"}
                        type="number"
                        size="small"
                        fullWidth
                        value={isLengthPicker ? endX : character.imageFeetY}
                        onChange={isLengthPicker
                            ? (event) => {
                                const value = parseInt(event.target.value, 10);
                                if (!Number.isNaN(value)) {
                                    updateCharacter({imageLengthEndX: Math.min(imageWidth, Math.max(value, startX + 1))});
                                }
                            }
                            : onChangeFeet}
                    />
                </Stack>

                <div className="picker-image-wrapper">
                    <div
                        className="picker-image-canvas"
                        style={{width: `${lineWidth}px`, height: `${selectorHeight}px`}}
                    >
                        <img
                            src={imageUrl}
                            alt="selected character"
                            width={lineWidth}
                            height={selectorHeight}
                            onClick={onClickImage}
                        />

                        {isLengthPicker ? (
                            <>
                                <div
                                    className="picker-character-length-line"
                                    style={{left: `${startOffset}px`, height: `${selectorHeight}px`}}
                                />
                                <div
                                    className="picker-character-length-line"
                                    style={{left: `${endOffset}px`, height: `${selectorHeight}px`}}
                                />
                            </>
                        ) : (
                            <>
                                <div
                                    className="picker-character-height-line"
                                    style={{top: `${headOffset}px`, width: `${lineWidth}px`}}
                                />
                                <div
                                    className="picker-character-height-line"
                                    style={{top: `${feetOffset}px`, width: `${lineWidth}px`}}
                                />
                            </>
                        )}
                    </div>

                </div>
            </DialogContent>
            <DialogActions sx={{px: 3, pb: 2.5}}>
                <Button onClick={closePicker}>Done</Button>
            </DialogActions>
        </Dialog>
    )
}