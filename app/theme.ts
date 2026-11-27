import {createTheme} from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {main: "#176b5b"},
    secondary: {main: "#e18b52"},
    background: {default: "#f4f7f6", paper: "#ffffff"},
    text: {primary: "#20332f", secondary: "#64746f"},
  },
  shape: {borderRadius: 14},
  typography: {
    fontFamily: "var(--font-geist-sans), Arial, sans-serif",
    button: {textTransform: "none", fontWeight: 600},
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #e3ebe8",
          boxShadow: "0 8px 28px rgba(27, 57, 48, 0.06)",
        },
      },
    },
    MuiButton: {
      defaultProps: {disableElevation: true},
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {borderRadius: 10},
      },
    },
  },
});
