"use client";

import {useContext, useState} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import {CharacterImageControls} from "./CharacterImageControls";
import {CharactersContext, SelectedCharacterContext, newCharacter, reorderCharacters, type Character} from "./characters";
import {LengthField} from "./LengthField";
import {Picker} from "./Picker";

export function LengthComparator() {
  const {characters, setCharacters} = useContext(CharactersContext);
  const {setSelectedCharacter} = useContext(SelectedCharacterContext);
  const [borderLengthCM, setBorderLengthCM] = useState(75);

  const updateCharacter = (index: number, patch: Partial<Character>) => {
    const next = [...characters];
    next[index] = {...next[index], ...patch};
    setCharacters(next);
  };

  const onChangeLength = (index: number, value: string) => {
    const length = Number(value);
    if (Number.isFinite(length) && length > 0) {
      updateCharacter(index, {lengthCM: length});
    }
  };

  const onChangeLengthOffset = (index: number, value: string) => {
    const offset = Number(value);
    if (Number.isFinite(offset)) {
      updateCharacter(index, {lengthFieldXCM: offset});
    }
  };

  const onChangeTransparency = (index: number, value: string) => {
    const transparency = Number(value);
    if (Number.isFinite(transparency)) {
      updateCharacter(index, {lengthTransparency: Math.round(Math.max(0, Math.min(transparency, 100)))});
    }
  };

  const addFigure = () => setCharacters([...characters, newCharacter()]);

  const handleDragStart = (index: number) => (event: React.DragEvent<HTMLButtonElement>) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  };

  const handleDrop = (index: number) => (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const draggedIndex = event.dataTransfer.getData("text/plain");
    if (draggedIndex === "") return;
    setCharacters(reorderCharacters(characters, Number(draggedIndex), index));
  };

  return (
    <Stack spacing={{xs: 3, md: 4}}>
      <Box>
        <Typography variant="h4" component="h1" sx={{fontWeight: 750, letterSpacing: "-0.035em"}}>
          Length chart
        </Typography>
        <Typography color="text.secondary">
          Compare object lengths on a vertical field. Drag figures to arrange them, drag empty space to pan, and use the mouse wheel to zoom. In ruler mode, drag to measure a distance.
        </Typography>
      </Box>

      <Stack
        direction="row"
        useFlexGap
        sx={{flexWrap: "wrap", alignItems: "stretch", gap: 1.5}}
      >
        {characters.map((character, index) => (
          <Card
            key={character.id ?? index}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
            }}
            onDrop={handleDrop(index)}
            sx={{flex: "1 1 220px", maxWidth: 360}}
          >
            <CardContent sx={{p: 2, "&:last-child": {pb: 2}}}>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
                  <Box
                    component="img"
                    src={character.lengthImageUrl}
                    alt=""
                    sx={{
                      width: 52,
                      height: 64,
                      objectFit: "contain",
                      borderRadius: 2,
                      bgcolor: "#f0f5f3",
                    }}
                  />
                  <Button
                    color="inherit"
                    size="small"
                    draggable
                    onDragStart={handleDragStart(index)}
                    aria-label={`Drag to reorder figure ${index + 1}`}
                    title="Drag to reorder"
                    sx={{minWidth: 32, px: 0.75, cursor: "grab"}}
                  >
                    ⠿
                  </Button>
                  <Box sx={{minWidth: 0, flex: 1}}>
                    <Typography variant="caption" color="text.secondary" sx={{fontWeight: 700}}>
                      FIGURE {index + 1}
                    </Typography>
                    <TextField
                      size="small"
                      fullWidth
                      variant="standard"
                      value={character.lengthName}
                      onChange={(event) => updateCharacter(index, {lengthName: event.target.value})}
                      slotProps={{htmlInput: {"aria-label": `Figure ${index + 1} name`}}}
                    />
                  </Box>
                </Stack>
                <CharacterImageControls id={index} orientation="length" />
                <TextField
                  type="number"
                  size="small"
                  label="Length"
                  value={character.lengthCM}
                  onChange={(event) => onChangeLength(index, event.target.value)}
                  slotProps={{
                    input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                    htmlInput: {min: 0.1, step: "any"},
                  }}
                  fullWidth
                />
                <TextField
                  type="number"
                  size="small"
                  label="Transparency"
                  value={character.lengthTransparency ?? 0}
                  onChange={(event) => onChangeTransparency(index, event.target.value)}
                  slotProps={{
                    input: {endAdornment: <InputAdornment position="end">%</InputAdornment>},
                    htmlInput: {min: 0, max: 100, step: 1},
                  }}
                  fullWidth
                />
                <TextField
                  type="number"
                  size="small"
                  label="X offset"
                  value={character.lengthFieldXCM ?? 0}
                  onChange={(event) => onChangeLengthOffset(index, event.target.value)}
                  slotProps={{
                    input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                    htmlInput: {step: "any"},
                  }}
                  fullWidth
                />
                <Button variant="outlined" onClick={() => setSelectedCharacter(index)}>
                  Adjust crop
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))}
        <Button
          variant="outlined"
          onClick={addFigure}
          sx={{minWidth: 150, minHeight: 120, borderStyle: "dashed"}}
        >
          + Add figure
        </Button>
      </Stack>

      <Card component="section" aria-label="Length comparison">
        <CardContent sx={{p: {xs: 2, sm: 3}, "&:last-child": {pb: {xs: 2, sm: 3}}}}>
          <Stack spacing={2}>
            <Box>
              <Typography variant="h6" sx={{fontWeight: 700}}>Length comparison</Typography>
              <Typography variant="body2" color="text.secondary">
                The left crop edges share a start line; lengths are marked at each right edge.
              </Typography>
            </Box>
            <LengthField borderLengthCM={borderLengthCM} setBorderLengthCM={setBorderLengthCM} />
          </Stack>
        </CardContent>
      </Card>

      <Picker orientation="length" />
    </Stack>
  );
}