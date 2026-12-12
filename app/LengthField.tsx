"use client";

import {useCallback, useContext, useEffect, useRef, useState} from "react";
import type {Dispatch, SetStateAction} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import {CharactersContext, FieldContext} from "./characters";

type LengthFieldProps = {
  borderLengthCM: number;
  setBorderLengthCM: Dispatch<SetStateAction<number>>;
};

type PositionedCharacter = {
  id: number;
  left: number;
  top: number;
  scale: number;
  height: number;
};

const GRID_INTERVALS_CM = [1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000];
const RULER_INTERVALS_CM = [2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000];

function LengthFigure({
  id,
  left,
  top,
  scale,
  height,
  zoom,
  isDraggable,
  onPositionChange,
}: PositionedCharacter & {
  zoom: number;
  isDraggable: boolean;
  onPositionChange: (id: number, top: number) => void;
}) {
  const {characters} = useContext(CharactersContext);
  const character = characters[id];
  const dragStart = useRef<{pointerId: number; clientY: number; top: number} | null>(null);
  const width = character.lengthImageWidth * scale;
  const startX = character.imageLengthStartX ?? 0;
  const endX = character.imageLengthEndX ?? character.lengthImageWidth;
  const visualEndX = character.lengthImageMirrored
    ? character.lengthImageWidth - startX
    : endX;
  const markX = left + visualEndX * scale;
  const labelY = Math.max(0, height / 2 - 12);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggable) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = {pointerId: event.pointerId, clientY: event.clientY, top};
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggable) return;
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    onPositionChange(
      id,
      Math.max(0, start.top + (event.clientY - start.clientY) / zoom),
    );
  };

  const stopDragging = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStart.current?.pointerId === event.pointerId) {
      dragStart.current = null;
    }
  };

  return (
    <Box
      className="length-character"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      style={{
        left: `${left}px`,
        top: `${top}px`,
        cursor: isDraggable ? "grab" : "default",
      }}
    >
      <img
        src={character.lengthImageUrl}
        alt={character.lengthName}
        width={width}
        height={height}
        draggable={false}
        style={{opacity: 1 - (character.lengthTransparency ?? 0) / 100}}
        className={character.lengthImageMirrored ? "field-character-image-mirrored" : undefined}
      />
      <Box
        className="length-character-mark"
        sx={{left: `${markX - left}px`, height: `${height}px`}}
      />
      <Typography
        component="span"
        className="length-character-value"
        sx={{left: `${markX - left + 10}px`, top: `${labelY}px`}}
      >
        {character.lengthCM} cm
      </Typography>
      <Typography
        component="span"
        className="length-character-name"
        sx={{top: `${height + 8}px`, width: `${width}px`}}
      >
        {character.lengthName}
      </Typography>
    </Box>
  );
}

