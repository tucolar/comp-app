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

export function CharacterSettings({id}: {id: number}) {

  const {setSelectedCharacter} = useContext(SelectedCharacterContext);


  const {characters, setCharacters} = useContext(CharactersContext);
  const character = characters[id] || emptyCharacter;
  const [isRotating, setIsRotating] = useState(false);


  const updateCharacter = (patch: Partial<Character>) => {
    const next = [...characters];
    next[id] = { ...(next[id] || emptyCharacter), ...patch };
    setCharacters(next);
  };

  const onChangeHeight = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    updateCharacter({ heightCM: Number.isNaN(value) ? emptyCharacter.heightCM : value });
  };

  const onChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const previewUrl = URL.createObjectURL(file);

    void rotateImage90Clockwise(previewUrl).then((rotated) => {
      URL.revokeObjectURL(previewUrl);

      const next = [...characters];
      const prev = next[id] || emptyCharacter;

      if (prev.imageUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(prev.imageUrl);
      }

      next[id] = {
        ...prev,
        imageUrl: rotated.url,
        imageHeight: rotated.height,
        imageWidth: rotated.width,
        imageFeetY: 0,
        imageHeadY: rotated.height,
        imageLengthStartX: 0,
        imageLengthEndX: rotated.width,
      };

      setCharacters([...next]);
    }).catch(() => {
      const img = new window.Image();
      img.onload = () => {
        const next = [...characters];
        const prev = next[id] || emptyCharacter;

        if (prev.imageUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(prev.imageUrl);
        }

        next[id] = {
          ...prev,
          imageUrl: previewUrl,
          imageHeight: img.naturalHeight,
          imageWidth: img.naturalWidth,
          imageFeetY: 0,
          imageHeadY: img.naturalHeight,
          imageLengthStartX: 0,
          imageLengthEndX: img.naturalWidth,
        };

        setCharacters([...next]);
      };
      img.src = previewUrl;
    });
  };

  const rotateCharacterImage = async () => {
    if (isRotating) return;
    setIsRotating(true);

    try {
      const rotated = await rotateImage90Clockwise(character.imageUrl);
      const next = [...characters];
      const prev = next[id] || emptyCharacter;

      if (prev.imageUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(prev.imageUrl);
      }

      next[id] = {
        ...prev,
        imageUrl: rotated.url,
        imageHeight: rotated.height,
        imageWidth: rotated.width,
        imageFeetY: 0,
        imageHeadY: rotated.height,
        imageLengthStartX: 0,
        imageLengthEndX: rotated.width,
      };

      setCharacters([...next]);
    } catch (error) {
      console.error("Could not rotate image", error);
    } finally {
      setIsRotating(false);
    }
  };

  const closeCharacter = () => {
    setCharacters(characters.filter((_, characterIndex) => characterIndex !== id));
  }

  const selectCharacter = () => {
    setSelectedCharacter(id);
  };
  
  return (
    <Card sx={{flex: {xs: "1 1 100%", sm: "1 1 320px"}, maxWidth: {sm: 430}}}>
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

          <Stack spacing={1}>
            <Typography variant="subtitle2" sx={{fontWeight: 700}}>Image</Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: "wrap"}}>
              <Button variant="outlined" component="label" size="small">
                Choose image
                <input hidden type="file" accept="image/*" onChange={onChangeFile} />
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={() => void rotateCharacterImage()}
                disabled={isRotating}
              >
                {isRotating ? "Rotating..." : "Rotate 90°"}
              </Button>
            </Stack>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={character.imageMirrored ?? false}
                  onChange={(event) => updateCharacter({imageMirrored: event.target.checked})}
                />
              }
              label={<Typography variant="body2">Mirror image</Typography>}
            />
          </Stack>

          <Stack direction="row" spacing={1.25} sx={{alignItems: "flex-start"}}>
            <TextField
              label="Height"
              type="number"
              size="small"
              value={character.heightCM}
              onChange={onChangeHeight}
              sx={{flex: 1, minWidth: 100}}
              slotProps={{input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>}}}
            />
            <Button
              variant="contained"
              sx={{minHeight: 40, minWidth: 112, px: 2, whiteSpace: "nowrap"}}
              onClick={selectCharacter}
            >
              Adjust crop
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}


