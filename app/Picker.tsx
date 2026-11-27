"use client";

import type {ChangeEvent, MouseEvent} from "react";
import {useContext} from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import {emptyCharacter, CharactersContext, SelectedCharacterContext, type Character} from "./characters";

export function Picker() {
    const {selectedCharacter, setSelectedCharacter} = useContext(SelectedCharacterContext)
    const {characters, setCharacters} = useContext(CharactersContext);

    const isPicked = selectedCharacter != -1;
    const character = characters[selectedCharacter] || emptyCharacter
    const selectorHeight = 400;
    const scale = selectorHeight / character.imageHeight;

    const updateCharacter = (patch: Partial<Character>) => {
        const next = [...characters];
        next[selectedCharacter] = { ...(next[selectedCharacter] || emptyCharacter), ...patch };
        setCharacters(next);
    };

    const onClickClose = () => {
        setSelectedCharacter(-1)
    }

    const onChangeHead = (e: ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        updateCharacter({ imageHeadY: value });
    };

    const onChangeFeet = (e: ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        updateCharacter({ imageFeetY: value });
    };

    const onClickImage = (e: MouseEvent<HTMLImageElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();

        const y = selectorHeight - Math.round(e.clientY - rect.top);


        if (y > selectorHeight/2) {
            updateCharacter({ imageHeadY: Math.round(y / scale) });
        } else {
            updateCharacter({ imageFeetY: Math.round(y / scale) });
        }
    }

    const headOffset = (character.imageHeight - character.imageHeadY) * scale;
    const feetOffset = (character.imageHeight - character.imageFeetY) * scale;
    const lineWidth = character.imageWidth * scale;

    return (
        <Dialog
            open={isPicked}
            onClose={() => setSelectedCharacter(-1)}
            maxWidth="sm"
            fullWidth
            aria-labelledby="crop-dialog-title"
        >
            <DialogTitle id="crop-dialog-title" sx={{pb: 0.5}}>
                Adjust figure crop
            </DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
                    Click near the head and feet to set the figure&apos;s measured height.
                </Typography>
                <Stack direction="row" spacing={1.5} sx={{mb: 2}}>
                    <TextField
                        label="Head position"
                        type="number"
                        size="small"
                        fullWidth
                        value={character.imageHeadY}
                        onChange={onChangeHead}
                    />
                    <TextField
                        label="Feet position"
                        type="number"
                        size="small"
                        fullWidth
                        value={character.imageFeetY}
                        onChange={onChangeFeet}
                    />
                </Stack>

                <div className="picker-image-wrapper">
                    <img 
                        src={character.imageUrl} 
                        alt="selected character" 
                        width={character.imageWidth * scale} 
                        height={selectorHeight}
                        onClick={onClickImage}
                    ></img>

                    <div 
                        className="picker-character-height-line"
                        style={{
                            position: 'absolute',
                            top: `${headOffset}px`,
                            width: `${lineWidth}px`,
                        }}
                    />
                    <div 
                        className="picker-character-height-line"
                        style={{
                            position: 'absolute',
                            top: `${feetOffset}px`,
                            width: `${lineWidth}px`,
                        }}
                    />

                </div>
            </DialogContent>
            <DialogActions sx={{px: 3, pb: 2.5}}>
                <Button onClick={onClickClose}>Done</Button>
            </DialogActions>
        </Dialog>
    )
}