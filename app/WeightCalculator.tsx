"use client";

import {useState} from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

export function WeightCalculator() {
  const [heightInput, setHeightInput] = useState("170");
  const [shouldersInput, setShouldersInput] = useState("40");
  const [weightInput, setWeightInput] = useState("65");
  const [newHeightInput, setNewHeightInput] = useState("175");
  const [newShouldersInput, setNewShouldersInput] = useState("42");
  const [widthCoefficientInput, setWidthCoefficientInput] = useState("1");
  const [useWidthCoefficient, setUseWidthCoefficient] = useState(false);
  const [scaleByHeightOnly, setScaleByHeightOnly] = useState(false);

  const height = Number(heightInput);
  const shoulders = Number(shouldersInput);
  const weight = Number(weightInput);
  const newHeight = Number(newHeightInput);
  const newShoulders = Number(newShouldersInput);
  const widthCoefficient = Number(widthCoefficientInput);
  const hasValidHeights = heightInput.trim() !== "" && Number.isFinite(height) && height > 0
    && newHeightInput.trim() !== "" && Number.isFinite(newHeight) && newHeight > 0;
  const hasValidWeight = weightInput.trim() !== "" && Number.isFinite(weight) && weight >= 0;
  const hasValidInitialShoulders = shouldersInput.trim() !== ""
    && Number.isFinite(shoulders) && shoulders > 0;
  const hasValidNewShoulders = newShouldersInput.trim() !== ""
    && Number.isFinite(newShoulders) && newShoulders > 0;
  const hasValidWidthCoefficient = widthCoefficientInput.trim() !== ""
    && Number.isFinite(widthCoefficient) && widthCoefficient > 0;
  const canCalculateNewShoulders = hasValidHeights
    && hasValidInitialShoulders
    && hasValidWidthCoefficient;
  const canCalculate = hasValidHeights && hasValidWeight && (
    scaleByHeightOnly
    || hasValidInitialShoulders && (
      useWidthCoefficient ? hasValidWidthCoefficient : hasValidNewShoulders
    )
  );
  const calculatedNewShoulders = useWidthCoefficient
    ? (newHeight / height) * shoulders * widthCoefficient
    : newShoulders;
  const newWeight = canCalculate
    ? scaleByHeightOnly
      ? weight * (newHeight / height) ** 3
      : weight * (newHeight / height) * (calculatedNewShoulders / shoulders) ** 2
    : null;

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h5" component="h2" sx={{fontWeight: 700}}>
          Weight
        </Typography>
        <Typography color="text.secondary">
          Estimate weight at a new size using height, shoulder measurements, and an optional width coefficient.
        </Typography>
      </Box>

      <Card component="section" aria-label="Weight calculator">
        <CardContent sx={{p: {xs: 2, sm: 3}, "&:last-child": {pb: {xs: 2, sm: 3}}}}>
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))"},
                gap: 2,
              }}
            >
              <TextField
                type="number"
                label="Initial height (h)"
                value={heightInput}
                onChange={(event) => setHeightInput(event.target.value)}
                slotProps={{
                  input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                  htmlInput: {min: 0.1, step: "any"},
                }}
              />
              <TextField
                type="number"
                label="Initial shoulders (sh)"
                value={shouldersInput}
                onChange={(event) => setShouldersInput(event.target.value)}
                disabled={scaleByHeightOnly}
                slotProps={{
                  input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                  htmlInput: {min: 0.1, step: "any"},
                }}
              />
              <TextField
                type="number"
                label="Initial weight (w)"
                value={weightInput}
                onChange={(event) => setWeightInput(event.target.value)}
                slotProps={{
                  input: {endAdornment: <InputAdornment position="end">kg</InputAdornment>},
                  htmlInput: {min: 0, step: "any"},
                }}
              />
              <TextField
                type="number"
                label="New height (nh)"
                value={newHeightInput}
                onChange={(event) => setNewHeightInput(event.target.value)}
                slotProps={{
                  input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                  htmlInput: {min: 0.1, step: "any"},
                }}
              />
              <TextField
                type="number"
                label={useWidthCoefficient ? "Width coefficient" : "New shoulders (nsh)"}
                value={useWidthCoefficient ? widthCoefficientInput : newShouldersInput}
                onChange={(event) => {
                  if (useWidthCoefficient) {
                    setWidthCoefficientInput(event.target.value);
                  } else {
                    setNewShouldersInput(event.target.value);
                  }
                }}
                disabled={scaleByHeightOnly}
                slotProps={{
                  input: useWidthCoefficient
                    ? undefined
                    : {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                  htmlInput: {min: useWidthCoefficient ? 0.01 : 0.1, step: "any"},
                }}
              />
            </Box>

            <Stack direction="row" useFlexGap sx={{flexWrap: "wrap", columnGap: 2, rowGap: 0.5}}>
              <FormControlLabel
                control={
                  <Switch
                    checked={useWidthCoefficient}
                    disabled={scaleByHeightOnly}
                    onChange={(event) => setUseWidthCoefficient(event.target.checked)}
                  />
                }
                label="Use width coefficient"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={scaleByHeightOnly}
                    onChange={(event) => setScaleByHeightOnly(event.target.checked)}
                  />
                }
                label="Scale only by height"
              />
            </Stack>

            <Card
              variant="outlined"
              component="section"
              aria-label="Weight calculation result"
              sx={{bgcolor: "rgba(23,107,91,0.04)"}}
            >
              <CardContent sx={{p: 2.5, "&:last-child": {pb: 2.5}}}>
                <Stack spacing={1}>
                  <Typography variant="overline" color="text.secondary" sx={{fontWeight: 700}}>
                    New weight (nw)
                  </Typography>
                  <Typography variant="h3" component="p" sx={{fontWeight: 750, letterSpacing: "-0.04em"}}>
                    {newWeight === null ? "—" : `${newWeight.toFixed(2)} kg`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {scaleByHeightOnly
                      ? "nw = w * (nh / h)^3"
                      : useWidthCoefficient
                        ? "nsh = (nh / h) * sh * width_coeff; nw = w * (nh / h) * (nsh / sh)^2"
                      : "nw = w * (nh / h) * (nsh / sh)^2"}
                  </Typography>
                  {useWidthCoefficient && !scaleByHeightOnly && (
                    <Box sx={{pt: 1}}>
                      <Typography variant="overline" color="text.secondary" sx={{fontWeight: 700}}>
                        New shoulders (nsh)
                      </Typography>
                      <Typography variant="h5" component="p" sx={{fontWeight: 700}}>
                        {canCalculateNewShoulders ? `${calculatedNewShoulders.toFixed(2)} cm` : "—"}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
