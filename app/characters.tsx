"use client";

import { randomUUID } from "crypto";
import {createContext} from "react";
import boltImage from "../public/bolt.png";
import heightImage from "../public/ych.png";

export type Character = {
  name: string;
  heightCM: number;
  imageUrl: string;
  imageHeight: number;
  imageWidth: number;
  imageFeetY: number;
  imageHeadY: number;
  lengthName: string;
  lengthImageUrl: string;
  lengthImageHeight: number;
  lengthImageWidth: number;
  lengthCM: number;
  imageLengthStartX: number;
  imageLengthEndX: number;
  fieldX?: number;
  lengthFieldY?: number;
  imageMirrored?: boolean;
  lengthImageMirrored?: boolean;
};

export const emptyCharacter: Character = {
  name: "YCH",
  heightCM: 175,
  imageUrl: heightImage.src,
  imageHeight: heightImage.height,
  imageWidth: heightImage.width,
  imageFeetY: 32,
  imageHeadY: 552,
  lengthName: "BOLT",
  lengthImageUrl: boltImage.src,
  lengthImageHeight: boltImage.height,
  lengthImageWidth: boltImage.width,
  lengthCM: 15,
  imageLengthStartX: 130,
  imageLengthEndX: 795,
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