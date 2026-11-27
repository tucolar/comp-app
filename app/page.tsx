import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {Providers} from "./Providers";
import {Comparator} from "./Comparator";

export default function Home() {
  return (
    <Providers>
      <Box sx={{minHeight: "100vh", bgcolor: "background.default"}}>
        <Box
          component="header"
          sx={{
            color: "common.white",
            background: "linear-gradient(115deg, #163d35 0%, #176b5b 65%, #258775 100%)",
            py: {xs: 2.5, sm: 3.5},
          }}
        >
          <Container maxWidth="xl">
            <Stack direction="row" spacing={2} sx={{alignItems: "center"}}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 2.5,
                  bgcolor: "rgba(255,255,255,0.14)",
                  fontWeight: 800,
                  letterSpacing: "-0.05em",
                }}
              >
                C
              </Box>
              <Box>
                <Typography variant="overline" sx={{opacity: 0.76, letterSpacing: "0.16em"}}>
                  COMP-APP
                </Typography>
                <Typography variant="h5" sx={{fontWeight: 700, lineHeight: 1.15}}>
                  Figure comparison studio
                </Typography>
              </Box>
            </Stack>
          </Container>
        </Box>

        <Container maxWidth="xl" sx={{py: {xs: 3, md: 5}}}>
          <Comparator />
        </Container>
      </Box>
    </Providers>
  );
}

