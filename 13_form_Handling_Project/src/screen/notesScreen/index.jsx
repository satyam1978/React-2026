import React, { useCallback, useState, useEffect } from "react";
import {
  API_URL,
  THEME_COLORS,
  createPinVerifier,
  secureEncrypt,
  secureDecrypt,
} from "../../utils/helpers";
import HomeScreen from "../homeScreen";
import AuthScreen from "../authScreen/AuthScreen";
import LockScreen from "../authScreen/LockScreen";
import AlertToast from "./components/AlertToast";
import NoteCard from "./components/NoteCard";
import NoteEditorModal from "./components/NoteEditorModal";
import NotesEmptyState from "./components/NotesEmptyState";
import NotesHeader from "./components/NotesHeader";
import NotesSidebar from "./components/NotesSidebar";
import SettingsModal from "./components/SettingsModal";
import NotesAssistant from "./components/NotesAssistant";
import ReminderPopup from "./components/ReminderPopup";
import ShareNotesModal from "./components/ShareNotesModal";

function readStoredReminders(storageKey) {
  try {
    const storedReminders = localStorage.getItem(storageKey);
    if (!storedReminders) return [];

    const parsedReminders = JSON.parse(storedReminders);
    return Array.isArray(parsedReminders) ? parsedReminders : [];
  } catch (error) {
    console.error("Could not load saved reminders:", error);
    return [];
  }
}

