import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import {Comparator} from "./Comparator";
import {SiteHeader} from "./SiteHeader";

export default function Home() {
  return (
    <Box sx={{minHeight: "100vh", bgcolor: "background.default"}}>
      <SiteHeader activeChart="height" />
      <Container maxWidth="xl" sx={{py: {xs: 3, md: 5}}}>
        <Comparator />
      </Container>
    </Box>
  );
}

