import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

import {LengthComparator} from "../LengthComparator";
import {SiteHeader} from "../SiteHeader";

export default function LengthPage() {
  return (
    <Box sx={{minHeight: "100vh", bgcolor: "background.default"}}>
      <SiteHeader activeChart="length" />
      <Container maxWidth="xl" sx={{py: {xs: 3, md: 5}}}>
        <LengthComparator />
      </Container>
    </Box>
  );
}