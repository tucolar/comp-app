"use client";

import {useRouter} from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

type SiteHeaderProps = {
  activePage: "height" | "length" | "calculators" | "library";
};

export function SiteHeader({activePage}: SiteHeaderProps) {
  const router = useRouter();

  return (
    <Box
      component="header"
      sx={{
        color: "common.white",
        background: "linear-gradient(115deg, #163d35 0%, #176b5b 65%, #258775 100%)",
        py: {xs: 2, sm: 2.5},
      }}
    >
      <Container maxWidth="xl">
        <Stack
          direction={{xs: "column", sm: "row"}}
          spacing={2}
          sx={{alignItems: {xs: "stretch", sm: "center"}, justifyContent: "space-between"}}
        >
          <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
            <Box
              sx={{
                width: 44,
                height: 44,
                display: "grid",
                flexShrink: 0,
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

          <Stack direction="row" useFlexGap sx={{flexWrap: "wrap", gap: 1}}>
            <Button
              color="inherit"
              variant={activePage === "height" ? "contained" : "text"}
              onClick={() => router.push("/")}
              aria-current={activePage === "height" ? "page" : undefined}
              sx={activePage === "height" ? {bgcolor: "rgba(255,255,255,0.16)"} : undefined}
            >
              Height chart
            </Button>
            <Button
              color="inherit"
              variant={activePage === "length" ? "contained" : "text"}
              onClick={() => router.push("/length")}
              aria-current={activePage === "length" ? "page" : undefined}
              sx={activePage === "length" ? {bgcolor: "rgba(255,255,255,0.16)"} : undefined}
            >
              Length chart
            </Button>
            <Button
              color="inherit"
              variant={activePage === "calculators" ? "contained" : "text"}
              onClick={() => router.push("/calculators")}
              aria-current={activePage === "calculators" ? "page" : undefined}
              sx={activePage === "calculators" ? {bgcolor: "rgba(255,255,255,0.16)"} : undefined}
            >
              Calculators
            </Button>
            <Button
              color="inherit"
              variant={activePage === "library" ? "contained" : "text"}
              onClick={() => router.push("/library")}
              aria-current={activePage === "library" ? "page" : undefined}
              sx={activePage === "library" ? {bgcolor: "rgba(255,255,255,0.16)"} : undefined}
            >
              Library
            </Button>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}