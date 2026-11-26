"use client";


import {createContext, useContext, useEffect, useState} from "react";

import {emptyCharacter, emptyField, CharactersContext, SelectedCharacterContext} from "./characters.tsx"


export function Picker() {

    const {selectedCharacter, setSelectedCharacter} = useContext(SelectedCharacterContext)
    const {characters, setCharacters} = useContext(CharactersContext);


    const isPicked = selectedCharacter != -1;

    const character = characters[selectedCharacter] || emptyCharacter

    const selectorHeight = 400;

    const scale = selectorHeight / character.imageHeight;



    const updateCharacter = (patch) => {
        const next = [...characters];
        next[selectedCharacter] = { ...(next[selectedCharacter] || emptyCharacter), ...patch };
        setCharacters(next);
    };

    const onClickClose = () => {
        setSelectedCharacter(-1)
    }

    const onChangeHead= (e) => {
        const value = parseInt(e.target.value, 10);
        updateCharacter({ imageHeadY: value });
    };

    const onChangeFeet= (e) => {
        const value = parseInt(e.target.value, 10);
        updateCharacter({ imageFeetY: value });
    };

    const onClickImage = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();

        // Координаты клика в пикселях от левого верхнего угла картинки
        const x = selectorHeight - Math.round(e.clientX - rect.left);
        const y = selectorHeight - Math.round(e.clientY - rect.top);


        if (y > selectorHeight/2) {
            updateCharacter({ imageHeadY: Math.round(y / scale) });
        } else {
            updateCharacter({ imageFeetY: Math.round(y / scale) });
        }

        console.log({ x, y });
    }

    const headOffset = (character.imageHeight - character.imageHeadY) * scale;
    const feetOffset = (character.imageHeight - character.imageFeetY) * scale;
    const lineWidth = character.imageWidth * scale;

    return (
        <>
        {isPicked && (
            <div className="picker">
            
                head:
                <input type="number" value={character.imageHeadY} onChange={onChangeHead}/>
                feet:
                <input type="number" value={character.imageFeetY} onChange={onChangeFeet}/>
                
                <div className="picker-image-wrapper">
                    <img 
                        src={character.imageUrl} 
                        alt="selected character" 
                        width={character.imageWidth * scale} 
                        height={selectorHeight}
                        onClick={onClickImage}
                    ></img>

                    <div 
                        className="picker-character-height-line"
                        style={{
                            position: 'absolute',
                            top: `${headOffset}px`,
                            width: `${lineWidth}px`,
                        }}
                    />
                    <div 
                        className="picker-character-height-line"
                        style={{
                            position: 'absolute',
                            top: `${feetOffset}px`,
                            width: `${lineWidth}px`,
                        }}
                    />

                </div>
                

                <button onClick={onClickClose}>close</button>

            </div>
        )}
        </>
        
    )
}