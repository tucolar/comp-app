"use client";

import {createContext} from "react";
import boltImage from "../public/bolt.png";
import cardImage from "../public/card.png";
import cokeBottleImage from "../public/coke-bottle.png";
import cokeCanImage from "../public/coke-can.png";
import doorImage from "../public/door.png";
import energyCanImage from "../public/energy-can.png";
import milkisImage from "../public/milkis.png";
import heightImage from "../public/ych.png";
import heightImage2 from "../public/ych2.png";

export const characterImageLibrary = [
  {name: "YCH", ...heightImage},
  {name: "YCH 2", ...heightImage2},
  {name: "Door", ...doorImage},
  {name: "Bolt", ...boltImage},
  {name: "Card", ...cardImage},
  {name: "Coke bottle", ...cokeBottleImage},
  {name: "Coke can", ...cokeCanImage},
  {name: "Energy can", ...energyCanImage},
  {name: "Milkis", ...milkisImage},
];

export type Character = {
  id?: string;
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
  fieldY?: number;
  lengthFieldX?: number;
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

export function newCharacter(): Character {
    return {...emptyCharacter, id: globalThis.crypto.randomUUID()};
}

export function reorderCharacters(characters: Character[], fromIndex: number, toIndex: number) {
  if (
    !Number.isInteger(fromIndex)
    || !Number.isInteger(toIndex)
    || fromIndex === toIndex
    || fromIndex < 0
    || toIndex < 0
    || fromIndex >= characters.length
    || toIndex >= characters.length
  ) {
    return characters;
  }

  const next = [...characters];
  const [movedCharacter] = next.splice(fromIndex, 1);
  if (!movedCharacter) return characters;
  next.splice(toIndex, 0, movedCharacter);
  return next;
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