export function LengthField({borderLengthCM, setBorderLengthCM}: LengthFieldProps) {
  const {characters, setCharacters} = useContext(CharactersContext);
  const {fieldHeight} = useContext(FieldContext);
  const [rulerPoints, setRulerPoints] = useState<{x: number; y: number}[]>([]);
  const [isRulerEnabled, setIsRulerEnabled] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({x: 0, y: 0});
  const [isPanning, setIsPanning] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  const rulerStart = useRef<{pointerId: number; point: {x: number; y: number}} | null>(null);
  const panStart = useRef<{
    pointerId: number;
    clientX: number;
    clientY: number;
    x: number;
    y: number;
  } | null>(null);
  const fieldViewportRef = useRef<HTMLDivElement>(null);
  const viewportState = useRef({zoom, pan});
  useEffect(() => {
    viewportState.current = {zoom, pan};
  }, [zoom, pan]);
  useEffect(() => {
    const viewport = fieldViewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() => setViewportWidth(viewport.clientWidth));
    observer.observe(viewport);
    setViewportWidth(viewport.clientWidth);
    return () => observer.disconnect();
  }, []);
  const rulerWidth = 720;
  const rulerStartX = 112;
  const pixelsPerCM = rulerWidth / 75;
  const fieldWidth = rulerStartX + Math.max(rulerWidth, borderLengthCM * pixelsPerCM) + 96;
  const defaultPixelsPerCM = rulerWidth / 75;
  const defaultTopCM = 128 / defaultPixelsPerCM;
  const defaultGapCM = 64 / defaultPixelsPerCM;
  const visibleWidth = viewportWidth || fieldWidth;

  const layout = characters.reduce<{
    positions: PositionedCharacter[];
    nextDefaultTopCM: number;
  }>((result, character, id) => {
    const startX = Math.max(0, Math.min(character.imageLengthStartX ?? 0, character.lengthImageWidth - 1));
    const endX = Math.max(
      startX + 1,
      Math.min(character.imageLengthEndX ?? character.lengthImageWidth, character.lengthImageWidth),
    );
    const topY = Math.max(0, Math.min(character.lengthImageTopY ?? 0, character.lengthImageHeight - 1));
    const bottomY = Math.max(
      topY + 1,
      Math.min(character.lengthImageBottomY ?? character.lengthImageHeight, character.lengthImageHeight),
    );
    const scaleDimension = character.lengthScaleAxis === "y"
      ? bottomY - topY
      : endX - startX;
    const imageScale = (character.lengthCM / scaleDimension) * pixelsPerCM;
    const height = character.lengthImageHeight * imageScale;
    const topCM = character.lengthFieldYCM ?? result.nextDefaultTopCM;
    const top = topCM * pixelsPerCM;
    const visualStartX = character.lengthImageMirrored
      ? character.lengthImageWidth - endX
      : startX;

    return {
      positions: [
        ...result.positions,
        {
          id,
          left: rulerStartX - visualStartX * imageScale + (character.lengthFieldXCM ?? 0) * pixelsPerCM,
          top,
          scale: imageScale,
          height,
        },
      ],
      nextDefaultTopCM: Math.max(
        result.nextDefaultTopCM,
        topCM + height / pixelsPerCM + defaultGapCM,
      ),
    };
  }, {positions: [], nextDefaultTopCM: defaultTopCM});
  const positionedCharacters = layout.positions;
  const contentHeightPx = Math.max(
    fieldHeight * 2,
    layout.nextDefaultTopCM * pixelsPerCM + 32 * pixelsPerCM / defaultPixelsPerCM,
    1000,
  );
  const viewportHeight = Math.max(fieldHeight * 2, 1000);
  const gridStepCM = GRID_INTERVALS_CM.find(
    (step) => step * pixelsPerCM * zoom >= 20,
  ) ?? GRID_INTERVALS_CM[GRID_INTERVALS_CM.length - 1];
  const rulerStepCM = RULER_INTERVALS_CM.find(
    (step) => step * pixelsPerCM * zoom >= 60,
  ) ?? RULER_INTERVALS_CM[RULER_INTERVALS_CM.length - 1];
  const firstGridLineIndex = Math.floor(
    (-pan.x / zoom - rulerStartX) / pixelsPerCM / gridStepCM,
  );
  const lastGridLineIndex = Math.ceil(
    (visibleWidth / zoom - pan.x / zoom - rulerStartX) / pixelsPerCM / gridStepCM,
  );
  const gridLines = Array.from(
    {length: Math.max(0, lastGridLineIndex - firstGridLineIndex + 1)},
    (_, index) => {
      const lengthIndex = firstGridLineIndex + index;
      return {
        lengthIndex,
        left: pan.x + (rulerStartX + lengthIndex * gridStepCM * pixelsPerCM) * zoom,
      };
    },
  );

  const onChangeScale = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(event.target.value);
    if (Number.isFinite(value) && value > 0) setBorderLengthCM(value);
  };

  const getRulerPoint = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left - pan.x) / zoom / pixelsPerCM,
      y: (event.clientY - rect.top - pan.y) / zoom / pixelsPerCM,
    };
  };

  const onPointerDownField = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    if (isRulerEnabled) {
      const point = getRulerPoint(event);
      rulerStart.current = {pointerId: event.pointerId, point};
      setRulerPoints([point, point]);
    } else {
      panStart.current = {
        pointerId: event.pointerId,
        clientX: event.clientX,
        clientY: event.clientY,
        x: pan.x,
        y: pan.y,
      };
      setIsPanning(true);
    }
  };

  const onPointerMoveField = (event: React.PointerEvent<HTMLDivElement>) => {
    const startPan = panStart.current;
    if (startPan?.pointerId === event.pointerId) {
      const nextPan = {
        x: startPan.x + event.clientX - startPan.clientX,
        y: startPan.y + event.clientY - startPan.clientY,
      };
      viewportState.current = {zoom, pan: nextPan};
      setPan(nextPan);
      return;
    }
    const start = rulerStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const point = getRulerPoint(event);
    setRulerPoints([start.point, point]);
  };

  const stopMeasuring = (event: React.PointerEvent<HTMLDivElement>) => {
    if (rulerStart.current?.pointerId === event.pointerId) rulerStart.current = null;
    if (panStart.current?.pointerId === event.pointerId) {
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

  const measuredLengthCM = rulerPoints.length === 2
    ? Math.hypot(
      rulerPoints[1].x - rulerPoints[0].x,
      rulerPoints[1].y - rulerPoints[0].y,
    )
    : 0;

  const onPositionChange = (id: number, top: number) => {
    const next = [...characters];
    const imageHeight = positionedCharacters[id]?.height ?? 0;
    next[id] = {
      ...next[id],
      lengthFieldYCM: Math.min(
        top / pixelsPerCM,
        Math.max(0, (contentHeightPx - imageHeight) / pixelsPerCM),
      ),
    };
    setCharacters(next);
  };

  const visibleStartCM = Math.max(0, (-pan.x / zoom - rulerStartX) / pixelsPerCM);
  const visibleEndCM = Math.min(
    borderLengthCM,
    (visibleWidth / zoom - pan.x / zoom - rulerStartX) / pixelsPerCM,
  );
  const firstRulerLabel = Math.ceil(visibleStartCM / rulerStepCM) * rulerStepCM;
  const lastRulerLabel = Math.floor(visibleEndCM / rulerStepCM) * rulerStepCM;
  const rulerLabels = Array.from(
    {length: Math.max(0, Math.floor((lastRulerLabel - firstRulerLabel) / rulerStepCM) + 1)},
    (_, index) => firstRulerLabel + index * rulerStepCM,
  );

  return (
    <>
      <Box sx={{overflowX: "auto", borderRadius: 2}}>
        <Box
          ref={fieldViewportRef}
          className="length-field"
          onPointerDown={onPointerDownField}
          onPointerMove={onPointerMoveField}
          onPointerUp={stopMeasuring}
          onPointerCancel={stopMeasuring}
          style={{
            height: `${viewportHeight}px`,
            cursor: isRulerEnabled ? "crosshair" : isPanning ? "grabbing" : "grab",
          }}
          title={isRulerEnabled
            ? "Drag to measure; use the mouse wheel to zoom."
            : "Drag empty space to pan; use the mouse wheel to zoom."}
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
              label="Border length"
              type="number"
              size="small"
              value={borderLengthCM}
              onChange={onChangeScale}
              sx={{width: 150}}
              slotProps={{
                input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                htmlInput: {min: 1, step: "any"},
              }}
            />
            <Box sx={{minWidth: 100}}>
              <Typography variant="caption" color="text.secondary">Distance</Typography>
              <Typography variant="body2" sx={{fontWeight: 700}}>
                {isRulerEnabled
                  ? rulerPoints.length === 2
                    ? `${Math.round(measuredLengthCM * 10) / 10} cm`
                    : "Drag to measure"
                  : "Drag empty space to pan; wheel to zoom"}
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={isRulerEnabled}
                  onChange={(event) => {
                    setIsRulerEnabled(event.target.checked);
                    setRulerPoints([]);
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
            className="length-negative-ground"
            style={{width: `${Math.max(0, pan.x + rulerStartX * zoom)}px`}}
          />
          {gridLines.map(({lengthIndex, left}) => (
            <div
              key={lengthIndex}
              className={`length-grid-line${gridStepCM >= 100 || lengthIndex * gridStepCM % 100 === 0 ? " length-grid-line-major" : ""}`}
              style={{left: `${left}px`}}
            />
          ))}
          <div
            className="field-original-border length-original-border"
            style={{
              left: `${pan.x}px`,
              top: `${pan.y}px`,
              width: `${(rulerStartX + borderLengthCM * pixelsPerCM) * zoom}px`,
              height: `${viewportHeight * zoom}px`,
            }}
          />
          <Box
            className="length-map-content"
            style={{
              width: `${fieldWidth}px`,
              height: `${contentHeightPx}px`,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            <Box className="length-axis" sx={{left: `${rulerStartX}px`}} />

            {positionedCharacters.map((position) => (
              <LengthFigure
                key={position.id}
                {...position}
                zoom={zoom}
                isDraggable={!isRulerEnabled}
                onPositionChange={onPositionChange}
              />
            ))}
            <svg
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                zIndex: 4,
                pointerEvents: "none",
              }}
            >
              {rulerPoints.length === 2 && (
                <line
                  x1={rulerPoints[0].x * pixelsPerCM}
                  y1={rulerPoints[0].y * pixelsPerCM}
                  x2={rulerPoints[1].x * pixelsPerCM}
                  y2={rulerPoints[1].y * pixelsPerCM}
                  stroke="#ff3b30"
                  strokeWidth="2"
                />
              )}
              {rulerPoints.map((point, index) => (
                <circle
                  key={index}
                  cx={point.x * pixelsPerCM}
                  cy={point.y * pixelsPerCM}
                  r={3}
                  fill="#007aff"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              ))}
            </svg>
          </Box>
          {rulerLabels.map((label) => (
            <Typography
              key={label}
              variant="caption"
              className="length-ruler-label"
              style={{
                left: `${pan.x + (rulerStartX + label * pixelsPerCM) * zoom}px`,
                top: 92,
              }}
            >
              {label}
            </Typography>
          ))}
        </Box>
      </Box>
    </>
  );
}