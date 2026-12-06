"use client";

import {useState} from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

type EditedUnit = "centimeters" | "inches" | "feet" | "remainingInches";

export function LengthUnitConverter() {
  const [centimetersInput, setCentimetersInput] = useState("170");
  const [inchesInput, setInchesInput] = useState("66.929");
  const [feetInput, setFeetInput] = useState("5");
  const [remainingInchesInput, setRemainingInchesInput] = useState("6.929");

  const clearOtherInputs = (editedUnit: EditedUnit) => {
    if (editedUnit === "centimeters" || editedUnit === "inches") {
      if (editedUnit !== "centimeters") setCentimetersInput("");
      if (editedUnit !== "inches") setInchesInput("");
      setFeetInput("");
      setRemainingInchesInput("");
      return;
    }

    setCentimetersInput("");
    setInchesInput("");
  };

  const updateFromInches = (totalInches: number, editedUnit: EditedUnit) => {
    const centimeters = totalInches * 2.54;
    const feet = Math.floor(totalInches / 12);
    const remainingInches = totalInches - feet * 12;

    if (editedUnit !== "centimeters") setCentimetersInput(centimeters.toFixed(2));
    if (editedUnit !== "inches") setInchesInput(totalInches.toFixed(3));
    if (editedUnit !== "feet") setFeetInput(String(feet));
    if (editedUnit !== "remainingInches") setRemainingInchesInput(remainingInches.toFixed(3));
  };

  const onChangeCentimeters = (value: string) => {
    setCentimetersInput(value);
    const centimeters = Number(value);
    if (value.trim() !== "" && Number.isFinite(centimeters) && centimeters >= 0) {
      updateFromInches(centimeters / 2.54, "centimeters");
    } else {
      clearOtherInputs("centimeters");
    }
  };

  const onChangeInches = (value: string) => {
    setInchesInput(value);
    const inches = Number(value);
    if (value.trim() !== "" && Number.isFinite(inches) && inches >= 0) {
      updateFromInches(inches, "inches");
    } else {
      clearOtherInputs("inches");
    }
  };

  const onChangeFeet = (value: string) => {
    setFeetInput(value);
    const feet = Number(value);
    const remainingInches = Number(remainingInchesInput);
    if (
      value.trim() !== ""
      && Number.isInteger(feet)
      && feet >= 0
      && Number.isFinite(remainingInches)
      && remainingInches >= 0
      && remainingInches < 12
    ) {
      updateFromInches(feet * 12 + remainingInches, "feet");
    } else {
      clearOtherInputs("feet");
    }
  };

  const onChangeRemainingInches = (value: string) => {
    setRemainingInchesInput(value);
    const feet = Number(feetInput);
    const remainingInches = Number(value);
    if (
      value.trim() !== ""
      && Number.isInteger(feet)
      && feet >= 0
      && Number.isFinite(remainingInches)
      && remainingInches >= 0
      && remainingInches < 12
    ) {
      updateFromInches(feet * 12 + remainingInches, "remainingInches");
    } else {
      clearOtherInputs("remainingInches");
    }
  };

  const feet = Number(feetInput);
  const remainingInches = Number(remainingInchesInput);
  const centimeters = Number(centimetersInput);
  const inches = Number(inchesInput);

  return (
    <Card component="section" aria-label="Length unit converter">
      <CardContent sx={{p: {xs: 2, sm: 3}, "&:last-child": {pb: {xs: 2, sm: 3}}}}>
        <Stack spacing={2}>
          <Box>
            <Typography variant="h5" component="h2" sx={{fontWeight: 700}}>
              Length converter
            </Typography>
            <Typography color="text.secondary">
              Edit any value to update the equivalent measurements.
            </Typography>
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))"},
              gap: 2,
            }}
          >
            <TextField
              type="number"
              label="Centimeters"
              value={centimetersInput}
              onChange={(event) => onChangeCentimeters(event.target.value)}
              error={centimetersInput.trim() !== "" && (!Number.isFinite(centimeters) || centimeters < 0)}
              slotProps={{
                input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                htmlInput: {min: 0, step: "any"},
              }}
            />
            <TextField
              type="number"
              label="Inches"
              value={inchesInput}
              onChange={(event) => onChangeInches(event.target.value)}
              error={inchesInput.trim() !== "" && (!Number.isFinite(inches) || inches < 0)}
              slotProps={{
                input: {endAdornment: <InputAdornment position="end">in</InputAdornment>},
                htmlInput: {min: 0, step: "any"},
              }}
            />
            <TextField
              type="number"
              label="Feet"
              value={feetInput}
              onChange={(event) => onChangeFeet(event.target.value)}
              error={feetInput.trim() !== "" && (!Number.isInteger(feet) || feet < 0)}
              slotProps={{
                input: {endAdornment: <InputAdornment position="end">ft</InputAdornment>},
                htmlInput: {min: 0, step: 1},
              }}
            />
            <TextField
              type="number"
              label="Remaining inches"
              value={remainingInchesInput}
              onChange={(event) => onChangeRemainingInches(event.target.value)}
              error={remainingInchesInput.trim() !== ""
                && (!Number.isFinite(remainingInches) || remainingInches < 0 || remainingInches >= 12)}
              slotProps={{
                input: {endAdornment: <InputAdornment position="end">in</InputAdornment>},
                htmlInput: {min: 0, max: 11.999, step: "any"},
              }}
            />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
