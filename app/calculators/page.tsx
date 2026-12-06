import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import {DrainCalculator} from "../DrainCalculator";
import {LengthUnitConverter} from "../LengthUnitConverter";
import {SiteHeader} from "../SiteHeader";
import {WeightCalculator} from "../WeightCalculator";

export default function CalculatorsPage() {
  return (
    <Box sx={{minHeight: "100vh", bgcolor: "background.default"}}>
      <SiteHeader activePage="calculators" />
      <Container maxWidth="xl" sx={{py: {xs: 3, md: 5}}}>
        <Stack spacing={{xs: 3, md: 4}}>
          <Box>
            <Typography variant="h4" component="h1" sx={{fontWeight: 750, letterSpacing: "-0.035em"}}>
              Calculators
            </Typography>
            <Typography color="text.secondary">
              Calculate size changes and estimate weight at a new size.
            </Typography>
          </Box>
          <DrainCalculator />
          <WeightCalculator />
          <LengthUnitConverter />
        </Stack>
      </Container>
    </Box>
  );
}
