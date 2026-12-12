"use client";

import {useCallback, useContext, useEffect, useRef, useState} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import {emptyCharacter, CharactersContext, SelectedCharacterContext, FieldContext, type Character} from "./characters";
import {CharacterImageControls} from "./CharacterImageControls";

const GRID_INTERVALS_CM = [1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000];
const RULER_INTERVALS_CM = [2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000];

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
  zoom,
  borderHeightPx,
  isDraggable,
  onPositionChange,
}: {
  id: number;
  x: number;
  zoom: number;
  borderHeightPx: number;
  isDraggable: boolean;
  onPositionChange: (id: number, x: number) => void;
}) {

  const {fieldScaleHeightCM, fieldHeight} = useContext(FieldContext)

  const {characters} = useContext(CharactersContext)

  const character = characters[id] || emptyCharacter;
  const pixelsPerCM = fieldHeight / fieldScaleHeightCM;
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

  const charHeightPx = charHeightCM * pixelsPerCM;
  const scale = charHeightPx / scaleDimension;


  const y = -charFeetY * scale; // Y coordinate based on character's foot position
  const height = imageHeightY * scale; // Height of the image scaled to character's height
  const width = imageHeightX * scale;

  const yOffset = borderHeightPx - y - height + (character.fieldYCM ?? 0) * pixelsPerCM;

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
      Math.max(0, start.left + (event.clientX - start.clientX) / zoom) / pixelsPerCM,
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
    const [zoom, setZoom] = useState(1)
    const [pan, setPan] = useState({x: 0, y: 0})
    const [isPanning, setIsPanning] = useState(false)
    const rulerStart = useRef<{pointerId: number; point: {x: number; y: number}} | null>(null)
    const panStart = useRef<{
      pointerId: number;
      clientX: number;
      clientY: number;
      x: number;
      y: number;
    } | null>(null)
    const fieldViewportRef = useRef<HTMLDivElement>(null)
    const viewportState = useRef({zoom, pan})
    useEffect(() => {
        viewportState.current = {zoom, pan}
    }, [zoom, pan])


    const {
      borderHeightCM,
      fieldScaleHeightCM,
      fieldHeight,
      fieldFeetY,
      fieldDistanceCM,
      setBorderHeightCM,
    } = useContext(FieldContext)

    const pixelsPerCM = fieldHeight / fieldScaleHeightCM;
    const borderHeightPx = borderHeightCM * pixelsPerCM;
    const viewportHeight = borderHeightPx + fieldFeetY;
    const rulerPixelsPerCM = pixelsPerCM * zoom;
    const fieldBottomY = pan.y + borderHeightPx * zoom;
    const rulerStepCM = RULER_INTERVALS_CM.find(
      (step) => step * rulerPixelsPerCM >= 60,
    ) ?? RULER_INTERVALS_CM[RULER_INTERVALS_CM.length - 1];
    const firstHeightLabel = Math.max(
      0,
      Math.ceil((fieldBottomY - viewportHeight) / rulerPixelsPerCM / rulerStepCM) * rulerStepCM,
    );
    const lastHeightLabel = Math.min(
      borderHeightCM,
      Math.floor(fieldBottomY / rulerPixelsPerCM / rulerStepCM) * rulerStepCM,
    );
    const heightRulerLabels = Array.from(
      {length: Math.max(0, Math.floor((lastHeightLabel - firstHeightLabel) / rulerStepCM) + 1)},
      (_, index) => firstHeightLabel + index * rulerStepCM,
    );
    const gridStepCM = GRID_INTERVALS_CM.find(
      (step) => step * rulerPixelsPerCM >= 20,
    ) ?? GRID_INTERVALS_CM[GRID_INTERVALS_CM.length - 1];
    const gridStepPixels = gridStepCM * rulerPixelsPerCM;
    const firstGridLineIndex = Math.floor((fieldBottomY - viewportHeight) / gridStepPixels);
    const lastGridLineIndex = Math.ceil(fieldBottomY / gridStepPixels);
    const gridLines = Array.from(
      {length: Math.max(0, lastGridLineIndex - firstGridLineIndex + 1)},
      (_, index) => {
        const heightIndex = firstGridLineIndex + index;
        return {
          heightIndex,
          top: fieldBottomY - heightIndex * gridStepPixels,
        };
      },
    );

    const onChangeBorderHeightCM = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = Number(e.target.value);
        if (Number.isFinite(value) && value > 0) setBorderHeightCM(value);
    }

    const onCharacterPositionChange = (id: number, fieldX: number) => {
        const nextCharacters = [...characters];
        nextCharacters[id] = {...nextCharacters[id], fieldXCM: fieldX};
        setCharacters(nextCharacters);
    };

    const getRulerPoint = (e: React.PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        return {
          x: (e.clientX - rect.left - pan.x) / rulerPixelsPerCM,
          y: (e.clientY - rect.top - pan.y) / rulerPixelsPerCM,
        };
    };

    const onPointerDownField = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        if (isRulerEnabled) {
            const point = getRulerPoint(e);
            rulerStart.current = {pointerId: e.pointerId, point};
            setLine([point, point]);
            setLineLength(0);
        } else {
            panStart.current = {
              pointerId: e.pointerId,
              clientX: e.clientX,
              clientY: e.clientY,
              x: pan.x,
              y: pan.y,
            };
            setIsPanning(true);
        }
    };

    const onPointerMoveField = (e: React.PointerEvent<HTMLDivElement>) => {
        const startPan = panStart.current;
        if (startPan?.pointerId === e.pointerId) {
            const nextPan = {
              x: startPan.x + e.clientX - startPan.clientX,
              y: startPan.y + e.clientY - startPan.clientY,
            };
            viewportState.current = {zoom, pan: nextPan};
            setPan(nextPan);
            return;
        }
        const start = rulerStart.current;
        if (!start || start.pointerId !== e.pointerId) return;
        const point = getRulerPoint(e);
        setLine([start.point, point]);
        setLineLength(getDistance(start.point, point));
    };

    const stopMeasuring = (e: React.PointerEvent<HTMLDivElement>) => {
        if (rulerStart.current?.pointerId === e.pointerId) rulerStart.current = null;
        if (panStart.current?.pointerId === e.pointerId) {
            panStart.current = null;
            setIsPanning(false);
        }
    };

    const zoomTo = useCallback((requestedZoom: number, x: number, y: number) => {
        const current = viewportState.current;
        const nextZoom = Math.max(0.25, Math.min(4, requestedZoom));
        const zoomRatio = nextZoom / current.zoom;
        const nextPan = {
          x: x - (x - current.pan.x) * zoomRatio,
          y: y - (y - current.pan.y) * zoomRatio,
        };
        viewportState.current = {zoom: nextZoom, pan: nextPan};
        setPan(nextPan);
        setZoom(nextZoom);
    }, [setPan, setZoom]);

    useEffect(() => {
        const viewport = fieldViewportRef.current;
        if (!viewport) return;

        const onWheel = (event: WheelEvent) => {
            if (event.target instanceof Element && event.target.closest("[data-map-controls]")) return;
            event.preventDefault();
            const rect = viewport.getBoundingClientRect();
            const pointerX = event.clientX - rect.left;
            const pointerY = event.clientY - rect.top;
            const current = viewportState.current;
            zoomTo(current.zoom * Math.exp(-event.deltaY * 0.001), pointerX, pointerY);
        };

        viewport.addEventListener("wheel", onWheel, {passive: false});
        return () => viewport.removeEventListener("wheel", onWheel);
    }, [zoomTo]);

    const zoomByControl = (factor: number) => {
        const viewport = fieldViewportRef.current;
        if (!viewport) return;
        zoomTo(
          viewportState.current.zoom * factor,
          viewport.clientWidth / 2,
          viewport.clientHeight / 2,
        );
    };

    const resetView = () => {
        const nextPan = {x: 0, y: 0};
        viewportState.current = {zoom: 1, pan: nextPan};
        setZoom(1);
        setPan(nextPan);
    };

    return (
      <Box sx={{overflowX: "auto", borderRadius: 2}}>
        <Box
            ref={fieldViewportRef}
            className="field"
            style={{
              height: `${viewportHeight}px`,
              cursor: isRulerEnabled ? "crosshair" : isPanning ? "grabbing" : "grab",
            }}
            title={isRulerEnabled
              ? "Drag to measure; use the mouse wheel to zoom."
              : "Drag empty space to pan; use the mouse wheel to zoom."}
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
                data-map-controls=""
            >
                <TextField
                  label="Border height"
                  type="number"
                  size="small"
                  value={borderHeightCM}
                  onChange={onChangeBorderHeightCM}
                  sx={{width: 132}}
                  slotProps={{
                    input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                    htmlInput: {min: 0.1, step: "any"},
                  }}
                />
                <Box sx={{minWidth: 70}}>
                  <Typography variant="caption" color="text.secondary">Distance</Typography>
                  <Typography variant="body2" sx={{fontWeight: 700}}>
                    {isRulerEnabled
                      ? line.length < 2
                        ? "Drag to measure"
                        : `${Math.round(lineLength * 10) / 10} cm`
                      : "Drag field to pan; wheel to zoom"}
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
            <Paper
              elevation={2}
              sx={{
                position: "absolute",
                top: "50%",
                right: 12,
                zIndex: 100,
                p: 0.5,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: "translateY(-50%)",
              }}
              onClick={(event) => event.stopPropagation()}
              onPointerDown={(event) => event.stopPropagation()}
              data-map-controls=""
            >
              <IconButton size="small" aria-label="Zoom in" onClick={() => zoomByControl(1.2)}>
                +
              </IconButton>
              <Typography variant="caption">{Math.round(zoom * 100)}%</Typography>
              <IconButton size="small" aria-label="Zoom out" onClick={() => zoomByControl(1 / 1.2)}>
                -
              </IconButton>
              <Button size="small" onClick={resetView}>Reset</Button>
            </Paper>

            <Box
              className="field-map-content"
              style={{
                width: "100%",
                height: `${viewportHeight}px`,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            >
            {
                characters.map((e, index) => {

                    const x = 25 + fieldDistanceCM * index

                    return (
                        // <CharacterSettings key={index} id={index} />
                        <FieldImage
                          key={index}
                          id={index}
                          x={x}
                          zoom={zoom}
                          borderHeightPx={borderHeightPx}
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
                                x1={line[0].x * pixelsPerCM}
                                y1={line[0].y * pixelsPerCM}
                                x2={line[1].x * pixelsPerCM}
                                y2={line[1].y * pixelsPerCM}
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
                                    cx={p.x * pixelsPerCM}
                                    cy={p.y * pixelsPerCM}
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
            <div
              className="field-ground"
              style={{
                top: `${fieldBottomY}px`,
                height: `${fieldFeetY * zoom}px`,
              }}
            />
            {gridLines.map(({heightIndex, top}) => (
              <div
                key={heightIndex}
                className={`field-grid-line${gridStepCM >= 100 || heightIndex * gridStepCM % 100 === 0 ? " field-grid-line-major" : ""}`}
                style={{top: `${top}px`}}
              />
            ))}
            <div
              className="field-original-border"
              style={{
                left: `${pan.x}px`,
                top: `${pan.y}px`,
                width: `${zoom * 100}%`,
                height: `${borderHeightPx * zoom}px`,
              }}
            />
            <div className="field-height-axis" />
            {heightRulerLabels.map((heightCM) => (
              <Box
                key={heightCM}
                className="field-height-ruler-mark"
                style={{
                  top: `${fieldBottomY - heightCM * rulerPixelsPerCM}px`,
                }}
              >
                <Typography
                  component="span"
                  className="field-height-ruler-label"
                >
                  {heightCM}
                </Typography>
              </Box>
            ))}
            
        </Box>
      </Box>
    )
}


