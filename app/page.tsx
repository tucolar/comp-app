"use client";

import Image from "next/image";
import {createContext, useContext, useEffect, useState} from "react";


const emptyCharacter = {
  heightCM: 175,
  imageUrl: '/ych.png',
  imageHeight: 591,
  imageWidth: 341,
  imageFeetY: 32,
  imageHeadY: 552,
}

const emptyField = {
  fieldHeightCM: 350,
  fieldHeight: 800,
  fieldFeetY: 50,
}



function Input({id}) {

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

  const selectCharacter = () => {
    setSelectedCharacter(id);
    console.log('Selected character:', id, characters[id]);
  };
  
  return (
    <div>
      height:
      <input type="number" value={character.heightCM} onChange={onChangeHeight}/>
      <button onClick={selectCharacter}>Set H/F</button>
      head:
      <input type="number" value={character.imageHeadY} onChange={onChangeHeadY}/>
      feet:
      <input type="number" value={character.imageFeetY} onChange={onChangeFeetY}/>
      img:
      <input type="file" accept="image/*" onChange={onChangeFile}/>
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
  const yOffset = fieldHeight - fieldFeetY - y - height ; // Adjust Y coordinate to position the image correctly within the field

  // useEffect(() => {
  // console.log('count изменился:', characters);
  // // побочный эффект при изменении count
  // }, [characters]); // ← массив зависимостей


  return (
     <Image
        src={imageUrl}
        alt="Positioned"
        width={width}
        height={height}
        style={{
          position: 'absolute',
          left: `${xOffset}px`,
          top: `${yOffset}px`,
        }}
      />
      )
}



function Field() {

  const {fieldHeightCM, fieldHeight, fieldFeetY} = useContext(FieldContext)

  const pxPer10cm = (10 / fieldHeightCM) * fieldHeight;
  const pxPer100cm = (100 / fieldHeightCM) * fieldHeight;

  return (
     <div style={{ position: 'relative', width: '1000px', height: `${fieldHeight}px`, border: '1px solid #ccc' }}>

      <div style={{ position: 'absolute', bottom: `${fieldFeetY}px`, left: '0', width: '100%', height: `${fieldHeight - fieldFeetY}px`, backgroundColor: '#e0e0e0',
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

      
        <FieldImage id={0} x={10} />
      
        <FieldImage id={1} x={300} />
      

    </div>
  )
}




function Comparator() {
  return (
    <div>
      <Input id={0} />
      <Input id={1} />

      <Field/>
    </div>
  )
}

export default function Home() {
  const [characters, setCharacters] = useState([])
  const [selectedCharacter, setSelectedCharacter] = useState(-1)

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      {/* <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start"> */}
      <main>
        <CharactersContext.Provider value={{characters, setCharacters}} >
          <SelectedCharacterContext.Provider value={{selectedCharacter, setSelectedCharacter}} >
            <FieldContext.Provider value={emptyField} >
              {
                  Comparator()
              }
            </FieldContext.Provider>
          </SelectedCharacterContext.Provider>
        </CharactersContext.Provider>
      </main>
    </div>
  );
}

export const CharactersContext = createContext({characters: [emptyCharacter], setCharacters: (e) => {}})
export const FieldContext = createContext(emptyField)
export const SelectedCharacterContext = createContext({selectedCharacter: -1, setSelectedCharacter: (e) => {}})

