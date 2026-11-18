import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Menu,
  Search,
  Star,
  Settings,
  Ghost,
  SearchX,
  RefreshCw,
} from "lucide-react";

import {
  API_URL,
  THEME_COLORS,
  secureEncrypt,
  secureDecrypt,
} from "../utils/helpers";
import AuthScreen from "./AuthScreen";
import LockScreen from "./LockScreen";
import SettingsModal from "./SettingsModal";

const Form = ({ onBackToHome, onNavigate }) => {
  const [drypadAlert, setDrypadAlert] = useState({ show: false, message: "" });
  const showAlert = (message) => {
    setDrypadAlert({ show: true, message });
    setTimeout(() => setDrypadAlert({ show: false, message: "" }), 4000);
  };

  const alertOverlay = drypadAlert.show && (
    <div className="fixed top-8 left-1/2 transform -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 fade-in duration-300 pointer-events-none">
      <div className="bg-[#18181b] border border-gray-700 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 text-sm font-medium">
        <div className="w-2 h-2 bg-[#0177db] rounded-full animate-pulse"></div>
        <span className="text-gray-400 font-normal">DryPad says:</span>
        <span>{drypadAlert.message}</span>
      </div>
    </div>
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
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("drypad-auth") === "true",
  );
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [pin, setPin] = useState(sessionStorage.getItem("drypad-pin") || null);

  // SECURED: Perfectly handles new users vs returning users
  const [isUnlocked, setIsUnlocked] = useState(() => {
    if (!sessionStorage.getItem("drypad-pin")) return true;
    return sessionStorage.getItem("drypad-unlocked") === "true";
  });

  const [notes, setNotes] = useState([]);
  const [view, setView] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
    sessionStorage.removeItem("drypad-unlocked");
    setAuthUser(null);
    setIsAuthenticated(false);
    setIsDemoMode(false);
    setIsUnlocked(!pin);
    setNotes([]);
    setShowSettings(false);
  };

  const handleLoginSuccess = (data, loginId) => {
    setIsDemoMode(false);
    setAuthUser(data.user);
    localStorage.setItem("drypad-auth", "true");
    localStorage.setItem("drypad-jwt", data.token);
    sessionStorage.setItem("drypad-trusted-window", loginId);
    setIsAuthenticated(true);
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
    showAlert("Local demo mode: changes are temporary and not synced.");
  };

  useEffect(() => {
    if (isUnlocked) sessionStorage.setItem("drypad-unlocked", "true");
    else sessionStorage.removeItem("drypad-unlocked");
  }, [isUnlocked]);

  useEffect(() => {
    let timeout;
    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (pin && isAuthenticated) {
          setIsUnlocked(false);
          showAlert("App auto-locked due to 30 minutes of inactivity.");
        }
      }, 1800000);
    };

    if (isAuthenticated && isUnlocked) {
      window.addEventListener("mousemove", resetTimer);
      window.addEventListener("keydown", resetTimer);
      window.addEventListener("click", resetTimer);
      window.addEventListener("scroll", resetTimer);
      resetTimer();
    }
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("click", resetTimer);
      window.removeEventListener("scroll", resetTimer);
    };
  }, [isAuthenticated, isUnlocked, pin]);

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
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const response = await fetch(API_URL, {
        method: "POST",
        headers: headers,
        credentials: "include",
        body: JSON.stringify({ action, ...payload }),
      });

      const data = await response.json();

      if (
        data.error === "Unauthorized" ||
        data.error === "Session expired from another login"
      ) {
        handleLogout();
        showAlert(
          data.error === "Unauthorized"
            ? "Session expired. Please log in again."
            : "Logged out: You signed into this device type elsewhere.",
        );
      }
      return data;
    } catch (error) {
      console.error("API Error:", error);
      return { success: false, error: "Network error. Is the server running?" };
    }
  };

  useEffect(() => {
    if (authUser && !isDemoMode) {
      localStorage.setItem("drypad-user", JSON.stringify(authUser));
    }
  }, [authUser, isDemoMode]);

  useEffect(() => {
    if (isDemoMode) {
      setNotes([]);
      return;
    }

    const loadNotes = async () => {
      const res = await apiCall("get_notes");
      if (res.success) setNotes(res.notes);
    };
    if (isAuthenticated && authUser && authUser.id) loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authUser, isDemoMode]);

  const handleOpenForm = (note = null) => {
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
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setCurrentNoteId(null);
  };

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
    inputField: `w-full px-3 py-2 border rounded-lg text-sm outline-none transition-all ${isDark ? "bg-gray-800 border-gray-700 text-white focus:border-gray-500 focus:ring-1 focus:ring-gray-500" : "bg-white border-gray-200 text-gray-900 focus:border-gray-900 focus:ring-1 focus:ring-gray-900"}`,
    primaryBtn: `w-full py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isDark ? "bg-white text-gray-900 hover:bg-gray-200" : "bg-[#18181b] text-white hover:bg-black"}`,
    secondaryBtn: `w-full py-2.5 rounded-lg text-sm font-medium transition-colors border flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${isDark ? "bg-transparent border-gray-700 text-gray-300 hover:bg-gray-800" : "bg-white border-gray-200 text-gray-800 hover:bg-gray-50"}`,
  };

  if (!isAuthenticated) {
    return (
      <>
        {alertOverlay}
        {onBackToHome && (
          <button
            type="button"
            onClick={onBackToHome}
            className="fixed left-4 top-4 z-50 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm font-medium text-gray-100 shadow-sm transition-colors hover:bg-gray-800"
          >
            Back to home
          </button>
        )}
        <AuthScreen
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

  // FIX: Added 'pin !== null' safety check so new users never hit this screen accidentally.
  if (!isUnlocked && pin !== null) {
    return (
      <>
        {alertOverlay}
        <LockScreen
          apiCall={apiCall}
          authUser={authUser} // FIX: Added authUser so Factory Reset can send the email OTP
          pin={pin}
          setIsUnlocked={setIsUnlocked}
          setPin={setPin}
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
      className={`h-screen w-screen flex relative overflow-hidden transition-colors duration-300 ${themeClasses.bg}`}
    >
      {alertOverlay}

      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div
        className={`absolute md:relative z-40 h-full w-24 min-w-[96px] ${themeClasses.sidebar} border-r py-6 flex flex-col items-center transition-transform duration-300 ease-in-out ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="brand mb-8 px-2 w-full flex justify-center select-none cursor-default">
          <h2
            className={`text-xl font-black tracking-tighter mt-4 flex items-baseline ${themeClasses.textPrimary}`}
          >
            DryPad
            <span className="text-[#0177db] text-2xl leading-[0] ml-[1px]">
              .
            </span>
          </h2>
        </div>

        <div
          onClick={() => handleOpenForm()}
          className={`plus flex justify-center items-center h-10 w-10 border rounded-full transition-colors shadow-sm cursor-pointer ${isDark ? "bg-white text-gray-900 border-white hover:bg-gray-200" : "bg-[#18181b] text-white border-[#18181b] hover:bg-black"}`}
        >
          <Plus strokeWidth={2.5} size={20} />
        </div>

        <div className="flex flex-col gap-6 mt-10">
          <button
            onClick={() => setView("active")}
            className={`p-2 rounded-lg transition cursor-pointer ${view === "active" ? (isDark ? "bg-gray-800 text-white" : "bg-gray-200 text-gray-900") : `${themeClasses.textSecondary} ${isDark ? "hover:text-white" : "hover:text-gray-900"}`}`}
          >
            <Menu size={22} />
          </button>
          <button
            onClick={() => setView("important")}
            className={`p-2 rounded-lg transition cursor-pointer ${view === "important" ? "text-yellow-500" : `${themeClasses.textSecondary} ${isDark ? "hover:text-white" : "hover:text-gray-900"}`}`}
          >
            <Star
              size={22}
              fill={view === "important" ? "currentColor" : "none"}
            />
          </button>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <p
            className={`${themeClasses.textSecondary} text-[9px] font-bold uppercase tracking-wider`}
          >
            Themes
          </p>
          {THEME_COLORS.map((theme, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleColorChange(theme.code)}
              aria-label={`${theme.name} note color`}
              title={theme.name}
              className={`h-6 w-6 rounded-full cursor-pointer transition-transform hover:scale-110 border border-black/10 ${selectedColor === theme.code ? "ring-2 ring-gray-400 ring-offset-2" : ""} ${isDark ? "ring-offset-gray-900" : "ring-offset-white"}`}
              style={{ backgroundColor: theme.code }}
            />
          ))}
        </div>
        <div className="flex-grow"></div>
        <button
          onClick={() => setShowSettings(true)}
          className={`p-3 transition cursor-pointer ${themeClasses.textSecondary} ${isDark ? "hover:text-white" : "hover:text-gray-900"}`}
        >
          <Settings size={22} />
        </button>
      </div>

      <div className="flex-1 h-full p-4 md:p-8 overflow-y-auto w-full flex flex-col">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4 flex-1">
            <button
              className={`md:hidden ${themeClasses.textPrimary}`}
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={28} />
            </button>
            <div
              className={`flex items-center gap-2 ${themeClasses.inputField} max-w-md bg-transparent`}
            >
              <Search size={16} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none w-full text-sm"
              />
            </div>
          </div>
          <button
            onClick={() => setView("trash")}
            className={`p-2.5 rounded-lg transition border cursor-pointer ${view === "trash" ? "border-red-500 text-red-500 bg-red-50" : `${themeClasses.textSecondary} border-transparent hover:border-gray-200 ${isDark ? "hover:text-white" : "hover:text-gray-900"}`}`}
          >
            <Trash2 size={20} />
          </button>
        </div>

        <div className="mb-8">
          <h1
            className={`${themeClasses.textPrimary} text-3xl font-bold tracking-tight capitalize`}
          >
            {view === "active"
              ? "Notes"
              : view === "trash"
                ? "Trash"
                : "Important"}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              onClick={() => view !== "trash" && setActiveNoteId(note.id)}
              className={`relative group p-5 rounded-xl border border-black/10 cursor-pointer transition-all duration-200 min-h-[200px] flex flex-col ${activeNoteId === note.id ? "ring-2 ring-gray-900" : "hover:border-gray-400"}`}
              style={{ backgroundColor: note.color, color: "#1f2937" }}
            >
              {note.isImportant && (
                <div className="absolute top-4 right-4 z-10">
                  <Star
                    size={16}
                    className="text-yellow-700"
                    fill="currentColor"
                  />
                </div>
              )}
              <h3
                className={`font-bold text-lg mb-2 break-words leading-tight ${note.isImportant ? "pr-8" : "pr-2"}`}
              >
                {note.title}
              </h3>
              <p className="whitespace-pre-wrap flex-grow break-words text-gray-800 leading-relaxed text-[13px] overflow-hidden">
                {secureDecrypt(note.content, note.isEncrypted, pin)}
              </p>
              <span className="text-[11px] font-semibold text-gray-500 mt-4 block">
                {note.date}
              </span>

              <div className="absolute bottom-4 right-4 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                {view !== "trash" ? (
                  <>
                    <button
                      onClick={(e) => handleToggleImportant(e, note.id)}
                      className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors cursor-pointer"
                    >
                      <Star
                        size={14}
                        className="text-gray-800"
                        fill={note.isImportant ? "currentColor" : "none"}
                      />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenForm(note);
                      }}
                      className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors cursor-pointer"
                    >
                      <Edit2 size={14} className="text-gray-800" />
                    </button>
                    <button
                      onClick={(e) => handleSoftDelete(e, note.id)}
                      className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors text-red-600 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={(e) => handleRestore(e, note.id)}
                      className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors cursor-pointer"
                    >
                      <RefreshCw size={14} className="text-green-700" />
                    </button>
                    <button
                      onClick={(e) => handlePermanentDelete(e, note.id)}
                      className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} className="text-red-600" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredNotes.length === 0 && !showForm && (
          <div
            className={`flex flex-col items-center justify-center h-[50vh] ${themeClasses.textSecondary} text-center px-4 animate-in fade-in zoom-in duration-500`}
          >
            {searchQuery ? (
              <>
                <div
                  className={`p-6 rounded-full mb-5 ${isDark ? "bg-gray-800" : "bg-gray-100"}`}
                >
                  <SearchX
                    size={48}
                    strokeWidth={1.5}
                    className="text-[#0177db] opacity-60"
                  />
                </div>
                <h3
                  className={`text-xl font-bold mb-1 ${themeClasses.textPrimary}`}
                >
                  No matches found
                </h3>
                <p className="text-sm">
                  We couldn't find any notes matching "{searchQuery}".
                </p>
              </>
            ) : (
              <>
                <div
                  className={`p-6 rounded-full mb-5 transform -rotate-6 transition-transform hover:rotate-0 duration-300 ${isDark ? "bg-gray-800" : "bg-gray-100"}`}
                >
                  <Ghost
                    size={48}
                    strokeWidth={1.5}
                    className="text-[#0177db] opacity-60"
                  />
                </div>
                <h3
                  className={`text-xl font-bold mb-1 ${themeClasses.textPrimary}`}
                >
                  It's awfully quiet here...
                </h3>
                <p className="text-sm">
                  Why aren't you creating any notes? 😉
                  <br />
                  Click the <strong className="text-[#0177db]">+</strong> icon
                  on the left to start.
                </p>
              </>
            )}
          </div>
        )}

        <SettingsModal
          showSettings={showSettings}
          setShowSettings={setShowSettings}
          authUser={authUser}
          setAuthUser={setAuthUser}
          handleLogout={handleLogout}
          pin={pin}
          setPin={setPin}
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

        {showForm && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div
              className={`${isDark ? "bg-gray-900 border-gray-700" : "bg-white"} w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden border flex flex-col`}
            >
              <div
                className={`flex justify-between items-center p-4 border-b ${isDark ? "border-gray-800" : "border-gray-100"}`}
              >
                <h2
                  className={`text-base font-bold ${themeClasses.textPrimary}`}
                >
                  {currentNoteId ? "Edit Note" : "Create Note"}
                </h2>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className={`${themeClasses.textSecondary} hover:${themeClasses.textPrimary} cursor-pointer`}
                >
                  <X size={20} />
                </button>
              </div>
              <form
                onSubmit={handleSaveNote}
                className="p-6 flex flex-col overflow-x-auto overflow-y-auto"
                style={{ backgroundColor: selectedColor }}
              >
                <input
                  autoFocus
                  className="w-full text-xl font-bold text-gray-900 bg-transparent outline-none mb-4 placeholder-gray-500"
                  type="text"
                  placeholder="Note Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <textarea
                  placeholder="Start typing..."
                  className="w-full h-64 resize-none text-gray-800 text-sm bg-transparent outline-none placeholder-gray-500"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                ></textarea>
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-black/10">
                  <button
                    type="button"
                    onClick={() => setIsImportant(!isImportant)}
                    className={`p-2 rounded-md transition-colors cursor-pointer ${isImportant ? "bg-yellow-400 text-yellow-900" : "bg-black/5 text-gray-800"}`}
                  >
                    <Star
                      size={18}
                      fill={isImportant ? "currentColor" : "none"}
                    />
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className="px-4 py-2 text-sm font-medium text-gray-800 bg-white/50 border border-black/10 rounded-md cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 text-sm font-medium bg-[#18181b] text-white rounded-md cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Form;
