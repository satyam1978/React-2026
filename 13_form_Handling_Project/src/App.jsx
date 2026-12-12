import React, { useEffect, useState } from "react";
import PrivacyPolicyPage from "./pages/PrivacyPolicy";
import SecurityPage from "./pages/Security";
import SupportPage from "./pages/Support";
import TermsAndConditionsPage from "./pages/TermsAndConditions";
import HomeScreen from "./screen/homeScreen/index";
import NotesScreen from "./screen/notesScreen";
import SharedNotesPage from "./screen/notesScreen/components/SharedNotesPage";

const NOTES_ROUTES = new Set([
  "/signin",
  "/register",
  "/dashboard",
  "/createnote",
  "/trash",
  "/important",
  "/settings",
  "/reminders",
  "/assistant",
  "/share-notes",
]);

const App = () => {
  const [currentPath, setCurrentPath] = useState(
    () => window.location.pathname.replace(/\/+$/, "") || "/",
  );

  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.style.colorScheme = "dark";
    localStorage.setItem("drypad-theme-mode", "dark");
    localStorage.setItem("drypad-theme", "dark");

    const handlePopState = () => {
      setCurrentPath(window.location.pathname.replace(/\/+$/, "") || "/");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (path, { replace = false } = {}) => {
    const nextPath = path.replace(/\/+$/, "") || "/";
    if (nextPath === currentPath) return;
    if (replace) window.history.replaceState({}, "", nextPath);
    else window.history.pushState({}, "", nextPath);
    setCurrentPath(nextPath);
  };

  const pageProps = { onNavigate: navigate };
  if (currentPath === "/privacy-policy") {
    return <PrivacyPolicyPage {...pageProps} />;
  }
  if (currentPath === "/terms-and-conditions") {
    return <TermsAndConditionsPage {...pageProps} />;
  }
  if (currentPath === "/support") {
    return <SupportPage {...pageProps} />;
  }
  if (currentPath === "/security") {
    return <SecurityPage {...pageProps} />;
  }
  if (
    NOTES_ROUTES.has(currentPath) ||
    /^\/notes\/[^/]+\/edit$/.test(currentPath)
  ) {
    return (
      <NotesScreen
        routePath={currentPath}
        onBackToHome={() => navigate("/")}
        onNavigate={navigate}
      />
    );
  }
  if (currentPath === "/share") {
    return (
      <SharedNotesPage
        token={new URLSearchParams(window.location.search).get("token") || ""}
      />
    );
  }

  return (
    <HomeScreen
      onOpenAuth={() => navigate("/signin")}
      onNavigate={navigate}
    />
  );
};

export default App;
