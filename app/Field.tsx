"use client";

import {useContext, useRef, useState} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import {emptyCharacter, CharactersContext, SelectedCharacterContext, FieldContext, type Character} from "./characters";
import {CharacterImageControls} from "./CharacterImageControls";

export function CharacterSettings({
  id,
  onDragStart,
  onDragOver,
  onDrop,
}: {
  id: number;
  onDragStart: React.DragEventHandler<HTMLButtonElement>;
  onDragOver: React.DragEventHandler<HTMLDivElement>;
  onDrop: React.DragEventHandler<HTMLDivElement>;
}) {

  const {setSelectedCharacter} = useContext(SelectedCharacterContext);


  const {characters, setCharacters} = useContext(CharactersContext);
  const character = characters[id] || emptyCharacter;


  const updateCharacter = (patch: Partial<Character>) => {
    const next = [...characters];
    next[id] = { ...(next[id] || emptyCharacter), ...patch };
    setCharacters(next);
  };

  const onChangeHeight = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") return;
    const value = Number(e.target.value);
    if (Number.isFinite(value)) updateCharacter({heightCM: value});
  };

  const onChangeFieldY = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (Number.isFinite(value)) updateCharacter({fieldYCM: value});
  };

  const onChangeTransparency = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (Number.isFinite(value)) {
      updateCharacter({heightTransparency: Math.round(Math.max(0, Math.min(value, 100)))});
    }
  };

  const closeCharacter = () => {
    setCharacters(characters.filter((_, characterIndex) => characterIndex !== id));
  }

  const selectCharacter = () => {
    setSelectedCharacter(id);
  };
  
  return (
    <Card
      onDragOver={onDragOver}
      onDrop={onDrop}
      sx={{flex: {xs: "1 1 100%", sm: "1 1 320px"}, maxWidth: {sm: 430}}}
    >
      <CardContent sx={{p: 2.5, "&:last-child": {pb: 2.5}}}>
        <Stack spacing={2.25}>
          <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
            <Box
              component="img"
              src={character.imageUrl}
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
              onDragStart={onDragStart}
              aria-label={`Drag to reorder figure ${id + 1}`}
              title="Drag to reorder"
              sx={{minWidth: 32, px: 0.75, cursor: "grab"}}
            >
              ⠿
            </Button>
            <Box sx={{minWidth: 0, flex: 1}}>
              <Typography variant="caption" color="text.secondary" sx={{fontWeight: 650}}>
                FIGURE {id + 1}
              </Typography>
              <TextField
                size="small"
                fullWidth
                variant="standard"
                value={character.name}
                onChange={(event) => updateCharacter({name: event.target.value})}
                slotProps={{htmlInput: {"aria-label": `Figure ${id + 1} name`}}}
              />
            </Box>
            <Button color="inherit" size="small" onClick={closeCharacter} aria-label={`Remove figure ${id + 1}`}>
              Remove
            </Button>
          </Stack>

          <Divider />

          <CharacterImageControls id={id} />

          <Stack direction="row" spacing={1.25} sx={{alignItems: "flex-start"}}>
            <TextField
              label="Height"
              type="number"
              size="small"
              value={character.heightCM}
              onChange={onChangeHeight}
              sx={{flex: 1, minWidth: 100}}
              slotProps={{
                input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                htmlInput: {step: "any"},
              }}
            />
            <TextField
              label="Y offset"
              type="number"
              size="small"
              value={character.fieldYCM ?? 0}
              onChange={onChangeFieldY}
              sx={{flex: 1, minWidth: 100}}
              slotProps={{
                input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                htmlInput: {step: "any"},
              }}
            />
            <Button
              variant="contained"
              sx={{minHeight: 40, minWidth: 112, px: 2, whiteSpace: "nowrap"}}
              onClick={selectCharacter}
            >
              Adjust crop
            </Button>
          </Stack>
          <TextField
            label="Transparency"
            type="number"
            size="small"
            value={character.heightTransparency ?? 0}
            onChange={onChangeTransparency}
            sx={{maxWidth: 160}}
            slotProps={{
              input: {endAdornment: <InputAdornment position="end">%</InputAdornment>},
              htmlInput: {min: 0, max: 100, step: 1},
            }}
          />
        </Stack>
      </CardContent>
    </Card>
  )
}


