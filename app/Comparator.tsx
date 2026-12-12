"use client";

import {useContext} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import {CharactersContext, newCharacter, reorderCharacters} from "./characters";
import {Picker} from "./Picker";
import {Field, CharacterSettings} from "./Field";


export function Comparator() {
    const {characters, setCharacters} = useContext(CharactersContext);

    const onClickAdd = () => {
        setCharacters([...characters, newCharacter()]);
    }

    const handleDragStart = (index: number) => (event: React.DragEvent<HTMLButtonElement>) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(index));
    };

    const handleDrop = (index: number) => (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const draggedIndex = event.dataTransfer.getData("text/plain");
        if (draggedIndex === "") return;
        setCharacters(reorderCharacters(characters, Number(draggedIndex), index));
    };
    
    return (
        <Stack spacing={{xs: 3, md: 4}}>
            <Stack spacing={0.75}>
                <Typography variant="h4" component="h1" sx={{fontWeight: 750, letterSpacing: "-0.035em"}}>
                    Compare your figures
                </Typography>
                <Typography color="text.secondary">
                    Add an image for each figure, set its height, then place them on the same scale.
                </Typography>
            </Stack>

            <Box
                component="section"
                aria-label="Figure settings"
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "stretch",
                    gap: 2,
                }}
            >
                {characters.map((character, index) => (
                    <CharacterSettings
                        key={character.id ?? index}
                        id={index}
                        onDragStart={handleDragStart(index)}
                        onDragOver={(event) => {
                            event.preventDefault();
                            event.dataTransfer.dropEffect = "move";
                        }}
                        onDrop={handleDrop(index)}
                    />
                ))}

                <Card
                    variant="outlined"
                    sx={{
                        flex: {xs: "1 1 100%", sm: "0 1 270px"},
                        minHeight: 230,
                        display: "flex",
                        borderStyle: "dashed",
                        bgcolor: "transparent",
                        boxShadow: "none",
                    }}
                >
                    <Button
                        onClick={onClickAdd}
                        fullWidth
                        sx={{
                            minHeight: 230,
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                            color: "text.secondary",
                            "&:hover": {bgcolor: "rgba(23,107,91,0.04)"},
                        }}
                    >
                        <Box component="span" aria-hidden sx={{fontSize: 26, lineHeight: 1}}>+</Box>
                        <Typography sx={{fontWeight: 650}}>Add a figure</Typography>
                    </Button>
                </Card>
            </Box>

            <Card component="section" aria-label="Height comparison">
                <CardContent sx={{p: {xs: 2, sm: 3}, "&:last-child": {pb: {xs: 2, sm: 3}}}}>
                    <Stack spacing={2}>
                        <Box>
                            <Typography variant="h6" sx={{fontWeight: 700}}>Height comparison</Typography>
                            <Typography variant="body2" color="text.secondary">
                                Drag figures to position them; drag empty field space to pan and use the mouse wheel to zoom. In ruler mode, drag to measure.
                            </Typography>
                        </Box>
                        <Field />
                    </Stack>
                </CardContent>
            </Card>

            <Picker />
        </Stack>
    )
}