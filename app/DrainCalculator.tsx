"use client";

import {useState} from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

export function DrainCalculator() {
  const [h1Input, setH1Input] = useState("170");
  const [h2Input, setH2Input] = useState("160");
  const [d1Input, setD1Input] = useState("10");
  const [widthCoefficientInput, setWidthCoefficientInput] = useState("1");

  const h1 = Number(h1Input);
  const h2 = Number(h2Input);
  const d1 = Number(d1Input);
  const widthCoefficient = Number(widthCoefficientInput);
  const isH1Valid = h1Input.trim() !== "" && Number.isFinite(h1) && h1 > 0;
  const isH2Valid = h2Input.trim() !== "" && Number.isFinite(h2) && h2 > 0;
  const isD1Valid = d1Input.trim() !== "" && Number.isFinite(d1) && d1 >= 0;
  const isWidthCoefficientValid = widthCoefficientInput.trim() !== ""
    && Number.isFinite(widthCoefficient) && widthCoefficient > 0;
  const drainExceedsHeight = isH1Valid && isD1Valid && d1 > h1;
  const newChar1Height = isH1Valid && isD1Valid && !drainExceedsHeight ? h1 - d1 : null;
  const d2 = isH1Valid && isH2Valid && isD1Valid && isWidthCoefficientValid && !drainExceedsHeight
    ? Math.cbrt((h1 ** 3 - (h1 - d1) ** 3 + h2 ** 3) / widthCoefficient ** 2) - h2
    : null;
  const newChar2Size = d2 === null ? null : h2 + d2;

  return (
    <Stack spacing={{xs: 3, md: 4}}>
      <Box>
        <Typography variant="h5" component="h2" sx={{fontWeight: 700}}>
          Size drain
        </Typography>
        <Typography color="text.secondary">
          Calculate the resulting height change when size is drained from one character to another.
        </Typography>
      </Box>

      <Card component="section" aria-label="Size drain inputs">
        <CardContent sx={{p: {xs: 2, sm: 3}, "&:last-child": {pb: {xs: 2, sm: 3}}}}>
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))"},
                gap: 2,
              }}
            >
              <TextField
                type="number"
                label="Character 1 initial height (h1)"
                value={h1Input}
                onChange={(event) => setH1Input(event.target.value)}
                slotProps={{
                  input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                  htmlInput: {min: 0.1, step: "any"},
                }}
                fullWidth
              />
              <TextField
                type="number"
                label="Character 2 initial height (h2)"
                value={h2Input}
                onChange={(event) => setH2Input(event.target.value)}
                slotProps={{
                  input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                  htmlInput: {min: 0.1, step: "any"},
                }}
                fullWidth
              />
              <TextField
                type="number"
                label="Drained from character 1 to 2 (d1)"
                value={d1Input}
                onChange={(event) => setD1Input(event.target.value)}
                error={drainExceedsHeight}
                helperText={drainExceedsHeight ? "Cannot exceed character 1's initial height." : " "}
                slotProps={{
                  input: {endAdornment: <InputAdornment position="end">cm</InputAdornment>},
                  htmlInput: {min: 0, max: isH1Valid ? h1 : undefined, step: "any"},
                }}
                fullWidth
              />
              <TextField
                type="number"
                label="Width coefficient"
                value={widthCoefficientInput}
                onChange={(event) => setWidthCoefficientInput(event.target.value)}
                slotProps={{htmlInput: {min: 0.01, step: "any"}}}
                fullWidth
              />
            </Box>

            <Card
              variant="outlined"
              component="section"
              aria-label="Calculation result"
              sx={{bgcolor: "rgba(23,107,91,0.04)"}}
            >
              <CardContent sx={{p: 2.5, "&:last-child": {pb: 2.5}}}>
                <Stack spacing={1}>
                  <Typography variant="overline" color="text.secondary" sx={{fontWeight: 700}}>
                    Character 2 height change (d2)
                  </Typography>
                  <Typography variant="h3" component="p" sx={{fontWeight: 750, letterSpacing: "-0.04em"}}>
                    {d2 === null ? "—" : `${d2.toFixed(2)} cm`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    d2 = ∛((h1³ − (h1 − d1)³ + h2³) / width_coeff²) − h2
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Assumes size is proportional to height cubed and adjusted by the width coefficient.
                  </Typography>
                  <Box sx={{pt: 1}}>
                    <Typography variant="overline" color="text.secondary" sx={{fontWeight: 700}}>
                      Character 1 new height (h1 − d1)
                    </Typography>
                    <Typography variant="h5" component="p" sx={{fontWeight: 700}}>
                      {newChar1Height === null ? "—" : `${newChar1Height.toFixed(2)} cm`}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="overline" color="text.secondary" sx={{fontWeight: 700}}>
                      Character 2 new size (h2 + d2)
                    </Typography>
                    <Typography variant="h5" component="p" sx={{fontWeight: 700}}>
                      {newChar2Size === null ? "—" : `${newChar2Size.toFixed(2)} cm`}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
