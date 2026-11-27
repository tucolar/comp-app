"use client";

import {createContext, useContext, useEffect, useRef, useState} from "react";

import {emptyCharacter, emptyField, CharactersContext, SelectedCharacterContext, FieldContext} from "./characters.tsx"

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

export function CharacterSettings({id}) {

  const {setSelectedCharacter} = useContext(SelectedCharacterContext);


  const {characters, setCharacters} = useContext(CharactersContext);
  const character = characters[id] || emptyCharacter;
  const [isRotating, setIsRotating] = useState(false);


  const updateCharacter = (patch) => {
    const next = [...characters];
    next[id] = { ...(next[id] || emptyCharacter), ...patch };
    setCharacters(next);
  };

  const onChangeHeight = (e) => {
    const value = parseInt(e.target.value, 10);
    updateCharacter({ heightCM: Number.isNaN(value) ? emptyCharacter.heightCM : value });
  };

  const onChangeFeetY = (e) => {
    const value = parseInt(e.target.value, 10);
    const character = characters[id] || emptyCharacter;
    // не даём ногам уйти выше головы
    const clamped = Math.min(Math.max(value, 0), character.imageHeadY - 1);
    updateCharacter({ imageFeetY: clamped });
  };

  const onChangeHeadY = (e) => {
    const value = parseInt(e.target.value, 10);
    const character = characters[id] || emptyCharacter;
    const clamped = Math.max(Math.min(value, character.imageHeight), character.imageFeetY + 1);
    updateCharacter({ imageHeadY: clamped });
  };

  const onChangeFile= (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;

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
      };

      setCharacters([...next]);
    } catch (error) {
      console.error("Could not rotate image", error);
    } finally {
      setIsRotating(false);
    }
  };

  const resetCharacter = () => {

  }

  const closeCharacter = () => {
    setCharacters(characters.filter(c => c !== character));
  }

  const selectCharacter = () => {
    setSelectedCharacter(id);
  };
  
  return (
    <div className="character-settings">
        <div className="character-settings-header">
            name:
            <input type="text"/>
            <button onClick={resetCharacter}>reset</button>
        </div>
        <div className="character-settings-img">
            img:
            <input type="file" accept="image/*" onChange={onChangeFile}/>
            <label>
              <input
                type="checkbox"
                checked={character.imageMirrored ?? false}
                onChange={(event) => updateCharacter({imageMirrored: event.target.checked})}
              />
              mirror image
            </label>
            <button type="button" onClick={() => void rotateCharacterImage()} disabled={isRotating}>
              rotate 90
            </button>
        </div>
        <div className="character-settings-height">
             height:
            <input type="number" value={character.heightCM} onChange={onChangeHeight}/>
        </div>
        <div className="character-settings-headfeet">
             head:
            <input type="number" value={character.imageHeadY} onChange={onChangeHeadY}/>
            feet:
            <input type="number" value={character.imageFeetY} onChange={onChangeFeetY}/>
            <button onClick={selectCharacter}>pick</button>
        </div>
     
        <button onClick={closeCharacter}>close</button>
      
     
      
    </div>
  )
}


function FieldImage({id, x, onPositionChange}: {id: number; x: number; onPositionChange: (id: number, x: number) => void}) {

  const {fieldHeightCM, fieldHeight, fieldFeetY} = useContext(FieldContext)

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


function getDistance(p1, p2) {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}


export function Field() {

    const {characters, setCharacters} = useContext(CharactersContext);

    const [line, setLine] = useState([])
    const [lineLength, setLineLength] = useState(0)



    const {fieldHeightCM, fieldHeight, fieldFeetY, fieldDistance, setFieldHeightCM} = useContext(FieldContext)

    const pxPer10cm = (10 / fieldHeightCM) * fieldHeight;
    const pxPer100cm = (100 / fieldHeightCM) * fieldHeight;

    const isLine = line.length > 0

    const onChangeFieldHeightCM = (e) => {
        const value = parseInt(e.target.value, 10);
        setFieldHeightCM(value)
    }

    const onCharacterPositionChange = (id: number, fieldX: number) => {
        const nextCharacters = [...characters];
        nextCharacters[id] = {...nextCharacters[id], fieldX};
        setCharacters(nextCharacters);
    };

    const onClickField = (e) => {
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
        <div 
            className="field" 
            style={{height: `${fieldHeight+fieldFeetY}px`}}
            onClick={onClickField}
        >
            <div className="field-settings-wrapper">
                <div className="field-settings">
                    <input type="number" value={fieldHeightCM} onChange={onChangeFieldHeightCM}></input>

                    <div className="field-line-length">
                        {Math.round(lineLength / fieldHeight * fieldHeightCM*10)/10} cm
                    </div>
                </div>
            </div>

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
            

            
            {/* <FieldImage id={0} x={10} />
        
            <FieldImage id={1} x={300} /> */}
        

        </div>
    )
}