function FieldImage({id, x, onPositionChange}: {id: number; x: number; onPositionChange: (id: number, x: number) => void}) {

  const {fieldHeightCM, fieldHeight} = useContext(FieldContext)

  const {characters} = useContext(CharactersContext)

  const character = characters[id] || emptyCharacter;
  const left = character.fieldX ?? 10 + x;
  const dragStart = useRef<{pointerId: number; clientX: number; left: number} | null>(null);

  // const imageUrl = '/ych.png';
  const imageUrl = character.imageUrl;
  const charHeightCM = character.heightCM;
  const imageHeightY = character.imageHeight;
  const imageHeightX = character.imageWidth;
  const charFeetY = character.imageFeetY;
  const charHeadY = character.imageHeadY;
  const charHeightY = charHeadY - charFeetY;

  const charHeightPx = (charHeightCM / fieldHeightCM) * fieldHeight;
  const scale = charHeightPx / charHeightY;


  const y = -charFeetY * scale; // Y coordinate based on character's foot position
  const height = imageHeightY * scale; // Height of the image scaled to character's height
  const width = imageHeightX * scale;

  const yOffset = fieldHeight - y - height ; // Adjust Y coordinate to position the image correctly within the field

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = {pointerId: event.pointerId, clientX: event.clientX, left};
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    onPositionChange(id, Math.max(0, start.left + event.clientX - start.clientX));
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
        onClick={(event) => event.stopPropagation()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        style={{
                position: 'absolute',
                left: `${left}px`,
                top: `${yOffset}px`,
            }}
        >
        <img
            src={imageUrl}
            alt="Positioned"
            width={width}
            height={height}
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



    const {fieldHeightCM, fieldHeight, fieldFeetY, fieldDistance, setFieldHeightCM} = useContext(FieldContext)

    const pxPer10cm = (10 / fieldHeightCM) * fieldHeight;
    const pxPer100cm = (100 / fieldHeightCM) * fieldHeight;

    const onChangeFieldHeightCM = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        if (!Number.isNaN(value) && value > 0) setFieldHeightCM(value);
    }

    const onCharacterPositionChange = (id: number, fieldX: number) => {
        const nextCharacters = [...characters];
        nextCharacters[id] = {...nextCharacters[id], fieldX};
        setCharacters(nextCharacters);
    };

    const onClickField = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();

        // Координаты клика в пикселях от левого верхнего угла картинки
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);

        console.log(x, y, line)

        

        if (line.length > 1) {
            setLine([]);
        } else {
            setLine([...line, {x: x, y: y}]);

            console.log(line)

            if (line.length > 0) {
                setLineLength(getDistance(line[0], {x:x, y:y}))
            }

        }

    }

    return (
      <Box sx={{overflowX: "auto", borderRadius: 2}}>
        <Box
            className="field"
            sx={{minWidth: 720, bgcolor: "#fbfcfc", borderRadius: 2, overflow: "hidden"}}
            style={{height: `${fieldHeight+fieldFeetY}px`}}
            onClick={onClickField}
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
            >
                <TextField
                  label="Scale height"
                  type="number"
                  size="small"
                  value={fieldHeightCM}
                  onChange={onChangeFieldHeightCM}
                  sx={{width: 132}}
                  slotProps={{input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>}}}
                />
                <Box sx={{minWidth: 70}}>
                  <Typography variant="caption" color="text.secondary">Distance</Typography>
                  <Typography variant="body2" sx={{fontWeight: 700}}>
                    {Math.round(lineLength / fieldHeight * fieldHeightCM*10)/10} cm
                  </Typography>
                </Box>
            </Paper>

            <div className="field-background"
                style={{ bottom: `${fieldFeetY}px`, height: `${fieldHeight}px`,
                backgroundImage: `
                    repeating-linear-gradient(
                    to top,
                    transparent 0,
                    transparent ${pxPer10cm - 1}px,
                    rgba(0,0,0,0.15) ${pxPer10cm - 1}px,
                    rgba(0,0,0,0.15) ${pxPer10cm}px
                    ),
                    repeating-linear-gradient(
                    to top,
                    transparent 0,
                    transparent ${pxPer100cm - 1}px,
                    rgba(0,0,0,0.45) ${pxPer100cm - 1}px,
                    rgba(0,0,0,0.45) ${pxPer100cm}px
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

                    const x = 10 + fieldDistance * index

                    return (
                        // <CharacterSettings key={index} id={index} />
                        <FieldImage key={index} id={index} x={x} onPositionChange={onCharacterPositionChange}></FieldImage>
        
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


