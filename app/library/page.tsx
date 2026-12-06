"use client";

import {useEffect, useRef, useState} from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import {SiteHeader} from "../SiteHeader";
import {listSavedFigures, removeFigure, type SavedFigureImagePreset, type SavedFigurePreset} from "../savedFigureLibrary";

type SavedFigureCardData = {
  preset: SavedFigurePreset;
  previewPreset?: SavedFigureImagePreset;
  previewName: string;
  previewUrl?: string;
};

function FigureImagePreview({
  name,
  preset,
  imageUrl,
}: {
  name: string;
  preset: SavedFigureImagePreset;
  imageUrl: string;
}) {
  return (
    <Stack spacing={0.75} sx={{minWidth: 0}}>
      <Typography variant="subtitle2" sx={{fontWeight: 700}}>
        {name} ({preset.measurementCM} cm)
      </Typography>
      <Box
        sx={{
          height: 320,
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          bgcolor: "#f7faf9",
        }}
      >
        <Box
          component="img"
          src={imageUrl}
          alt={`${name} figure`}
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            opacity: 1 - preset.transparency / 100,
            transform: preset.mirrored ? "scaleX(-1)" : undefined,
          }}
        />
      </Box>
    </Stack>
  );
}

export default function LibraryPage() {
  const [figures, setFigures] = useState<SavedFigureCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const previewUrlsById = useRef(new Map<string, string[]>());

  useEffect(() => {
    let isActive = true;
    const createdUrls = new Map<string, string[]>();

    void listSavedFigures()
      .then((presets) => {
        const cards = presets.map((preset) => {
          const previewPreset = preset.height ?? preset.length;
          const previewName = preset.height
            ? preset.heightName ?? preset.name
            : preset.lengthName ?? preset.name;
          const previewUrl = previewPreset
            ? URL.createObjectURL(previewPreset.image)
            : undefined;
          createdUrls.set(preset.id, previewUrl ? [previewUrl] : []);
          return {preset, previewPreset, previewName, previewUrl};
        });

        if (isActive) {
          previewUrlsById.current = createdUrls;
          setFigures(cards);
        } else {
          createdUrls.forEach((urls) => urls.forEach((url) => URL.revokeObjectURL(url)));
        }
      })
      .catch((error: unknown) => {
        createdUrls.forEach((urls) => urls.forEach((url) => URL.revokeObjectURL(url)));
        console.error("Could not load saved figures", error);
        if (isActive) setErrorMessage("Could not load saved figures from this browser.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
      previewUrlsById.current.forEach((urls) => urls.forEach((url) => URL.revokeObjectURL(url)));
      previewUrlsById.current.clear();
    };
  }, []);

  const onRemoveFigure = async (figure: SavedFigurePreset) => {
    setRemovingId(figure.id);
    setErrorMessage("");

    try {
      await removeFigure(figure.id);
      previewUrlsById.current.get(figure.id)?.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsById.current.delete(figure.id);
      setFigures((currentFigures) => currentFigures.filter(({preset}) => preset.id !== figure.id));
    } catch (error) {
      console.error("Could not remove saved figure", error);
      setErrorMessage(`Could not remove "${figure.name}" from the library.`);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <Box sx={{minHeight: "100vh", bgcolor: "background.default"}}>
      <SiteHeader activePage="library" />
      <Container maxWidth="xl" sx={{py: {xs: 3, md: 5}}}>
        <Stack spacing={{xs: 3, md: 4}}>
          <Box>
            <Typography variant="h4" component="h1" sx={{fontWeight: 750, letterSpacing: "-0.035em"}}>
              Figure library
            </Typography>
            <Typography color="text.secondary">
              Saved figures are stored in this browser and are available from both charts.
            </Typography>
          </Box>

          {errorMessage && (
            <Typography color="error" role="alert">
              {errorMessage}
            </Typography>
          )}
          {isLoading && (
            <Typography color="text.secondary" role="status">
              Loading saved figures...
            </Typography>
          )}
          {!isLoading && !errorMessage && figures.length === 0 && (
            <Card>
              <CardContent>
                <Typography color="text.secondary">
                  No saved figures yet. Use “Save to library” in a figure’s image settings to add one.
                </Typography>
              </CardContent>
            </Card>
          )}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {xs: "1fr", lg: "repeat(2, minmax(0, 1fr))"},
              gap: 2,
            }}
          >
            {figures.map(({preset, previewPreset, previewName, previewUrl}) => (
              <Card key={preset.id} component="article">
                <CardContent sx={{p: {xs: 2, sm: 2.5}, "&:last-child": {pb: {xs: 2, sm: 2.5}}}}>
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={1} sx={{alignItems: "center", justifyContent: "space-between"}}>
                      <Box sx={{minWidth: 0}}>
                        <Typography variant="h6" sx={{fontWeight: 700, overflowWrap: "anywhere"}}>
                          {preset.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Saved {new Date(preset.savedAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                      <Button
                        color="error"
                        onClick={() => void onRemoveFigure(preset)}
                        disabled={removingId !== null}
                        aria-label={`Remove ${preset.name} from library`}
                      >
                        {removingId === preset.id ? "Removing..." : "Remove"}
                      </Button>
                    </Stack>
                    {previewPreset && previewUrl && (
                      <FigureImagePreview
                        name={previewName}
                        preset={previewPreset}
                        imageUrl={previewUrl}
                      />
                    )}
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