function FieldImage({
  id,
  x,
  isDraggable,
  onPositionChange,
}: {
  id: number;
  x: number;
  isDraggable: boolean;
  onPositionChange: (id: number, x: number) => void;
}) {

  const {fieldHeightCM, fieldHeight} = useContext(FieldContext)

  const {characters} = useContext(CharactersContext)

  const character = characters[id] || emptyCharacter;
  const pixelsPerCM = fieldHeight / fieldHeightCM;
  const left = (character.fieldXCM ?? x) * pixelsPerCM;
  const dragStart = useRef<{pointerId: number; clientX: number; left: number} | null>(null);

  // const imageUrl = '/ych.png';
  const imageUrl = character.imageUrl;
  const charHeightCM = character.heightCM;
  const imageHeightY = character.imageHeight;
  const imageHeightX = character.imageWidth;
  const charFeetY = character.imageFeetY;
  const charHeadY = character.imageHeadY;
  const cropWidthX = Math.max(1, character.imageCropRightX - character.imageCropLeftX);
  const cropHeightY = Math.max(1, charHeadY - charFeetY);
  const scaleDimension = character.heightScaleAxis === "x" ? cropWidthX : cropHeightY;

  const charHeightPx = (charHeightCM / fieldHeightCM) * fieldHeight;
  const scale = charHeightPx / scaleDimension;


  const y = -charFeetY * scale; // Y coordinate based on character's foot position
  const height = imageHeightY * scale; // Height of the image scaled to character's height
  const width = imageHeightX * scale;

  const yOffset = fieldHeight - y - height + (character.fieldYCM ?? 0) * pixelsPerCM;

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggable) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = {pointerId: event.pointerId, clientX: event.clientX, left};
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggable) return;
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    onPositionChange(
      id,
      Math.max(0, start.left + event.clientX - start.clientX) / pixelsPerCM,
    );
  };

  const stopDragging = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStart.current?.pointerId === event.pointerId) {
      dragStart.current = null;
    }
  };

  const nameYOffset = height;
  const heightLineYOffset = (imageHeightY - charHeadY) * scale;
  // useEffect(() => {
  // console.log('count изменился:', characters);
  // // побочный эффект при изменении count
  // }, [characters]); // ← массив зависимостей


  return (
    <div 
        className="field-character"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        style={{
                position: 'absolute',
                left: `${left}px`,
                top: `${yOffset}px`,
                cursor: isDraggable ? "grab" : "default",
            }}
        >
        <img
            src={imageUrl}
            alt="Positioned"
            width={width}
            height={height}
            style={{opacity: 1 - (character.heightTransparency ?? 0) / 100}}
            className={`field-character-image${character.imageMirrored ? " field-character-image-mirrored" : ""}`}
            draggable={false}
            
        ></img>
        <div 
            className="field-character-name"
            style={{
                position: 'absolute',
                top: `${nameYOffset}px`,
                width: `${width}px`,
            }}>
            {character.name}
        </div>
        <div 
            className="field-character-height-line"
            style={{
                position: 'absolute',
                top: `${heightLineYOffset}px`,
                width: `${width}px`,
            }}
        />
        <div 
            className="field-character-height"
            style={{
                position: 'absolute',
                top: `${heightLineYOffset-20}px`,
                width: `${width}px`,
            }}
        >
            {character.heightCM}
        </div>
    </div>
      )
}


function getDistance(p1: {x: number; y: number}, p2: {x: number; y: number}) {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}


