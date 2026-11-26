"use client";

import { randomUUID } from "crypto";
import Image from "next/image";
import {createContext, useContext, useEffect, useState} from "react";

export const emptyCharacter = {
  name: "YCH",
  heightCM: 175,
  imageUrl: '/ych.png',
  imageHeight: 591,
  imageWidth: 341,
  imageFeetY: 32,
  imageHeadY: 552,
}

export function newCharacter() {
    return {...emptyCharacter, ...{id: randomUUID}}
}

export const emptyField = {
  fieldHeightCM: 250,
  fieldHeight: 500,
  fieldFeetY: 50,
  fieldDistance: 250,
  setFieldHeightCM: () => {}
}


export const CharactersContext = createContext({characters: [emptyCharacter], setCharacters: (e) => {}})
export const FieldContext = createContext(emptyField)
export const SelectedCharacterContext = createContext({selectedCharacter: -1, setSelectedCharacter: (e) => {}})