const NotesScreen = ({ onNavigate, routePath }) => {
  const [drypadAlert, setDrypadAlert] = useState({ show: false, message: "" });
  const showAlert = (message) => {
    setDrypadAlert({ show: true, message });
    setTimeout(() => setDrypadAlert({ show: false, message: "" }), 4000);
  };

  const alertOverlay = (
    <AlertToast message={drypadAlert.show ? drypadAlert.message : ""} />
  );

  const [cooldowns, setCooldowns] = useState({});
  useEffect(() => {
    const timer = setInterval(() => {
      setCooldowns((prev) => {
        const next = { ...prev };
        let updated = false;
        for (const key in next) {
          if (next[key] > 0) {
            next[key] -= 1;
            updated = true;
          }
        }
        return updated ? next : prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getCooldown = (key) => cooldowns[key] || 0;
  const startCooldown = (key) =>
    setCooldowns((prev) => ({ ...prev, [key]: 60 }));

  const [authUser, setAuthUser] = useState(() => {
    const saved = localStorage.getItem("drypad-user");
    return saved ? JSON.parse(saved) : null;
  });
  const reminderStorageKey = `drypad-reminders-${authUser?.id || authUser?.email || "device"}`;
  const [reminders, setReminders] = useState(() =>
    localStorage.getItem("drypad-pin-verifier") ||
    sessionStorage.getItem("drypad-pin")
      ? []
      : readStoredReminders(reminderStorageKey),
  );
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("drypad-auth") === "true",
  );
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [pin, setPin] = useState(sessionStorage.getItem("drypad-pin") || null);
  const [pinVerifier, setPinVerifier] = useState(() =>
    localStorage.getItem("drypad-pin-verifier"),
  );

  const [isUnlocked, setIsUnlocked] = useState(() => {
    return (
      !localStorage.getItem("drypad-pin-verifier") &&
      !sessionStorage.getItem("drypad-pin")
    );
  });

  const [notes, setNotes] = useState([]);
  const [view, setView] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLargeScreen, setIsLargeScreen] = useState(() =>
    window.matchMedia("(min-width: 1025px)").matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1025px)");
    const updateLargeScreen = () => setIsLargeScreen(mediaQuery.matches);
    mediaQuery.addEventListener("change", updateLargeScreen);
    return () => mediaQuery.removeEventListener("change", updateLargeScreen);
  }, []);

  const [showForm, setShowForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const routeForView = useCallback(
    (nextView = view) =>
      nextView === "trash"
        ? "/trash"
        : nextView === "important"
          ? "/important"
          : "/dashboard",
    [view],
  );
  const navigateToRoute = useCallback(
    (path, options) => onNavigate?.(path, options),
    [onNavigate],
  );
  const handleViewChange = (nextView) => {
    setView(nextView);
    setIsSidebarOpen(false);
    navigateToRoute(routeForView(nextView));
  };
  const setSettingsOpen = (isOpen) => {
    setShowSettings(isOpen);
    setIsSidebarOpen(false);
    navigateToRoute(
      isOpen ? "/settings" : routeForView(),
      isOpen ? undefined : { replace: true },
    );
  };
  const openAssistant = () => {
    setShowAssistant(true);
    navigateToRoute("/assistant");
  };
  const closeAssistant = useCallback(() => {
    setShowAssistant(false);
    navigateToRoute(routeForView(), { replace: true });
  }, [navigateToRoute, routeForView]);
  const openShare = () => {
    setShowShare(true);
    navigateToRoute("/share-notes");
  };
  const closeShare = useCallback(() => {
    setShowShare(false);
    navigateToRoute(routeForView(), { replace: true });
  }, [navigateToRoute, routeForView]);
  const openReminders = () => {
    setShowReminders(true);
    navigateToRoute("/reminders");
  };
  const closeReminders = useCallback(() => {
    setShowReminders(false);
    navigateToRoute(routeForView(), { replace: true });
  }, [navigateToRoute, routeForView]);

  const [currentNoteId, setCurrentNoteId] = useState(null);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedColor, setSelectedColor] = useState(THEME_COLORS[0].code);
  const [isImportant, setIsImportant] = useState(false);

  const handleLogout = () => {
    localStorage.setItem("drypad-logout-time", Date.now().toString());
    localStorage.removeItem("drypad-auth");
    localStorage.removeItem("drypad-jwt");
    sessionStorage.removeItem("drypad-pin");
    setAuthUser(null);
    setIsAuthenticated(false);
    setIsDemoMode(false);
    setPin(null);
    setIsUnlocked(!pinVerifier);
    setNotes([]);
    setShowSettings(false);
    navigateToRoute("/signin", { replace: true });
  };

  const handleLoginSuccess = (data, loginId) => {
    setIsDemoMode(false);
    setAuthUser(data.user);
    localStorage.setItem("drypad-auth", "true");
    localStorage.setItem("drypad-jwt", data.token);
    sessionStorage.setItem("drypad-trusted-window", loginId);
    setIsAuthenticated(true);
    navigateToRoute("/dashboard", { replace: true });
    showAlert("Login Successful!");
  };

  const handleDemoLogin = () => {
    if (!import.meta.env.DEV) return;

    setIsDemoMode(true);
    setAuthUser({
      id: "local-demo-user",
      name: "Demo User",
      email: "demo@example.test",
      phone: "",
      gender: "other",
    });
    setIsAuthenticated(true);
    setIsUnlocked(true);
    setNotes([]);
    navigateToRoute("/dashboard", { replace: true });
    showAlert("Local demo mode: changes are temporary and not synced.");
  };

  useEffect(() => {
    if (pin && !pinVerifier) {
      setPinVerifier(createPinVerifier(pin));
      sessionStorage.removeItem("drypad-pin");
      setPin(null);
    }
  }, [pin, pinVerifier]);

  useEffect(() => {
    if (pinVerifier) {
      localStorage.setItem("drypad-pin-verifier", pinVerifier);
    } else {
      localStorage.removeItem("drypad-pin-verifier");
    }
  }, [pinVerifier]);

  useEffect(() => {
    let timeout;
    const lockApp = (message = "App locked after 30 seconds of inactivity.") => {
      if (pinVerifier && isAuthenticated) {
        setIsUnlocked(false);
        setPin(null);
        setNotes([]);
        setReminders([]);
        setShowSettings(false);
        setShowAssistant(false);
        setShowShare(false);
        setShowReminders(false);
        setShowForm(false);
        setTitle("");
        setContent("");
        sessionStorage.removeItem("drypad-pin");
        if (message) showAlert(message);
      }
    };
    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(lockApp, 30 * 1000);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        clearTimeout(timeout);
        lockApp("App locked because the tab was hidden.");
      } else {
        resetTimer();
      }
    };
    const handlePageHide = () => {
      clearTimeout(timeout);
      lockApp(null);
    };

    if (isAuthenticated && isUnlocked && pinVerifier) {
      window.addEventListener("mousemove", resetTimer);
      window.addEventListener("keydown", resetTimer);
      window.addEventListener("click", resetTimer);
      window.addEventListener("scroll", resetTimer);
      window.addEventListener("touchstart", resetTimer);
      document.addEventListener("visibilitychange", handleVisibilityChange);
      window.addEventListener("pagehide", handlePageHide);
      resetTimer();
    }
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("click", resetTimer);
      window.removeEventListener("scroll", resetTimer);
      window.removeEventListener("touchstart", resetTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [isAuthenticated, isUnlocked, pinVerifier]);

  const apiCall = async (action, payload = {}) => {
    if (isDemoMode) {
      if (action === "get_notes") return { success: true, notes: [] };
      if (action === "save_note") {
        return {
          success: true,
          id: payload.note?.id || `demo-${Date.now()}`,
        };
      }
      if (action === "delete_note") return { success: true };
      return { success: false, error: "Unavailable in local demo mode." };
    }

    try {
      const token = localStorage.getItem("drypad-jwt");
      const headers = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
        headers["X-Auth-Token"] = token;
      }

      const response = await fetch(API_URL, {
        method: "POST",
        headers: headers,
        credentials: "include",
        body: JSON.stringify({ action, ...payload, ...(token ? { token } : {}) }),
      });

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        console.error("API returned a non-JSON response", {
          status: response.status,
        });
        return {
          success: false,
          error: `The server returned an invalid response (HTTP ${response.status}).`,
        };
      }

      const errorMessage =
        typeof data?.error === "string" ? data.error.trim() : "";
      const isAuthError =
        /unauthorized|(?:session|token).*(?:expired|invalid)|invalid.*token/i.test(
          errorMessage,
        );
      if (isAuthError) {
        handleLogout();
        showAlert("Session expired or invalid. Please log in again.");
      }
      return data;
    } catch (error) {
      console.error("API Error:", error);
      return { success: false, error: "Network error. Is the server running?" };
    }
  };

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !isUnlocked || !authUser) {
      setReminders([]);
      return undefined;
    }
    if (isDemoMode) {
      setReminders(readStoredReminders(reminderStorageKey));
      return undefined;
    }

    const loadReminders = async () => {
      const result = await apiCall("get_reminders");
      if (!active) return;
      if (result.success) {
        setReminders(result.reminders);
      } else {
        setReminders([]);
        showAlert(result.error || "Could not load your reminders.");
      }
    };
    loadReminders();

    return () => {
      active = false;
    };
    // apiCall and showAlert are component-local callbacks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser, isAuthenticated, isDemoMode, isUnlocked, reminderStorageKey]);

  const handleSaveReminder = async (reminder) => {
    if (isDemoMode) {
      const localReminder = { ...reminder, emailStatus: "local-only" };
      const nextReminders = [localReminder, ...reminders];
      try {
        localStorage.setItem(reminderStorageKey, JSON.stringify(nextReminders));
      } catch (error) {
        console.error("Could not save reminder:", error);
        showAlert("Could not save this reminder on this device.");
        return false;
      }
      setReminders(nextReminders);
      showAlert("Reminder saved locally. Email delivery is disabled in demo mode.");
      return true;
    }

    const result = await apiCall("create_reminder", {
      note_id: reminder.noteId,
      recipients: reminder.recipients,
      scheduled_at: reminder.scheduledAt,
    });
    if (!result.success) {
      showAlert(result.error || "Could not save your reminder.");
      return false;
    }

    setReminders((currentReminders) => [result.reminder, ...currentReminders]);
    showAlert("Reminder saved. Email will be sent at the scheduled time.");
    return true;
  };

  const handleDeleteReminder = async (reminderId) => {
    if (isDemoMode) {
      const nextReminders = reminders.filter(
        (reminder) => reminder.id !== reminderId,
      );
      try {
        localStorage.setItem(reminderStorageKey, JSON.stringify(nextReminders));
      } catch (error) {
        console.error("Could not remove reminder:", error);
        showAlert("Could not remove this reminder from this device.");
        return;
      }
      setReminders(nextReminders);
      return;
    }

    const result = await apiCall("delete_reminder", { id: reminderId });
    if (!result.success) {
      showAlert(result.error || "Could not remove this reminder.");
      return;
    }
    setReminders((currentReminders) =>
      currentReminders.filter((reminder) => reminder.id !== reminderId),
    );
  };

  useEffect(() => {
    if (authUser && !isDemoMode) {
      localStorage.setItem("drypad-user", JSON.stringify(authUser));
    }
  }, [authUser, isDemoMode]);

  useEffect(() => {
    if (!isAuthenticated || !isUnlocked || !authUser?.id) {
      setNotes([]);
      return;
    }

    if (isDemoMode) {
      setNotes([]);
      return;
    }

    const loadNotes = async () => {
      const res = await apiCall("get_notes");
      if (res.success) setNotes(res.notes);
    };
    loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, isUnlocked, authUser, isDemoMode]);

  const handleOpenForm = useCallback((note = null) => {
    if (note) {
      setCurrentNoteId(note.id);
      setTitle(note.title);
      setContent(secureDecrypt(note.content, note.isEncrypted, pin));
      setSelectedColor(note.color);
      setIsImportant(note.isImportant || false);
    } else {
      setCurrentNoteId(null);
      setTitle("");
      setContent("");
      setIsImportant(false);
    }
    setShowForm(true);
    setIsSidebarOpen(false);
    navigateToRoute(
      note ? `/notes/${encodeURIComponent(note.id)}/edit` : "/createnote",
    );
  }, [navigateToRoute, pin]);

  const handleCloseForm = useCallback(() => {
    setShowForm(false);
    setCurrentNoteId(null);
    navigateToRoute(routeForView(), { replace: true });
  }, [navigateToRoute, routeForView]);

  useEffect(() => {
    const activeRoutePath =
      routePath || window.location.pathname.replace(/\/+$/, "") || "/";
    const closeOtherPanels = () => {
      setShowSettings(false);
      setShowAssistant(false);
      setShowShare(false);
      setShowReminders(false);
    };

    if (activeRoutePath === "/signin" || activeRoutePath === "/register") {
      if (isAuthenticated) {
        navigateToRoute("/dashboard", { replace: true });
      }
      return;
    }

    if (activeRoutePath === "/dashboard") {
      setView("active");
      setShowForm(false);
      closeOtherPanels();
      return;
    }
    if (activeRoutePath === "/trash" || activeRoutePath === "/important") {
      setView(activeRoutePath === "/trash" ? "trash" : "important");
      setShowForm(false);
      closeOtherPanels();
      return;
    }
    if (activeRoutePath === "/createnote") {
      setView("active");
      closeOtherPanels();
      if (!showForm) handleOpenForm();
      return;
    }
    if (activeRoutePath === "/settings") {
      setShowForm(false);
      setShowSettings(true);
      setShowAssistant(false);
      setShowShare(false);
      setShowReminders(false);
      return;
    }
    if (activeRoutePath === "/assistant") {
      setShowForm(false);
      setShowSettings(false);
      setShowAssistant(true);
      setShowShare(false);
      setShowReminders(false);
      return;
    }
    if (activeRoutePath === "/share-notes") {
      setShowForm(false);
      setShowSettings(false);
      setShowAssistant(false);
      setShowShare(true);
      setShowReminders(false);
      return;
    }
    if (activeRoutePath === "/reminders") {
      setShowForm(false);
      setShowSettings(false);
      setShowAssistant(false);
      setShowShare(false);
      setShowReminders(true);
      return;
    }

    const editMatch = activeRoutePath.match(/^\/notes\/([^/]+)\/edit$/);
    if (editMatch) {
      setView("active");
      closeOtherPanels();
      const note = notes.find(
        (item) => String(item.id) === decodeURIComponent(editMatch[1]),
      );
      if (note && String(currentNoteId) !== String(note.id)) {
        handleOpenForm(note);
      }
    }
  }, [
    routePath,
    isAuthenticated,
    notes,
    currentNoteId,
    showForm,
    handleOpenForm,
    navigateToRoute,
  ]);

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    const encodedContent = pin ? secureEncrypt(content, pin) : content;

    const noteData = {
      id: currentNoteId,
      title,
      content: encodedContent,
      color: selectedColor,
      isImportant,
      isDeleted: false,
      isEncrypted: !!pin,
      date: new Date().toLocaleString(),
    };

    const res = await apiCall("save_note", { note: noteData });
    if (res.success) {
      noteData.id = res.id;
      if (currentNoteId)
        setNotes(
          notes.map((note) => (note.id === currentNoteId ? noteData : note)),
        );
      else setNotes([noteData, ...notes]);
      handleCloseForm();
    } else showAlert("Failed to save note to database.");
  };

  const updateNoteProperty = async (id, updates) => {
    const note = notes.find((n) => n.id === id);
    const updatedNote = { ...note, ...updates };
    setNotes(notes.map((n) => (n.id === id ? updatedNote : n)));
    await apiCall("save_note", { note: updatedNote });
  };

  const handleSoftDelete = (e, id) => {
    e.stopPropagation();
    updateNoteProperty(id, { isDeleted: true, isImportant: false });
    if (activeNoteId === id) setActiveNoteId(null);
  };
  const handleRestore = (e, id) => {
    e.stopPropagation();
    updateNoteProperty(id, { isDeleted: false });
  };
  const handleToggleImportant = (e, id) => {
    e.stopPropagation();
    const note = notes.find((n) => n.id === id);
    updateNoteProperty(id, { isImportant: !note.isImportant });
  };
  const handleColorChange = (colorCode) => {
    setSelectedColor(colorCode);
    if (activeNoteId) updateNoteProperty(activeNoteId, { color: colorCode });
  };
  const handlePermanentDelete = async (e, id) => {
    e.stopPropagation();
    setNotes(notes.filter((n) => n.id !== id));
    await apiCall("delete_note", { id });
  };

  const filteredNotes = notes.filter((note) => {
    const searchLower = searchQuery.toLowerCase();
    const noteContent = secureDecrypt(
      note.content,
      note.isEncrypted,
      pin,
    ).toLowerCase();
    const matchesSearch =
      note.title.toLowerCase().includes(searchLower) ||
      noteContent.includes(searchLower);
    if (view === "trash") return note.isDeleted && matchesSearch;
    if (view === "important")
      return !note.isDeleted && note.isImportant && matchesSearch;
    return !note.isDeleted && matchesSearch;
  });

  const isDark = true;
  const themeClasses = {
    bg: isDark ? "bg-[rgb(24,23,23)]" : "bg-white",
    sidebar: isDark
      ? "bg-[rgb(24,23,23)] border-gray-800"
      : "bg-gray-50 border-gray-200",
    textPrimary: isDark ? "text-white" : "text-gray-900",
    textSecondary: isDark ? "text-gray-400" : "text-gray-500",
    modalBg: isDark ? "bg-gray-900 border-gray-800" : "bg-white",
    inputLabel: `block text-xs font-bold mb-1.5 ${isDark ? "text-gray-300" : "text-gray-800"}`,
    inputField: `w-full min-h-12 px-4 py-3 border rounded-xl text-sm outline-none transition-all ${isDark ? "bg-gray-800 border-gray-700 text-white focus:border-gray-500 focus:ring-1 focus:ring-gray-500" : "bg-white border-gray-200 text-gray-900 focus:border-gray-900 focus:ring-1 focus:ring-gray-900"}`,
    primaryBtn: "w-full min-h-12 rounded-xl bg-pink-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-pink-700",
    secondaryBtn: `w-full min-h-12 py-3 rounded-xl text-sm font-semibold transition-colors border flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${isDark ? "bg-transparent border-gray-700 text-gray-300 hover:bg-gray-800" : "bg-white border-gray-200 text-gray-800 hover:bg-gray-50"}`,
  };

  if (!isAuthenticated) {
    if (
      isLargeScreen &&
      (routePath === "/signin" || routePath === "/register")
    ) {
      return (
        <>
          {alertOverlay}
          <HomeScreen
            onOpenAuth={() => navigateToRoute("/signin")}
            onNavigate={navigateToRoute}
            authContent={
              <AuthScreen
                key={routePath === "/register" ? "register" : "login"}
                initialMode={routePath === "/register" ? "register" : "login"}
                apiCall={apiCall}
                showAlert={showAlert}
                getCooldown={getCooldown}
                startCooldown={startCooldown}
                onLoginSuccess={handleLoginSuccess}
                themeClasses={themeClasses}
                isDark={isDark}
                onNavigate={onNavigate}
                onDemoLogin={handleDemoLogin}
                embedded
              />
            }
          />
        </>
      );
    }

    return (
      <>
        {alertOverlay}
        
        <AuthScreen
          key={routePath === "/register" ? "register" : "login"}
          initialMode={routePath === "/register" ? "register" : "login"}
          apiCall={apiCall}
          showAlert={showAlert}
          getCooldown={getCooldown}
          startCooldown={startCooldown}
          onLoginSuccess={handleLoginSuccess}
          themeClasses={themeClasses}
          isDark={isDark}
          onNavigate={onNavigate}
          onDemoLogin={handleDemoLogin}
        />
      </>
    );
  }

  if (!isUnlocked && (pin !== null || pinVerifier)) {
    return (
      <>
        {alertOverlay}
        <LockScreen
          apiCall={apiCall}
          authUser={authUser} // FIX: Added authUser so Factory Reset can send the email OTP
          pin={pin}
          pinVerifier={pinVerifier}
          setIsUnlocked={setIsUnlocked}
          setPin={setPin}
          setPinVerifier={setPinVerifier}
          setNotes={setNotes}
          handleLogout={handleLogout}
          getCooldown={getCooldown}
          startCooldown={startCooldown}
          showAlert={showAlert}
          themeClasses={themeClasses}
          isDark={isDark}
        />
      </>
    );
  }

  return (
    <div
      className={`h-screen h-[100dvh] w-full flex relative overflow-hidden transition-colors duration-300 ${themeClasses.bg}`}
    >
      {alertOverlay}

      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <NotesSidebar
        handleOpenForm={handleOpenForm}
        handleColorChange={handleColorChange}
        isSidebarOpen={isSidebarOpen}
        setShowSettings={setSettingsOpen}
        setView={handleViewChange}
        selectedColor={selectedColor}
        themeClasses={themeClasses}
        view={view}
      />

      <div className="min-w-0 flex-1 h-full p-4 pb-24 md:p-8 overflow-y-auto w-full flex flex-col">
        <NotesHeader
          isDark={isDark}
          searchQuery={searchQuery}
          setIsSidebarOpen={setIsSidebarOpen}
          setSearchQuery={setSearchQuery}
          themeClasses={themeClasses}
          view={view}
          onOpenAssistant={openAssistant}
          onOpenShare={openShare}
          onOpenReminders={openReminders}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              activeNoteId={activeNoteId}
              handleOpenForm={handleOpenForm}
              handlePermanentDelete={handlePermanentDelete}
              handleRestore={handleRestore}
              handleSoftDelete={handleSoftDelete}
              handleToggleImportant={handleToggleImportant}
              note={note}
              pin={pin}
              setActiveNoteId={setActiveNoteId}
              view={view}
            />
          ))}
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={() => handleOpenForm()}
            aria-label="Create note"
            className="fixed bottom-5 right-5 z-20 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-600 text-3xl font-light text-white shadow-xl shadow-black/30 md:hidden"
          >
            +
          </button>
        )}

        {filteredNotes.length === 0 && !showForm && (
          <NotesEmptyState
            isDark={isDark}
            searchQuery={searchQuery}
            themeClasses={themeClasses}
          />
        )}

        <SettingsModal
          showSettings={showSettings}
          setShowSettings={setSettingsOpen}
          authUser={authUser}
          setAuthUser={setAuthUser}
          handleLogout={handleLogout}
          pin={pin}
          setPin={setPin}
          setPinVerifier={setPinVerifier}
          setIsUnlocked={setIsUnlocked}
          notes={notes}
          setNotes={setNotes}
          apiCall={apiCall}
          showAlert={showAlert}
          getCooldown={getCooldown}
          startCooldown={startCooldown}
          themeClasses={themeClasses}
          isDark={isDark}
        />

        <NoteEditorModal
          content={content}
          currentNoteId={currentNoteId}
          handleCloseForm={handleCloseForm}
          handleSaveNote={handleSaveNote}
          isDark={isDark}
          isImportant={isImportant}
          setContent={setContent}
          setIsImportant={setIsImportant}
          setTitle={setTitle}
          selectedColor={selectedColor}
          showForm={showForm}
          themeClasses={themeClasses}
          title={title}
        />

        <NotesAssistant
          isOpen={showAssistant}
          onClose={closeAssistant}
          isDark={isDark}
          apiCall={apiCall}
          isDemoMode={isDemoMode}
          notes={notes
            .filter((note) => !note.isDeleted)
            .map((note) => ({
              id: note.id,
              content: secureDecrypt(note.content, note.isEncrypted, pin),
            }))}
        />

        <ShareNotesModal
          isOpen={showShare}
          onClose={closeShare}
          notes={notes
            .filter((note) => !note.isDeleted)
            .map((note) => ({
              ...note,
              content: secureDecrypt(note.content, note.isEncrypted, pin),
            }))}
          accountEmail={authUser?.email || ""}
          isDark={isDark}
          apiCall={apiCall}
        />

        <ReminderPopup
          isOpen={showReminders}
          onClose={closeReminders}
          notes={notes}
          reminders={reminders}
          onSaveReminder={handleSaveReminder}
          onDeleteReminder={handleDeleteReminder}
          themeClasses={themeClasses}
          isDark={isDark}
        />
      </div>
    </div>
  );
};

export default NotesScreen;
