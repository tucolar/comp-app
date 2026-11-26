"use client";


import {createContext, useContext, useEffect, useState} from "react";

import {CharactersContext, newCharacter} from "./characters.tsx"

import {Picker} from "./Picker.tsx"
import {Field, CharacterSettings} from "./Field.tsx"



export function Comparator() {

    const {characters, setCharacters} = useContext(CharactersContext);

    const onClickAdd = () => {
        setCharacters([...characters, newCharacter()]);
    }
    
    return (
        <div className="comparator">
            <div className="character-settings-list">
                {
                    characters.map((e, index) => {
                        console.log(e, index)
                        return (
                            <CharacterSettings key={index} id={index}>  </CharacterSettings>
                        )
                    })
                }
                
                <div className="character-settings-add" onClick={onClickAdd}>
                    +
                </div>
            </div>
            <Field/>

            <Picker/>
        </div>
    )
}