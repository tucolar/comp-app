"use client";

import {createContext} from "react";
import boltImage from "../public/bolt.png";
import cardImage from "../public/card.png";
import chairImage from "../public/chair.png";
import cokeBottleImage from "../public/coke-bottle.png";
import cokeCanImage from "../public/coke-can.png";
import doorImage from "../public/door.png";
import energyCanImage from "../public/energy-can.png";
import milkisImage from "../public/milkis.png";
import tableImage from "../public/table.png";
import heightImage from "../public/ych.png";
import heightImage2 from "../public/ych2.png";

export type Character = {
  id?: string;
  name: string;
  heightCM: number;
  imageUrl: string;
  imageHeight: number;
  imageWidth: number;
  imageFeetY: number;
  imageHeadY: number;
  imageCropLeftX: number;
  imageCropRightX: number;
  lengthName: string;
  lengthImageUrl: string;
  lengthImageHeight: number;
  lengthImageWidth: number;
  lengthCM: number;
  imageLengthStartX: number;
  imageLengthEndX: number;
  lengthImageTopY: number;
  lengthImageBottomY: number;
  heightScaleAxis?: "x" | "y";
  lengthScaleAxis?: "x" | "y";
  heightTransparency?: number;
  lengthTransparency?: number;
  fieldXCM?: number;
  fieldYCM?: number;
  lengthFieldXCM?: number;
  lengthFieldYCM?: number;
  imageMirrored?: boolean;
  lengthImageMirrored?: boolean;
};

type CharacterImageLibraryItem = {
  name: string;
  src: string;
  width: number;
  height: number;
  heightDefaults?: Pick<Character, "heightCM" | "imageFeetY" | "imageHeadY">
    & Partial<Pick<Character, "imageCropLeftX" | "imageCropRightX">>;
  lengthDefaults?: {
    lengthCM: number;
    imageLengthStartX?: number;
    imageLengthEndX?: number;
    lengthImageTopY?: number;
    lengthImageBottomY?: number;
  };
  rotateForLength?: boolean;
};

export const characterImageLibrary: CharacterImageLibraryItem[] = [
  {
    name: "YCH",
    ...heightImage,
    heightDefaults: {heightCM: 175, imageFeetY: 32, imageHeadY: 552},
  },
  {
    name: "YCH 2",
    ...heightImage2,
    heightDefaults: {heightCM: 210, imageFeetY: 40, imageHeadY: 760},
  },
  {
    name: "Door",
    ...doorImage,
    heightDefaults: {heightCM: 200, imageFeetY: 5, imageHeadY: 440},
  },
  {
    name: "Chair",
    ...chairImage,
    heightDefaults: {
      heightCM: 48,
      imageFeetY: chairImage.height - 504,
      imageHeadY: chairImage.height - 253,
    },
  },
  {
    name: "Table",
    ...tableImage,
    heightDefaults: {
      heightCM: 75,
      imageFeetY: tableImage.height - 210,
      imageHeadY: tableImage.height - 78,
    },
  },
  {
    name: "Bolt",
    ...boltImage,
    lengthDefaults: {lengthCM: 15, imageLengthStartX: 130, imageLengthEndX: 795},
  },
  {
    name: "Card",
    ...cardImage,
    heightDefaults: {heightCM: 5.4, imageFeetY: 0, imageHeadY: cardImage.height},
    lengthDefaults: {lengthCM: 8.6},
  },
  {
    name: "Coke bottle",
    ...cokeBottleImage,
    heightDefaults: {heightCM: 31.5, imageFeetY: 0, imageHeadY: cokeBottleImage.height},
    lengthDefaults: {lengthCM: 31.5},
    rotateForLength: true,
  },
  {
    name: "Coke can",
    ...cokeCanImage,
    heightDefaults: {heightCM: 12.2, imageFeetY: 0, imageHeadY: cokeCanImage.height},
    lengthDefaults: {lengthCM: 12.2},
    rotateForLength: true,
  },
  {
    name: "Energy can",
    ...energyCanImage,
    heightDefaults: {heightCM: 17, imageFeetY: 0, imageHeadY: energyCanImage.height},
    lengthDefaults: {lengthCM: 17},
    rotateForLength: true,
  },
  {
    name: "Milkis",
    ...milkisImage,
    heightDefaults: {heightCM: 13.3, imageFeetY: 0, imageHeadY: milkisImage.height},
    lengthDefaults: {lengthCM: 13.3},
    rotateForLength: true,
  },
];

export const emptyCharacter: Character = {
  name: "YCH",
  heightCM: 175,
  imageUrl: heightImage.src,
  imageHeight: heightImage.height,
  imageWidth: heightImage.width,
  imageFeetY: 32,
  imageHeadY: 552,
  imageCropLeftX: 0,
  imageCropRightX: heightImage.width,
  lengthName: "BOLT",
  lengthImageUrl: boltImage.src,
  lengthImageHeight: boltImage.height,
  lengthImageWidth: boltImage.width,
  lengthCM: 15,
  imageLengthStartX: 130,
  imageLengthEndX: 795,
  lengthImageTopY: 0,
  lengthImageBottomY: boltImage.height,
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
  borderHeightCM: 250,
  fieldScaleHeightCM: 250,
  fieldHeight: 500,
  fieldFeetY: 50,
  fieldDistanceCM: 125,
  setBorderHeightCM: (value: number) => {}
}


export const CharactersContext = createContext<{characters: Character[]; setCharacters: (characters: Character[]) => void}>({characters: [emptyCharacter], setCharacters: () => {}})
export const FieldContext = createContext<{
  borderHeightCM: number;
  fieldScaleHeightCM: number;
  fieldHeight: number;
  fieldFeetY: number;
  fieldDistanceCM: number;
  setBorderHeightCM: (value: number) => void;
}>({...emptyField, setBorderHeightCM: () => {}})
export const SelectedCharacterContext = createContext<{
  selectedCharacter: number;
  setSelectedCharacter: (value: number) => void;
}>({selectedCharacter: -1, setSelectedCharacter: () => {}})