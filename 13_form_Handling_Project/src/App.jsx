import React, { useEffect, useState } from "react";
import Form from "./components/Forms";
import PrivacyPolicyPage from "./pages/PrivacyPolicy";
import SecurityPage from "./pages/Security";
import SupportPage from "./pages/Support";
import TermsAndConditionsPage from "./pages/TermsAndConditions";
import HomeScreen from "./screen/homeScreen/index";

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

  const navigate = (path) => {
    const nextPath = path.replace(/\/+$/, "") || "/";
    if (nextPath === currentPath) return;
    window.history.pushState({}, "", nextPath);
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
  if (currentPath === "/signin") {
    return (
      <Form
        onBackToHome={() => navigate("/")}
        onNavigate={navigate}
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