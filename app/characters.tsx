"use client";

import Image from "next/image";
import {createContext, useContext, useEffect, useState} from "react";

const emptyCharacter = {
  name: "YCH",
  heightCM: 175,
  imageUrl: '/ych.png',
  imageHeight: 591,
  imageWidth: 341,
  imageFeetY: 32,
  imageHeadY: 552,
}

export const emptyField = {
  fieldHeightCM: 250,
  fieldHeight: 500,
  fieldFeetY: 50,
}



function CharacterSettings({id}) {

  const {setSelectedCharacter} = useContext(SelectedCharacterContext);


  const {characters, setCharacters} = useContext(CharactersContext);
  const character = characters[id] || emptyCharacter;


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

    // Create temporary preview URL
    const previewUrl = URL.createObjectURL(file);

    const img = new window.Image();
    img.onload = () => {
      const next = [...characters];
      const prev = next[id] || emptyCharacter;

      // Освобождаем старый blob-url, если он был создан нами
      if (prev.imageUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(prev.imageUrl);
      }

      next[id] = {
        ...prev,
        imageUrl: previewUrl,
        imageHeight: img.naturalHeight,
        imageWidth: img.naturalWidth,
        // Feet/Head по умолчанию — вся высота картинки.
        // Если ноги/голова не совпадают с краями — нужен ручной кроп.
        imageFeetY: 0,
        imageHeadY: img.naturalHeight,
      };

      setCharacters([...next]);
    };
    img.src = previewUrl;
  };

  const resetCharacter = () => {

  }

  const selectCharacter = () => {
    setSelectedCharacter(id);
    console.log('Selected character:', id, characters[id]);
  };
  
  return (
    <div className="character-settings">
        <div className="character-settings-header">
            name:
            <input type="text" value={character.name} onChange={onChangeHeadY}/>
            <button onClick={resetCharacter}>reset</button>
        </div>
        <div className="character-settings-img">
            img:
            <input type="file" accept="image/*" onChange={onChangeFile}/>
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
     
      
     
      
    </div>
  )
}


function FieldImage({id, x}) {

  const {fieldHeightCM, fieldHeight, fieldFeetY} = useContext(FieldContext)

  const {characters, setCharacters} = useContext(CharactersContext)

  const character = characters[id] || emptyCharacter;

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

  const xOffset = 10 + x;
  const yOffset = fieldHeight - y - height ; // Adjust Y coordinate to position the image correctly within the field

  const nameYOffset = height;
  const heightLineYOffset = (imageHeightY - charHeadY) * scale;
  // useEffect(() => {
  // console.log('count изменился:', characters);
  // // побочный эффект при изменении count
  // }, [characters]); // ← массив зависимостей


  return (
    <div 
        className="field-character"
        style={{
                position: 'absolute',
                left: `${xOffset}px`,
                top: `${yOffset}px`,
            }}
        >
        <Image
            src={imageUrl}
            alt="Positioned"
            width={width}
            height={height}
            className="field-character-image"
            
        />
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



function Field() {

  const {fieldHeightCM, fieldHeight, fieldFeetY} = useContext(FieldContext)

  const pxPer10cm = (10 / fieldHeightCM) * fieldHeight;
  const pxPer100cm = (100 / fieldHeightCM) * fieldHeight;

  return (
     <div className="field" style={{height: `${fieldHeight+fieldFeetY}px`}}>
        <div className="field-settings">
            <input type="number"></input>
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

      
        <FieldImage id={0} x={10} />
      
        <FieldImage id={1} x={300} />
      

    </div>
  )
}

function Picker() {

    const {selectedCharacter, setSelectedCharacter} = useContext(SelectedCharacterContext)
    const {characters, setCharacters} = useContext(CharactersContext);


    const isPicked = selectedCharacter != -1;

    const character = characters[selectedCharacter] || emptyCharacter

    const selectorHeight = 400;

    const scale = selectorHeight / character.imageHeight;



    const updateCharacter = (patch) => {
        const next = [...characters];
        next[selectedCharacter] = { ...(next[selectedCharacter] || emptyCharacter), ...patch };
        setCharacters(next);
    };

    const onClickClose = () => {
        setSelectedCharacter(-1)
    }

    const onChangeHead= (e) => {
        const value = parseInt(e.target.value, 10);
        updateCharacter({ imageHeadY: value });
    };

    const onChangeFeet= (e) => {
        const value = parseInt(e.target.value, 10);
        updateCharacter({ imageFeetY: value });
    };

    const onClickImage = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();

        // Координаты клика в пикселях от левого верхнего угла картинки
        const x = selectorHeight - Math.round(e.clientX - rect.left);
        const y = selectorHeight - Math.round(e.clientY - rect.top);


        if (y > selectorHeight/2) {
            updateCharacter({ imageHeadY: Math.round(y / scale) });
        } else {
            updateCharacter({ imageFeetY: Math.round(y / scale) });
        }

        console.log({ x, y });
    }

    const headOffset = (character.imageHeight - character.imageHeadY) * scale;
    const feetOffset = (character.imageHeight - character.imageFeetY) * scale;
    const lineWidth = character.imageWidth * scale;

    return (
        <>
        {isPicked && (
            <div className="picker">
            
                head:
                <input type="number" value={character.imageHeadY} onChange={onChangeHead}/>
                feet:
                <input type="number" value={character.imageFeetY} onChange={onChangeFeet}/>
                
                <div className="picker-image-wrapper">
                    <Image 
                        src={character.imageUrl} 
                        alt="selected character" 
                        width={character.imageWidth * scale} 
                        height={selectorHeight}
                        onClick={onClickImage}
                    ></Image>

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
                

                <button onClick={onClickClose}>close</button>

            </div>
        )}
        </>
        
    )
}




export function Comparator() {

    const {characters} = useContext(CharactersContext);
    
    return (
        <div className="comparator">
            <div className="character-settings-list">
                {
                    characters.map((_, index) => {
                        return (
                            <CharacterSettings id={index} />
                        )
                    })
                }
                
                <div className="character-settings-add">
                    +
                </div>
            </div>
            <Field/>

            <Picker/>
        </div>
    )
}

export const CharactersContext = createContext({characters: [emptyCharacter], setCharacters: (e) => {}})
export const FieldContext = createContext(emptyField)
export const SelectedCharacterContext = createContext({selectedCharacter: -1, setSelectedCharacter: (e) => {}})