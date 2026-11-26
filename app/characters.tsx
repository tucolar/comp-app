"use client";

import { randomUUID } from "crypto";
import Image from "next/image";
import {createContext, useContext, useEffect, useState} from "react";

export type Character = {
  name: string;
  heightCM: number;
  imageUrl: string;
  imageHeight: number;
  imageWidth: number;
  imageFeetY: number;
  imageHeadY: number;
  fieldX?: number;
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


export const CharactersContext = createContext<{characters: Character[]; setCharacters: (characters: Character[]) => void}>({characters: [emptyCharacter], setCharacters: () => {}})
export const FieldContext = createContext(emptyField)
export const SelectedCharacterContext = createContext({selectedCharacter: -1, setSelectedCharacter: (e) => {}})