"use client";

import {useEffect, useState, useSyncExternalStore} from "react";
import {GoogleAnalytics} from "@next/third-parties/google";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

const GA_MEASUREMENT_ID = "G-YQYWTXZBX5";
const CONSENT_STORAGE_KEY = "comp-app-analytics-consent";

type ConsentChoice = "accepted" | "rejected";
type ConsentSnapshot = {
  ready: boolean;
  choice: ConsentChoice | null;
  error: string;
};
type GoogleWindow = Window & {
  gtag?: (...args: unknown[]) => void;
};

const initialConsentSnapshot: ConsentSnapshot = {ready: false, choice: null, error: ""};
let cachedConsentSnapshot: ConsentSnapshot | null = null;
const consentListeners = new Set<() => void>();

function readConsentSnapshot(): ConsentSnapshot {
  try {
    const savedConsent = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return {
      ready: true,
      choice: savedConsent === "accepted" || savedConsent === "rejected" ? savedConsent : null,
      error: "",
    };
  } catch (error) {
    console.error("Could not read analytics consent", error);
    return {
      ready: true,
      choice: null,
      error: "Your saved choice could not be read. Analytics will stay off until you choose.",
    };
  }
}

function getConsentSnapshot() {
  cachedConsentSnapshot ??= readConsentSnapshot();
  return cachedConsentSnapshot;
}

function getServerConsentSnapshot() {
  return initialConsentSnapshot;
}

function notifyConsentListeners() {
  consentListeners.forEach((listener) => listener());
}

function onStorageChange(event: StorageEvent) {
  if (event.key !== CONSENT_STORAGE_KEY && event.key !== null) {
    return;
  }
  cachedConsentSnapshot = readConsentSnapshot();
  notifyConsentListeners();
}

function subscribeToConsent(listener: () => void) {
  consentListeners.add(listener);
  window.addEventListener("storage", onStorageChange);
  return () => {
    consentListeners.delete(listener);
    window.removeEventListener("storage", onStorageChange);
  };
}

function clearAnalyticsCookies() {
  const analyticsCookie = /^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/;
  const cookieNames = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0]?.trim())
    .filter((name): name is string => Boolean(name) && analyticsCookie.test(name));

  for (const name of cookieNames) {
    for (const path of ["/", "/comp-app"]) {
      document.cookie = `${name}=; Max-Age=0; Path=${path}; SameSite=Lax`;
    }
  }
}

function setAnalyticsAllowed(allowed: boolean) {
  Object.assign(window, {[`ga-disable-${GA_MEASUREMENT_ID}`]: !allowed});

  const gtag = (window as GoogleWindow).gtag;
  if (typeof gtag === "function") {
    gtag("consent", "update", {analytics_storage: allowed ? "granted" : "denied"});
  }

  if (!allowed) {
    clearAnalyticsCookies();
  }
}

export function CookieConsent() {
  const snapshot = useSyncExternalStore(
    subscribeToConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );
  const {ready, choice: consent, error: storageError} = snapshot;
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    if (ready) {
      setAnalyticsAllowed(consent === "accepted");
    }
  }, [ready, consent]);

  const chooseConsent = (choice: ConsentChoice) => {
    let error = "";

    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch (cause) {
      console.error("Could not save analytics consent", cause);
      error = "Your choice applies for this visit, but could not be saved in this browser.";
    }

    setAnalyticsAllowed(choice === "accepted");
    cachedConsentSnapshot = {ready: true, choice, error};
    notifyConsentListeners();
    setIsSettingsOpen(Boolean(error));
  };

  const showConsentBanner = ready && (consent === null || isSettingsOpen);

  return (
    <>
      {consent === "accepted" && <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />}

      {ready && consent !== null && !isSettingsOpen && (
        <Button
          variant="contained"
          size="small"
          onClick={() => setIsSettingsOpen(true)}
          sx={{position: "fixed", right: 16, bottom: 16, zIndex: 1400}}
        >
          Cookie settings
        </Button>
      )}

      {showConsentBanner && (
        <Paper
          component="section"
          aria-label="Cookie consent"
          elevation={8}
          sx={{
            position: "fixed",
            right: 16,
            bottom: 16,
            left: 16,
            zIndex: 1400,
            maxWidth: 960,
            mx: "auto",
            p: {xs: 2, sm: 2.5},
            border: "1px solid",
            borderColor: "rgba(23,107,91,0.28)",
            borderTop: "4px solid",
            borderTopColor: "primary.main",
            bgcolor: "#e8f3ef",
            boxShadow: "0 12px 32px rgba(27,57,48,0.18)",
          }}
        >
          <Stack
            direction={{xs: "column", sm: "row"}}
            spacing={2}
            sx={{alignItems: {sm: "center"}, justifyContent: "space-between"}}
          >
            <Stack spacing={0.5} sx={{flex: 1}}>
              <Typography variant="subtitle1" color="primary.dark" sx={{fontWeight: 700}}>
                Cookie choices
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Google Analytics helps us understand how the site is used. Analytics stays off unless you accept.
                You can change your choice at any time in Cookie settings.
              </Typography>
              {storageError && (
                <Typography variant="body2" color="error" role="alert">
                  {storageError}
                </Typography>
              )}
            </Stack>
            <Stack direction="row" useFlexGap sx={{flexWrap: "wrap", gap: 1}}>
              {consent !== null && (
                <Button variant="text" onClick={() => setIsSettingsOpen(false)}>
                  Close
                </Button>
              )}
              <Button variant="outlined" onClick={() => chooseConsent("rejected")}>
                Reject analytics
              </Button>
              <Button variant="contained" onClick={() => chooseConsent("accepted")}>
                Accept analytics
              </Button>
            </Stack>
          </Stack>
        </Paper>
      )}
    </>
  );
}