export function Field() {

    const {characters, setCharacters} = useContext(CharactersContext);

    const [line, setLine] = useState<{x: number; y: number}[]>([])
    const [lineLength, setLineLength] = useState(0)
    const [isRulerEnabled, setIsRulerEnabled] = useState(false)
    const rulerStart = useRef<{pointerId: number; point: {x: number; y: number}} | null>(null)



    const {fieldHeightCM, fieldHeight, fieldFeetY, fieldDistanceCM, setFieldHeightCM} = useContext(FieldContext)

    const pxPer10cm = (10 / fieldHeightCM) * fieldHeight;
    const pxPer100cm = (100 / fieldHeightCM) * fieldHeight;

    const onChangeFieldHeightCM = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = Number(e.target.value);
        if (Number.isFinite(value) && value > 0) setFieldHeightCM(value);
    }

    const onCharacterPositionChange = (id: number, fieldX: number) => {
        const nextCharacters = [...characters];
        nextCharacters[id] = {...nextCharacters[id], fieldXCM: fieldX};
        setCharacters(nextCharacters);
    };

    const getRulerPoint = (e: React.PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        return {
          x: Math.round(e.clientX - rect.left),
          y: Math.round(e.clientY - rect.top),
        };
    };

    const onPointerDownField = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isRulerEnabled || e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const point = getRulerPoint(e);
        rulerStart.current = {pointerId: e.pointerId, point};
        setLine([point, point]);
        setLineLength(0);
    };

    const onPointerMoveField = (e: React.PointerEvent<HTMLDivElement>) => {
        const start = rulerStart.current;
        if (!start || start.pointerId !== e.pointerId) return;
        const point = getRulerPoint(e);
        setLine([start.point, point]);
        setLineLength(getDistance(start.point, point));
    };

    const stopMeasuring = (e: React.PointerEvent<HTMLDivElement>) => {
        if (rulerStart.current?.pointerId !== e.pointerId) return;
        rulerStart.current = null;
    };

    return (
      <Box sx={{overflowX: "auto", borderRadius: 2}}>
        <Box
            className="field"
            sx={{minWidth: 720}}
            style={{height: `${fieldHeight+fieldFeetY}px`}}
            onPointerDown={onPointerDownField}
            onPointerMove={onPointerMoveField}
            onPointerUp={stopMeasuring}
            onPointerCancel={stopMeasuring}
        >
            <Paper
                elevation={2}
                sx={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  zIndex: 100,
                  p: 1.25,
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                }}
                onClick={(event) => event.stopPropagation()}
                onPointerDown={(event) => event.stopPropagation()}
            >
                <TextField
                  label="Scale height"
                  type="number"
                  size="small"
                  value={fieldHeightCM}
                  onChange={onChangeFieldHeightCM}
                  sx={{width: 132}}
                  slotProps={{
                    input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                    htmlInput: {min: 0.1, step: "any"},
                  }}
                />
                <Box sx={{minWidth: 70}}>
                  <Typography variant="caption" color="text.secondary">Distance</Typography>
                  <Typography variant="body2" sx={{fontWeight: 700}}>
                    {isRulerEnabled && line.length < 2
                      ? "Drag to measure"
                      : `${Math.round(lineLength / fieldHeight * fieldHeightCM*10)/10} cm`}
                  </Typography>
                </Box>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={isRulerEnabled}
                      onChange={(event) => {
                        setIsRulerEnabled(event.target.checked);
                        setLine([]);
                        setLineLength(0);
                        rulerStart.current = null;
                      }}
                    />
                  }
                  label={<Typography variant="body2">{isRulerEnabled ? "Ruler mode" : "Drag mode"}</Typography>}
                  sx={{mr: 0}}
                />
            </Paper>

            <div className="field-background"
                style={{ bottom: `${fieldFeetY}px`, height: `${fieldHeight}px`,
                backgroundImage: `
                    repeating-linear-gradient(
                    to top,
                    transparent 0,
                    transparent ${pxPer10cm - 1}px,
                    rgba(0,0,0,0.12) ${pxPer10cm - 1}px,
                    rgba(0,0,0,0.12) ${pxPer10cm}px
                    ),
                    repeating-linear-gradient(
                    to top,
                    transparent 0,
                    transparent ${pxPer100cm - 1}px,
                    rgba(0,0,0,0.34) ${pxPer100cm - 1}px,
                    rgba(0,0,0,0.34) ${pxPer100cm}px
                    )
                `, }}>
            </div>
            <div
                className="field-background-floor"
                style={{
                    height: fieldFeetY
                }}>
            </div>

            {
                characters.map((e, index) => {

                    const x = 5 + fieldDistanceCM * index

                    return (
                        // <CharacterSettings key={index} id={index} />
                        <FieldImage
                          key={index}
                          id={index}
                          x={x}
                          isDraggable={!isRulerEnabled}
                          onPositionChange={onCharacterPositionChange}
                        />
        
                    )
                })
            }

            <svg
                style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 99,
          pointerEvents: 'none'
                }}>
                { line.length == 2 && (
                            <line 
                                x1={line[0].x} 
                                y1={line[0].y} 
                                x2={line[1].x} 
                                y2={line[1].y}
                                stroke="#ff3b30"
                                strokeWidth="2"
                            >

                            </line>

                        )
                }
                {
                line.map((p, index) => {
                        return (
                                <circle key={index}
                                    cx={p.x}
                                    cy={p.y}
                                    r={3}
                                    fill="#007aff"
                                    stroke="#ffffff"
                                    strokeWidth="2"
                                    
                                />
                        )
                    })
                }
            </svg>
            
        </Box>
      </Box>
    )
}


