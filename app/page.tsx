"use client";

import Image from "next/image";
import {createContext, useContext, useEffect, useState} from "react";

import {emptyField, CharactersContext, SelectedCharacterContext, FieldContext, Comparator} from "./characters.tsx"


export function Providers() {
  const [characters, setCharacters] = useState([])
  const [selectedCharacter, setSelectedCharacter] = useState(-1)

  return  (
    <CharactersContext.Provider value={{characters, setCharacters}} >
      <SelectedCharacterContext.Provider value={{selectedCharacter, setSelectedCharacter}} >
        <FieldContext.Provider value={emptyField} >
          {
              Comparator()
          }
        </FieldContext.Provider>
      </SelectedCharacterContext.Provider>
    </CharactersContext.Provider>
  )
}

export default function Home() {
  

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      {/* <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start"> */}
      <div className="app-header"> 
        <div className="app-header-title">
                  COMP-APP

        </div>
      </div>
        <Providers/>
    </div>
  );
}

