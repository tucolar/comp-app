"use client";

import { randomUUID } from "crypto";
import {createContext} from "react";

export type Character = {
  name: string;
  heightCM: number;
  imageUrl: string;
  imageHeight: number;
  imageWidth: number;
  imageFeetY: number;
  imageHeadY: number;
  lengthCM: number;
  imageLengthStartX: number;
  imageLengthEndX: number;
  fieldX?: number;
  lengthFieldY?: number;
  imageMirrored?: boolean;
};

export const emptyCharacter: Character = {
  name: "YCH",
  heightCM: 175,
  imageUrl: '/ych.png',
  imageHeight: 591,
  imageWidth: 341,
  imageFeetY: 32,
  imageHeadY: 552,
  lengthCM: 175,
  imageLengthStartX: 0,
  imageLengthEndX: 341,
}

export function newCharacter() {
    return {...emptyCharacter, ...{id: randomUUID}}
}

export const emptyField = {
  fieldHeightCM: 250,
  fieldHeight: 500,
  fieldFeetY: 50,
  fieldDistance: 250,
  setFieldHeightCM: (value: number) => {}
}


export const CharactersContext = createContext<{characters: Character[]; setCharacters: (characters: Character[]) => void}>({characters: [emptyCharacter], setCharacters: () => {}})
export const FieldContext = createContext<{
  fieldHeightCM: number;
  fieldHeight: number;
  fieldFeetY: number;
  fieldDistance: number;
  setFieldHeightCM: (value: number) => void;
}>({...emptyField, setFieldHeightCM: () => {}})
export const SelectedCharacterContext = createContext<{
  selectedCharacter: number;
  setSelectedCharacter: (value: number) => void;
}>({selectedCharacter: -1, setSelectedCharacter: () => {}})