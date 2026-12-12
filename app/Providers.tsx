"use client";

import {useState, type ReactNode} from "react";
import CssBaseline from "@mui/material/CssBaseline";
import {ThemeProvider} from "@mui/material/styles";

import {newCharacter, emptyField, CharactersContext, SelectedCharacterContext, FieldContext} from "./characters";
import {theme} from "./theme";

export function Providers({children}: {children: ReactNode}) {
  const [characters, setCharacters] = useState(() => [newCharacter(), newCharacter()]);
  const [selectedCharacter, setSelectedCharacter] = useState(-1);
  const [borderHeightCM, setBorderHeightCM] = useState(250);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <CharactersContext.Provider value={{characters, setCharacters}}>
        <SelectedCharacterContext.Provider value={{selectedCharacter, setSelectedCharacter}}>
          <FieldContext.Provider value={{...emptyField, borderHeightCM, setBorderHeightCM}}>
            {children}
          </FieldContext.Provider>
        </SelectedCharacterContext.Provider>
      </CharactersContext.Provider>
    </ThemeProvider>
  );
}
