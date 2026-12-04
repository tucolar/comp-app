import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

import {DrainCalculator} from "../DrainCalculator";
import {SiteHeader} from "../SiteHeader";

export default function DrainPage() {
  return (
    <Box sx={{minHeight: "100vh", bgcolor: "background.default"}}>
      <SiteHeader activeChart="drain" />
      <Container maxWidth="xl" sx={{py: {xs: 3, md: 5}}}>
        <DrainCalculator />
      </Container>
    </Box>
  );
}
