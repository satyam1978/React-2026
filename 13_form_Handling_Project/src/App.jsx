import React, { useState, useEffect } from 'react';
import CryptoJS from 'crypto-js';
import { 
  Plus, Edit2, Trash2, X, Menu, Search, Star, 
  Settings, User, Shield, Moon, Sun, Lock, RefreshCw, CheckCircle2,
  LogOut, Send, KeyRound, Eye, EyeOff, SearchX, Ghost 
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

const THEME_COLORS = [
  { name: 'yellow', code: '#fef08a' },
  { name: 'green', code: '#bbf7d0' },
  { name: 'blue', code: '#bfdbfe' },
  { name: 'red', code: '#fecaca' },
  { name: 'gray', code: '#e5e7eb' },
];

const secureEncrypt = (data, secret) => CryptoJS.AES.encrypt(data, secret).toString();
const secureDecrypt = (data, isEncrypted, secret) => {
  if (!isEncrypted) return data; 
  if (!secret) return "🔒 [Locked - Enter PIN]";
  try {
    const bytes = CryptoJS.AES.decrypt(data, secret);
    const originalText = bytes.toString(CryptoJS.enc.Utf8);
    if (!originalText) return decodeURIComponent(atob(data));
    return originalText;
  } catch {
    try { return decodeURIComponent(atob(data)); } catch { return "🔒 [Decryption Failed]"; }
  } 
};

const generateAuthCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();
const isStrongPassword = (pass) => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/.test(pass);

const App = () => {
  const [drypadAlert, setDrypadAlert] = useState({ show: false, message: '' });
  const showAlert = (message) => {
    setDrypadAlert({ show: true, message });
    setTimeout(() => setDrypadAlert({ show: false, message: '' }), 4000); 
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

  // --- INDEPENDENT OTP COOLDOWN SYSTEM ---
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
  const startCooldown = (key) => setCooldowns((prev) => ({ ...prev, [key]: 60 }));

  // --- AUTHENTICATION STATE ---
  const [authUser, setAuthUser] = useState(() => {
    const saved = localStorage.getItem('drypad-user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('drypad-auth') === 'true');
  const [authMode, setAuthMode] = useState('login'); 
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', countryCode: '+91', gender: 'male', password: '', confirm: '', code: '', loginId: '' });
  const [expectedCode, setExpectedCode] = useState('');
  const [tempAuthData, setTempAuthData] = useState(null); 
  const [generatedCodes, setGeneratedCodes] = useState([]); 
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // --- APP STATE MANAGEMENT ---
  const [appTheme, setAppTheme] = useState(localStorage.getItem('drypad-theme') || 'dark');
  
  // SECURED: Pin now exclusively uses sessionStorage
  const [pin, setPin] = useState(sessionStorage.getItem('drypad-pin') || null);
  
  const [isUnlocked, setIsUnlocked] = useState(() => {
    if (!sessionStorage.getItem('drypad-pin')) return true; // SECURED
    return sessionStorage.getItem('drypad-unlocked') === 'true';
  });
  
  const [pinInput, setPinInput] = useState('');
  const [lockView, setLockView] = useState('enter-pin');

  const [notes, setNotes] = useState([]);
  const [view, setView] = useState('active');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showForm, setShowForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState('profile');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 
  
  const [currentNoteId, setCurrentNoteId] = useState(null); 
  const [activeNoteId, setActiveNoteId] = useState(null); 
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState(THEME_COLORS[0].code);
  const [isImportant, setIsImportant] = useState(false);

  const [securityView, setSecurityView] = useState('manage'); 
  const [profileView, setProfileView] = useState('details'); 
  const [tempInput1, setTempInput1] = useState('');
  const [tempInput2, setTempInput2] = useState('');

  const handleCloseSettings = () => { setShowSettings(false); setSecurityView('manage'); setProfileView('details'); setTempInput1(''); setTempInput2(''); setGeneratedCodes([]); };

  const handleLogout = () => {
    localStorage.setItem('drypad-logout-time', Date.now().toString()); 
    localStorage.removeItem('drypad-auth');
    localStorage.removeItem('drypad-jwt');
    sessionStorage.removeItem('drypad-unlocked'); 
    setIsAuthenticated(false);
    setIsUnlocked(!pin); 
    setNotes([]); 
    handleCloseSettings();
  };

  useEffect(() => {
    if (isUnlocked) {
      sessionStorage.setItem('drypad-unlocked', 'true');
    } else {
      sessionStorage.removeItem('drypad-unlocked');
      setLockView('enter-pin');
    }
  }, [isUnlocked]);

  // --- 30-MINUTE INACTIVITY AUTO-LOCK ---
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
      window.addEventListener('mousemove', resetTimer);
      window.addEventListener('keydown', resetTimer);
      window.addEventListener('click', resetTimer);
      window.addEventListener('scroll', resetTimer);
      resetTimer();
    }

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('scroll', resetTimer);
    };
  }, [isAuthenticated, isUnlocked, pin]);

  // --- API HELPER FUNCTION ---
  const apiCall = async (action, payload = {}) => {
    try {
      const token = localStorage.getItem('drypad-jwt');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ action, ...payload })
      });
      const data = await response.json();
      
      if (data.error === "Unauthorized" || data.error === "Session expired from another login") {
        handleLogout();
        showAlert(data.error === "Unauthorized" ? "Session expired. Please log in again." : "Logged out: You signed into this device type elsewhere.");
      }
      return data;
    } catch (error) {
      console.error("API Error:", error);
      return { success: false, error: "Network error. Is the server running?" };
    }
  };

  useEffect(() => { localStorage.setItem('drypad-theme', appTheme); }, [appTheme]);
  useEffect(() => { if (authUser) localStorage.setItem('drypad-user', JSON.stringify(authUser)); }, [authUser]);

  useEffect(() => {
    const loadNotes = async () => {
      const res = await apiCall('get_notes');
      if (res.success) setNotes(res.notes);
    };
    if (isAuthenticated && authUser && authUser.id) loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authUser]);

  const handleAuthChange = (e) => setAuthForm({ ...authForm, [e.target.name]: e.target.value });

  const triggerVerificationCode = (nextMode) => {
    if (getCooldown(nextMode) > 0) return showAlert(`Please wait ${getCooldown(nextMode)}s before requesting a new code.`);
    const code = generateAuthCode();
    setExpectedCode(code);
    setAuthMode(nextMode);
    startCooldown(nextMode);
    showAlert(`Your Verification Code is: ${code}`);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(authForm.password)) return showAlert("Password must be 8+ characters with at least 1 letter and 1 number.");
    
    const fullPhone = authForm.countryCode + authForm.phone;
    const checkRes = await apiCall('check_user', { email: authForm.email, phone: fullPhone });
    if (checkRes.exists) {
      return showAlert("User already exists with this Email or Mobile No.");
    }
    
    triggerVerificationCode('verify-reg');
  };

  const handleVerifyRegistration = async (e) => {
    e.preventDefault();
    if (authForm.code.toUpperCase() === expectedCode) {
      const fullPhone = authForm.countryCode + authForm.phone;
      const res = await apiCall('register', { ...authForm, phone: fullPhone });
      if (res.success) {
        showAlert("Verification Successful! You can now log in.");
        setAuthMode('login');
        setAuthForm({ ...authForm, code: '', password: '', confirm: '' });
      } else showAlert(res.error || "Registration failed.");
    } else showAlert("Invalid verification code.");
  };

  const finishLogin = (data) => {
    setAuthUser(data.user);
    localStorage.setItem('drypad-auth', 'true');
    localStorage.setItem('drypad-jwt', data.token); 
    sessionStorage.setItem('drypad-trusted-window', authForm.loginId); 
    setIsAuthenticated(true);
    setAuthForm({ ...authForm, password: '', code: '' });
    setTempAuthData(null);
    showAlert("Login Successful!");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const res = await apiCall('login', { loginId: authForm.loginId, password: authForm.password });
    if (res.success) {
      setTempAuthData(res);
      
      const isSameWindow = sessionStorage.getItem('drypad-trusted-window') === authForm.loginId;
      const lastLogout = localStorage.getItem('drypad-logout-time');
      const has2FA = res.user.has_2fa == 1; 

      let isOver2Days = false;
      if (!lastLogout || (Date.now() - parseInt(lastLogout)) > 172800000) { 
        isOver2Days = true;
      }

      if (isSameWindow && !isOver2Days) {
        finishLogin(res);
      } else if (isOver2Days && has2FA) {
        triggerVerificationCode('verify-login-step1');
      } else {
        triggerVerificationCode('verify-login');
      }
    } else showAlert("Invalid credentials.");
  };

  const handleVerifyLogin = (e) => {
    e.preventDefault();
    if (authForm.code.toUpperCase() === expectedCode) {
      finishLogin(tempAuthData);
    } else showAlert("Invalid verification code.");
  };

  const handleVerifyLoginStep1 = (e) => {
    e.preventDefault();
    if (authForm.code.toUpperCase() === expectedCode) {
      setAuthMode('verify-2fa-backup');
      setAuthForm({ ...authForm, code: '' });
      showAlert('OTP Verified. Now enter your 8-digit Backup Code.');
    } else showAlert("Invalid verification code.");
  };

  const handleVerifyBackupCode = async (e) => {
    e.preventDefault();
    const res = await apiCall('verify_backup_code', { email: tempAuthData.user.email, code: authForm.code });
    if (res.success) {
      finishLogin(tempAuthData);
    } else {
      showAlert("Invalid 8-digit backup code.");
    }
  };

  const handleVerifySubmit = (e) => {
    if (authMode === 'verify-reg') handleVerifyRegistration(e);
    else if (authMode === 'verify-login') handleVerifyLogin(e);
    else if (authMode === 'verify-login-step1') handleVerifyLoginStep1(e);
    else if (authMode === 'verify-2fa-backup') handleVerifyBackupCode(e);
    else handleVerifyForgot(e);
  };

  const handleForgotPassInit = () => {
    if (!authForm.loginId) return showAlert("Please enter your Email or Mobile No. first.");
    triggerVerificationCode('verify-forgot');
  };

  const handleVerifyForgot = (e) => {
    e.preventDefault();
    if (authForm.code.toUpperCase() === expectedCode) {
      setAuthMode('reset-pass');
      setAuthForm({ ...authForm, code: '', password: '', confirm: '' });
    } else showAlert("Invalid verification code.");
  };

  const handleResetPassSubmit = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(authForm.password)) return showAlert("Password must be 8+ characters with at least 1 letter and 1 number.");
    if (authForm.password !== authForm.confirm) return showAlert("Passwords do not match.");
    
    const res = await apiCall('reset_password', { loginId: authForm.loginId, password: authForm.password });
    if (res.success) {
      showAlert("Password reset successfully. Please log in.");
      setAuthMode('login');
      setAuthForm({ ...authForm, password: '', confirm: '' });
    } else showAlert("Failed to reset password.");
  };

  const handleOpenForm = (note = null) => {
    if (note) {
      setCurrentNoteId(note.id);
      setTitle(note.title);
      setContent(secureDecrypt(note.content, note.isEncrypted, pin)); 
      setSelectedColor(note.color);
      setIsImportant(note.isImportant || false);
    } else {
      setCurrentNoteId(null);
      setTitle('');
      setContent('');
      setIsImportant(false);
    }
    setShowForm(true);
    setIsSidebarOpen(false);
  };

  const handleCloseForm = () => { setShowForm(false); setCurrentNoteId(null); };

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
      date: new Date().toLocaleString()
    };

    const res = await apiCall('save_note', { note: noteData });
    if (res.success) {
      noteData.id = res.id; 
      if (currentNoteId) setNotes(notes.map(note => note.id === currentNoteId ? noteData : note));
      else setNotes([noteData, ...notes]);
      handleCloseForm();
    } else showAlert("Failed to save note to database.");
  };

  const updateNoteProperty = async (id, updates) => {
    const note = notes.find(n => n.id === id);
    const updatedNote = { ...note, ...updates };
    setNotes(notes.map(n => n.id === id ? updatedNote : n)); 
    await apiCall('save_note', { note: updatedNote }); 
  };

  const handleSoftDelete = (e, id) => { e.stopPropagation(); updateNoteProperty(id, { isDeleted: true, isImportant: false }); if (activeNoteId === id) setActiveNoteId(null); };
  const handleRestore = (e, id) => { e.stopPropagation(); updateNoteProperty(id, { isDeleted: false }); };
  const handleToggleImportant = (e, id) => { e.stopPropagation(); const note = notes.find(n => n.id === id); updateNoteProperty(id, { isImportant: !note.isImportant }); };
  const handleColorChange = (colorCode) => { setSelectedColor(colorCode); if (activeNoteId) updateNoteProperty(activeNoteId, { color: colorCode }); };
  const handlePermanentDelete = async (e, id) => { e.stopPropagation(); setNotes(notes.filter(n => n.id !== id)); await apiCall('delete_note', { id }); };

  const handleSetPin = async (e) => { 
    e.preventDefault(); 
    showAlert('Encrypting existing notes... Please wait.');
    const newPin = pinInput;
    
    const updatedNotes = notes.map(n => {
      if (!n.isEncrypted) {
        return { ...n, content: secureEncrypt(n.content, newPin), isEncrypted: true };
      }
      return n;
    });

    const notesToUpdate = updatedNotes.filter(n => n.isEncrypted && !notes.find(old => old.id === n.id).isEncrypted);
    for (const n of notesToUpdate) {
      await apiCall('save_note', { note: n });
    }

    setNotes(updatedNotes);
    sessionStorage.setItem('drypad-pin', newPin); // SECURED
    setPin(newPin); 
    setPinInput(''); 
    setIsUnlocked(true); 
    showAlert('Encryption PIN enabled! All notes securely locked.'); 
  };
  
  const triggerRemovePinOTP = () => {
    if (getCooldown('verify-remove-pin') > 0) return showAlert(`Please wait ${getCooldown('verify-remove-pin')}s before requesting a new code.`);
    const code = generateAuthCode();
    setExpectedCode(code);
    setSecurityView('verify-remove-pin');
    startCooldown('verify-remove-pin');
    showAlert(`Your OTP to Remove Encryption is: ${code}`);
  };

  const verifyRemovePinCode = async (e) => {
    e.preventDefault();
    if (tempInput1.toUpperCase() === expectedCode) {
      showAlert('Decrypting notes... Please wait.');
      
      const updatedNotes = notes.map(n => {
        if (n.isEncrypted) {
          const decryptedContent = secureDecrypt(n.content, n.isEncrypted, pin);
          return { ...n, content: decryptedContent, isEncrypted: false };
        }
        return n;
      });

      const notesToUpdate = updatedNotes.filter(n => !n.isEncrypted && notes.find(old => old.id === n.id).isEncrypted);
      for (const n of notesToUpdate) {
        await apiCall('save_note', { note: n });
      }

      setNotes(updatedNotes);
      sessionStorage.removeItem('drypad-pin'); // SECURED
      setPin(null); 
      setSecurityView('manage'); 
      setTempInput1('');
      setIsUnlocked(true); 
      showAlert('Encryption successfully removed. All notes decrypted.');
    } else {
      showAlert("Invalid verification code.");
    }
  };

  const verifyOldPin = (e) => { e.preventDefault(); if (tempInput1 === pin) { setSecurityView('new-pin'); setTempInput1(''); } else showAlert('Incorrect Old PIN.'); };
  
  const saveNewPin = async (e) => { 
    e.preventDefault(); 
    if (tempInput1 !== tempInput2) return showAlert('PINs do not match!'); 
    if (tempInput1.length < 4) return showAlert('PIN must be at least 4 chars.'); 
    
    showAlert('Re-encrypting notes with new PIN... Please wait.');
    const newPin = tempInput1;
    const oldPin = pin;
    
    const updatedNotes = notes.map(n => {
      if (n.isEncrypted) {
        const decryptedContent = secureDecrypt(n.content, n.isEncrypted, oldPin);
        const reEncryptedContent = secureEncrypt(decryptedContent, newPin);
        return { ...n, content: reEncryptedContent };
      }
      return n;
    });

    const notesToUpdate = updatedNotes.filter(n => n.isEncrypted);
    for (const n of notesToUpdate) {
      await apiCall('save_note', { note: n });
    }

    setNotes(updatedNotes);
    sessionStorage.setItem('drypad-pin', newPin); // SECURED
    setPin(newPin); 
    setSecurityView('manage'); 
    setTempInput1(''); 
    setTempInput2(''); 
    showAlert('PIN changed successfully!'); 
  };
  
  const unlockApp = (e) => { 
    e.preventDefault(); 
    if (pinInput === pin) { 
      setIsUnlocked(true); 
      setPinInput(''); 
    } else {
      showAlert('Incorrect PIN'); 
    }
  };

  const triggerPinResetOTP = () => {
    if (getCooldown('verify-forgot-pin') > 0) return showAlert(`Please wait ${getCooldown('verify-forgot-pin')}s before requesting a new code.`);
    const code = generateAuthCode();
    setExpectedCode(code);
    setSecurityView('verify-forgot-pin');
    startCooldown('verify-forgot-pin');
    showAlert(`Your PIN Reset Verification Code is: ${code}`);
  };

  const verifyPinResetCode = (e) => {
    e.preventDefault();
    if (tempInput1.toUpperCase() === expectedCode) { setSecurityView('new-pin'); setTempInput1(''); } else showAlert("Invalid code.");
  };

  const triggerProfilePasswordReset = () => {
    if (getCooldown('verify-forgot') > 0) return showAlert(`Please wait ${getCooldown('verify-forgot')}s before requesting a new code.`);
    const code = generateAuthCode();
    setExpectedCode(code);
    setProfileView('verify-forgot');
    startCooldown('verify-forgot');
    showAlert(`Your Verification Code is: ${code}`);
  };

  const verifyProfileResetCode = (e) => {
    e.preventDefault();
    if (tempInput1.toUpperCase() === expectedCode) { setProfileView('reset-pass'); setTempInput1(''); } else showAlert("Invalid code.");
  };

  const saveProfileNewPassword = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(tempInput1)) return showAlert("Password must be 8+ characters with at least 1 letter and 1 number.");
    if (tempInput1 !== tempInput2) return showAlert("Passwords do not match.");
    
    const res = await apiCall('reset_password', { loginId: authUser.email, password: tempInput1 });
    if (res.success) {
      setProfileView('details');
      setTempInput1('');
      setTempInput2('');
      showAlert('Login Password changed successfully in Database!');
    }
  };

  const enable2FA = async () => {
    const codes = Array.from({length: 8}, () => Math.floor(10000000 + Math.random() * 90000000).toString());
    const res = await apiCall('enable_2fa', { codes });
    if (res.success) {
      setGeneratedCodes(codes);
      const updatedUser = { ...authUser, has_2fa: 1 };
      setAuthUser(updatedUser);
      localStorage.setItem('drypad-user', JSON.stringify(updatedUser));
      // SECURED: Backup codes are NEVER stored in localStorage here.
      showAlert('2FA Enabled globally! Please download your backup codes.');
    } else {
      showAlert("Failed to enable 2FA on server.");
    }
  };

  const disable2FA = async () => {
    const res = await apiCall('disable_2fa');
    if (res.success) {
      setGeneratedCodes([]);
      const updatedUser = { ...authUser, has_2fa: 0 };
      setAuthUser(updatedUser);
      localStorage.setItem('drypad-user', JSON.stringify(updatedUser));
      showAlert('2FA disabled successfully.');
    }
  };

  const downloadBackupCodesPDF = () => {
    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(`
      <html>
        <head><title>DryPad 2FA Backup Codes</title></head>
        <body style="font-family: Arial, sans-serif; padding: 40px; color: #333; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #0177db; border-bottom: 2px solid #eee; padding-bottom: 10px;">DryPad 2FA Backup Codes</h1>
          <p>Keep these 8-digit codes in a secure place. If you log into a new device, you will be required to provide one of these codes after your standard OTP verification.</p>
          <div style="margin-top: 30px; background: #f9f9f9; padding: 20px; border-radius: 8px;">
            ${generatedCodes.map(code => `<div style="font-family: monospace; font-size: 24px; margin-bottom: 12px; font-weight: bold; letter-spacing: 2px;">${code}</div>`).join('')}
          </div>
          <p style="margin-top: 30px; font-size: 12px; color: #888;">Generated on: ${new Date().toLocaleString()}</p>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // --- FACTORY RESET LOGIC (LOCK SCREEN) ---
  const triggerFactoryResetOTP = () => {
    if (getCooldown('verify-factory-otp') > 0) return showAlert(`Please wait ${getCooldown('verify-factory-otp')}s before requesting a new code.`);
    const code = generateAuthCode();
    setExpectedCode(code);
    setLockView('verify-factory-otp');
    startCooldown('verify-factory-otp');
    showAlert(`Your Factory Reset Verification Code is: ${code}`);
  };

  const verifyFactoryResetCode = (e) => {
    e.preventDefault();
    if (tempInput1.toUpperCase() === expectedCode) { setLockView('factory-new-pin'); setTempInput1(''); } else showAlert("Invalid code.");
  };

  const saveFactoryNewPin = (e) => {
    e.preventDefault();
    if (tempInput1 !== tempInput2) return showAlert('PINs do not match!');
    if (tempInput1.length < 4) return showAlert('PIN must be at least 4 chars.');
    sessionStorage.setItem('drypad-pin', tempInput1); // SECURED
    setPin(tempInput1);
    setNotes([]); 
    setLockView('enter-pin');
    setTempInput1('');
    setTempInput2('');
    setIsUnlocked(true);
    showAlert('Factory Reset complete. New security pointer assigned.');
  };

  const filteredNotes = notes.filter(note => {
    const searchLower = searchQuery.toLowerCase();
    const noteContent = secureDecrypt(note.content, note.isEncrypted, pin).toLowerCase();
    const matchesSearch = note.title.toLowerCase().includes(searchLower) || noteContent.includes(searchLower);
    if (view === 'trash') return note.isDeleted && matchesSearch;
    if (view === 'important') return !note.isDeleted && note.isImportant && matchesSearch;
    return !note.isDeleted && matchesSearch; 
  });

  const isDark = appTheme === 'dark';
  const themeClasses = {
    bg: isDark ? 'bg-[rgb(24,23,23)]' : 'bg-white',
    sidebar: isDark ? 'bg-[rgb(24,23,23)] border-gray-800' : 'bg-gray-50 border-gray-200',
    textPrimary: isDark ? 'text-white' : 'text-gray-900',
    textSecondary: isDark ? 'text-gray-400' : 'text-gray-500',
    modalBg: isDark ? 'bg-gray-900 border-gray-800' : 'bg-white',
    inputLabel: `block text-xs font-bold mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-800'}`,
    inputField: `w-full px-3 py-2 border rounded-lg text-sm outline-none transition-all ${isDark ? 'bg-gray-800 border-gray-700 text-white focus:border-gray-500 focus:ring-1 focus:ring-gray-500' : 'bg-white border-gray-200 text-gray-900 focus:border-gray-900 focus:ring-1 focus:ring-gray-900'}`,
    primaryBtn: `w-full py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isDark ? 'bg-white text-gray-900 hover:bg-gray-200' : 'bg-[#18181b] text-white hover:bg-black'}`,
    secondaryBtn: `w-full py-2.5 rounded-lg text-sm font-medium transition-colors border flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${isDark ? 'bg-transparent border-gray-700 text-gray-300 hover:bg-gray-800' : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50'}`
  };

  // ==========================================
  // RENDER 1: MINIMALIST AUTHENTICATION SCREENS
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className={`h-screen w-screen flex flex-col relative overflow-y-auto transition-colors duration-300 ${themeClasses.bg}`}>
        {alertOverlay}
        
        <div className="absolute top-6 left-6 flex items-center gap-2 select-none cursor-default">
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center relative overflow-hidden ${isDark ? 'border-white' : 'border-gray-900'}`}>
             <div className={`w-full h-1/2 absolute bottom-0 ${isDark ? 'bg-white' : 'bg-gray-900'}`}></div>
          </div>
          <span className={`text-xl font-black tracking-tighter flex items-baseline ${themeClasses.textPrimary}`}>
            drypad<span className="text-[#0177db] text-2xl leading-[0] ml-[1px]">.</span>
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-center items-center px-4 py-12">
          <div className="w-full max-w-85 animate-in fade-in duration-500">
            
            <h2 className={`text-[28px] font-bold text-center mb-1 mt-3 tracking-tight ${themeClasses.textPrimary}`}>
              {authMode === 'login' && 'Welcome to drypad'}
              {authMode === 'register' && 'Create an account'}
              {(authMode === 'verify-reg' || authMode === 'verify-forgot' || authMode === 'verify-login' || authMode === 'verify-login-step1') && 'Verify your identity'}
              {authMode === 'verify-2fa-backup' && '2FA Backup Required'}
              {authMode === 'reset-pass' && 'Reset password'}
            </h2>
            
            <p className={`text-center text-[13px] mb-4 ${themeClasses.textSecondary}`}>
              {authMode === 'login' && 'Note management designed for teams and individuals'}
              {authMode === 'register' && 'Sign up to safely sync your notes.'}
              {(authMode === 'verify-reg' || authMode === 'verify-forgot' || authMode === 'verify-login' || authMode === 'verify-login-step1') && 'Please enter the 6-digit code we sent you.'}
              {authMode === 'verify-2fa-backup' && 'Please enter one of your 8-digit backup codes.'}
              {authMode === 'reset-pass' && 'Enter a secure new password.'}
            </p>

            {authMode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <button type="button" onClick={() => showAlert('Social login coming soon.')} className={`w-full border rounded-lg py-2 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${isDark ? 'border-gray-700 bg-gray-800 text-white hover:bg-gray-700' : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}>
                   <svg className="w-4 h-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                   Continue with Google
                </button>
                
                <hr className={`my-4 ${isDark ? 'border-gray-800' : 'border-gray-100'}`} />

                <div>
                  <label className={themeClasses.inputLabel}>Email or Mobile</label>
                  <input type="text" name="loginId" value={authForm.loginId} onChange={handleAuthChange} required className={themeClasses.inputField} placeholder="Type your email or phone" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className={themeClasses.inputLabel} style={{ marginBottom: 0 }}>Password</label>
                  </div>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} name="password" value={authForm.password} onChange={handleAuthChange} required className={themeClasses.inputField} placeholder="Type your password" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <div className="flex justify-end mt-1.5">
                    <button type="button" onClick={handleForgotPassInit} className={`text-xs font-medium cursor-pointer ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>Forgot Password?</button>
                  </div>
                </div>
                <button type="submit" className={themeClasses.primaryBtn}>
                  Continue with email
                </button>
                <div className={`text-center mt-4 text-xs ${themeClasses.textSecondary}`}><span>You don't have an account? </span>
                  <button type="button" onClick={() => setAuthMode('register')} className={`font-semibold cursor-pointer ${isDark ? 'text-white hover:text-gray-300' : 'text-gray-900 hover:text-gray-500'}`}>Create Account</button>
                </div>
              </form>
            )}

            {authMode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className={themeClasses.inputLabel}>Full Name</label>
                  <input type="text" name="name" value={authForm.name} onChange={handleAuthChange} required className={themeClasses.inputField} />
                </div>
                <div>
                  <label className={themeClasses.inputLabel}>Email Address</label>
                  <input type="email" name="email" value={authForm.email} onChange={handleAuthChange} required className={themeClasses.inputField} />
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className={themeClasses.inputLabel}>Mobile No.</label>
                    <div className="flex gap-2">
                      <div className="w-24 shrink-0">
                        <select name="countryCode" value={authForm.countryCode} onChange={handleAuthChange} className={`cursor-pointer px-1 ${themeClasses.inputField}`}>
                          <option value="+91">+91</option><option value="+1">+1</option><option value="+44">+44</option><option value="+61">+61</option><option value="+971">+971</option>
                        </select>
                      </div>
                      <input type="tel" name="phone" value={authForm.phone} onChange={handleAuthChange} required className={`flex-1 ${themeClasses.inputField}`} />
                    </div>
                  </div>
                  <div className="w-1/3">
                    <label className={themeClasses.inputLabel}>Gender</label>
                    <select name="gender" value={authForm.gender} onChange={handleAuthChange} className={`cursor-pointer ${themeClasses.inputField}`}>
                      <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className={themeClasses.inputLabel}>Password</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} name="password" value={authForm.password} onChange={handleAuthChange} required minLength={8} className={themeClasses.inputField} placeholder="Min 8 chars, 1 letter, 1 number" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button type="submit" className={themeClasses.primaryBtn}>Create Account</button>
                <div className={`text-center mt-2 text-xs ${themeClasses.textSecondary}`}><span className="mr-1">Already have an account?</span>
                  <button type="button" onClick={() => setAuthMode('login')} className={`font-semibold cursor-pointer ${isDark ? 'text-white hover:text-gray-300' : 'text-gray-900 hover:text-gray-500'}`}>Log in</button>
                </div>
              </form>
            )}

            {(authMode.startsWith('verify')) && (
              <form onSubmit={handleVerifySubmit} className="space-y-4">
                <div>
                  <label className={`text-center ${themeClasses.inputLabel}`}>
                    {authMode === 'verify-2fa-backup' ? '8-Digit Backup Code' : '6-Digit Code'}
                  </label>
                  <input type="text" name="code" value={authForm.code} onChange={(e) => setAuthForm({...authForm, code: e.target.value.toUpperCase()})} maxLength={authMode === 'verify-2fa-backup' ? 8 : 6} required className={`text-center tracking-[0.5em] font-mono py-3 text-lg ${themeClasses.inputField}`} placeholder={authMode === 'verify-2fa-backup' ? "••••••••" : "••••••"} />
                </div>
                <button type="submit" className={themeClasses.primaryBtn}>Verify Code</button>
                <div className="flex justify-between items-center mt-4">
                  <button type="button" onClick={() => triggerVerificationCode(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode)} disabled={getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode) > 0 || authMode === 'verify-2fa-backup'} className={`text-[11px] font-medium flex items-center gap-1 cursor-pointer ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} ${(getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode) > 0 || authMode === 'verify-2fa-backup') ? 'opacity-50' : ''}`}>
                    {authMode !== 'verify-2fa-backup' && (
                      <>
                        <RefreshCw size={12} className={getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode) > 0 ? "animate-spin" : ""} /> 
                        {getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode) > 0 ? `Wait ${getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode)}s` : 'Resend'}
                      </>
                    )}
                  </button>
                  <button type="button" onClick={() => { setAuthMode('login'); setTempAuthData(null); }} className={`text-[11px] font-medium cursor-pointer ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>Cancel</button>
                </div>
              </form>
            )}

            {authMode === 'reset-pass' && (
              <form onSubmit={handleResetPassSubmit} className="space-y-4">
                <div>
                  <label className={themeClasses.inputLabel}>New Password</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} name="password" value={authForm.password} onChange={handleAuthChange} required minLength={8} className={themeClasses.inputField} placeholder="Min 8 chars, 1 letter, 1 number" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><EyeOff size={16} /></button>
                  </div>
                </div>
                <div>
                  <label className={themeClasses.inputLabel}>Confirm Password</label>
                  <div className="relative">
                    <input type={showConfirmPassword ? "text" : "password"} name="confirm" value={authForm.confirm} onChange={handleAuthChange} required minLength={8} className={themeClasses.inputField} />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><Eye size={16} /></button>
                  </div>
                </div>
                <button type="submit" className={themeClasses.primaryBtn}>Save Password</button>
              </form>
            )}

          </div>
        </div>

        <div className="pb-8 text-center px-4">
           <p className={`text-[10px] ${themeClasses.textSecondary}`}>
             By continuing, you agree to our <a href="#" className="underline">Terms of Use</a> and <a href="#" className="underline">Privacy policy</a>
           </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER 2: LOCAL PIN LOCK SCREEN
  // ==========================================
  if (!isUnlocked) {
    return (
      <div className={`h-screen w-screen flex flex-col font-sans relative overflow-y-auto transition-colors duration-300 ${themeClasses.bg}`}>
        {alertOverlay}
        
        <div className="absolute top-6 left-6 flex items-center gap-2 select-none cursor-default">
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center relative overflow-hidden ${isDark ? 'border-white' : 'border-gray-900'}`}>
             <div className={`w-full h-1/2 absolute bottom-0 ${isDark ? 'bg-white' : 'bg-gray-900'}`}></div>
          </div>
          <span className={`text-xl font-black tracking-tighter flex items-baseline ${themeClasses.textPrimary}`}>
            drypad<span className="text-[#0177db] text-2xl leading-[0] ml-[1px]">.</span>
          </span>
        </div>
        
        <div className="flex-1 flex flex-col justify-center items-center px-4">
          <div className="w-full max-w-85 animate-in fade-in duration-500">
            
            {/* STANDARD LOCK VIEW */}
            {lockView === 'enter-pin' && (
              <>
                <div className={`flex justify-center mb-4 ${themeClasses.textSecondary}`}><Lock size={32} strokeWidth={1.5} /></div>
                <h2 className={`text-[28px] font-bold text-center mb-2 tracking-tight ${themeClasses.textPrimary}`}>App Locked</h2>
                <p className={`text-center text-[13px] mb-8 ${themeClasses.textSecondary}`}>Enter your local PIN to access your notes.</p>
                
                <form onSubmit={unlockApp} className="space-y-4">
                  <div>
                    <label className={`text-center ${themeClasses.inputLabel}`}>Security PIN</label>
                    <input type="password" value={pinInput} onChange={(e) => setPinInput(e.target.value)} className={`text-center tracking-[0.5em] py-3 text-lg ${themeClasses.inputField}`} placeholder="••••" autoFocus />
                  </div>
                  <button type="submit" className={themeClasses.primaryBtn}>Unlock Application</button>
                  <div className="flex flex-col items-center mt-6 gap-4">
                    <button type="button" onClick={() => setLockView('factory-reset-warning')} className={`text-[11px] font-medium cursor-pointer ${isDark ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-700'}`}>Factory Reset Data</button>
                    <button type="button" onClick={handleLogout} className={`text-[11px] font-medium cursor-pointer ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>Switch User / Logout</button>
                  </div>
                </form>
              </>
            )}

            {/* FACTORY RESET WARNING VIEW */}
            {lockView === 'factory-reset-warning' && (
              <div className="animate-in slide-in-from-right-4 duration-300">
                <h2 className={`text-[28px] font-bold text-center mb-6 tracking-tight ${themeClasses.textPrimary}`}>Factory Reset</h2>
                <div className={`border p-4 rounded-lg mb-6 ${isDark ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'}`}>
                   <h3 className={`font-bold mb-2 ${isDark ? 'text-red-400' : 'text-red-600'}`}>⚠️ Warning: Data Loss</h3>
                   <p className={`text-sm ${isDark ? 'text-red-400/80' : 'text-red-600/80'}`}>This will wipe your complete data access. Your encrypted notes will be permanently unreadable. Continue?</p>
                </div>
                <div className="flex flex-col gap-3">
                   <button onClick={triggerFactoryResetOTP} className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors border cursor-pointer ${isDark ? 'text-red-400 border-red-800 hover:bg-red-900/40' : 'text-red-600 border-red-200 hover:bg-red-50'}`}>Confirm Reset</button>
                   <button onClick={() => setLockView('enter-pin')} className={themeClasses.primaryBtn}>Cancel</button>
                </div>
              </div>
            )}

            {/* FACTORY RESET OTP VIEW */}
            {lockView === 'verify-factory-otp' && (
              <div className="animate-in slide-in-from-right-4 duration-300">
                <h2 className={`text-[28px] font-bold text-center mb-2 tracking-tight ${themeClasses.textPrimary}`}>Verify Reset</h2>
                <p className={`text-center text-[13px] mb-8 ${themeClasses.textSecondary}`}>Enter the 6-digit code sent to your contact.</p>
                <form onSubmit={verifyFactoryResetCode} className="space-y-4">
                  <div>
                    <input type="text" maxLength={6} required value={tempInput1} onChange={(e) => setTempInput1(e.target.value.toUpperCase())} className={`text-center tracking-[0.5em] font-mono py-3 text-lg ${themeClasses.inputField}`} placeholder="••••••" />
                  </div>
                  <button type="submit" className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isDark ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-600 text-white hover:bg-red-700'}`}>Verify Reset</button>
                  <div className="flex justify-between items-center mt-4">
                    <button type="button" onClick={triggerFactoryResetOTP} disabled={getCooldown('verify-factory-otp') > 0} className={`text-[11px] font-medium flex items-center gap-1 cursor-pointer ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} ${getCooldown('verify-factory-otp') > 0 ? 'opacity-50' : ''}`}>
                      <RefreshCw size={12} className={getCooldown('verify-factory-otp') > 0 ? "animate-spin" : ""} /> 
                      {getCooldown('verify-factory-otp') > 0 ? `Wait ${getCooldown('verify-factory-otp')}s` : 'Resend'}
                    </button>
                    <button type="button" onClick={() => { setLockView('enter-pin'); setTempInput1(''); }} className={`text-[11px] font-medium cursor-pointer ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {/* FACTORY RESET NEW PIN VIEW */}
            {lockView === 'factory-new-pin' && (
              <form onSubmit={saveFactoryNewPin} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                <h2 className={`text-[28px] font-bold text-center mb-2 tracking-tight ${themeClasses.textPrimary}`}>New PIN</h2>
                <p className={`text-center text-[13px] mb-8 ${themeClasses.textSecondary}`}>Set a new PIN. This will change your data pointer.</p>
                <div>
                  <label className={themeClasses.inputLabel}>New Reset PIN</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} required autoFocus value={tempInput1} onChange={(e) => setTempInput1(e.target.value)} className={themeClasses.inputField} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className={themeClasses.inputLabel}>Confirm Reset PIN</label>
                  <div className="relative">
                    <input type={showConfirmPassword ? "text" : "password"} required value={tempInput2} onChange={(e) => setTempInput2(e.target.value)} className={themeClasses.inputField} />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button type="submit" className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer mt-2 ${isDark ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-600 text-white hover:bg-red-700'}`}>Complete Factory Reset</button>
              </form>
            )}

          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER 3: MAIN APP
  // ==========================================
  return (
    <div className={`h-screen w-screen flex relative overflow-hidden transition-colors duration-300 ${themeClasses.bg}`}>
      {alertOverlay}
      
      {isSidebarOpen && <div className="md:hidden fixed inset-0 bg-black/60 z-30" onClick={() => setIsSidebarOpen(false)} />}

      <div className={`absolute md:relative z-40 h-full w-24 min-w-[96px] ${themeClasses.sidebar} border-r py-6 flex flex-col items-center transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        
        <div className="brand mb-8 px-2 w-full flex justify-center select-none cursor-default">
          <h2 className={`text-xl font-black tracking-tighter mt-4 flex items-baseline ${themeClasses.textPrimary}`}>
            DryPad<span className="text-[#0177db] text-2xl leading-[0] ml-[1px]">.</span>
          </h2>
        </div>

        <div onClick={() => handleOpenForm()} className={`plus flex justify-center items-center h-10 w-10 border rounded-full transition-colors shadow-sm cursor-pointer ${isDark ? 'bg-white text-gray-900 border-white hover:bg-gray-200' : 'bg-[#18181b] text-white border-[#18181b] hover:bg-black'}`}><Plus strokeWidth={2.5} size={20} /></div>
        
        <div className="flex flex-col gap-6 mt-10">
          <button onClick={() => setView('active')} className={`p-2 rounded-lg transition cursor-pointer ${view === 'active' ? (isDark ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-900') : `${themeClasses.textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}`}><Menu size={22} /></button>
          <button onClick={() => setView('important')} className={`p-2 rounded-lg transition cursor-pointer ${view === 'important' ? 'text-yellow-500' : `${themeClasses.textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}`}><Star size={22} fill={view === 'important' ? "currentColor" : "none"} /></button>
        </div>
        
        <div className="mt-8 flex flex-col items-center gap-3">
          <p className={`${themeClasses.textSecondary} text-[9px] font-bold uppercase tracking-wider`}>Themes</p>
          {THEME_COLORS.map((theme, index) => (
            <button key={index} onClick={() => handleColorChange(theme.code)} className={`h-6 w-6 rounded-full cursor-pointer transition-transform hover:scale-110 border border-black/10 ${selectedColor === theme.code ? 'ring-2 ring-gray-400 ring-offset-2' : ''} ${isDark ? 'ring-offset-gray-900' : 'ring-offset-white'}`} style={{ backgroundColor: theme.code }} />
          ))}
        </div>
        
        <div className="flex-grow"></div>
        <button onClick={() => setShowSettings(true)} className={`p-3 transition cursor-pointer ${themeClasses.textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}><Settings size={22} /></button>
      </div>

      <div className="flex-1 h-full p-4 md:p-8 overflow-y-auto w-full flex flex-col">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4 flex-1">
            <button className={`md:hidden ${themeClasses.textPrimary}`} onClick={() => setIsSidebarOpen(true)}><Menu size={28} /></button>
            <div className={`flex items-center gap-2 ${themeClasses.inputField} max-w-md bg-transparent`}>
              <Search size={16} className="text-gray-400" />
              <input type="text" placeholder="Search notes..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent outline-none w-full text-sm" />
            </div>
          </div>
          <button onClick={() => setView('trash')} className={`p-2.5 rounded-lg transition border cursor-pointer ${view === 'trash' ? 'border-red-500 text-red-500 bg-red-50' : `${themeClasses.textSecondary} border-transparent hover:border-gray-200 ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}`}><Trash2 size={20} /></button>
        </div>

        <div className="mb-8">
          <h1 className={`${themeClasses.textPrimary} text-3xl font-bold tracking-tight capitalize`}>{view === 'active' ? 'Notes' : view === 'trash' ? 'Trash' : 'Important'}</h1>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredNotes.map(note => (
            <div key={note.id} onClick={() => view !== 'trash' && setActiveNoteId(note.id)} className={`relative group p-5 rounded-xl border border-black/10 cursor-pointer transition-all duration-200 min-h-[200px] flex flex-col ${activeNoteId === note.id ? 'ring-2 ring-gray-900' : 'hover:border-gray-400'}`} style={{ backgroundColor: note.color, color: '#1f2937' }}>
              {note.isImportant && <div className="absolute top-4 right-4 z-10"><Star size={16} className="text-yellow-700" fill="currentColor" /></div>}
              <h3 className={`font-bold text-lg mb-2 break-words leading-tight ${note.isImportant ? 'pr-8' : 'pr-2'}`}>{note.title}</h3>
              <p className="whitespace-pre-wrap flex-grow break-words text-gray-800 leading-relaxed text-[13px] overflow-hidden">{secureDecrypt(note.content, note.isEncrypted, pin)}</p>
              <span className="text-[11px] font-semibold text-gray-500 mt-4 block">{note.date}</span>

              <div className="absolute bottom-4 right-4 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                {view !== 'trash' ? (
                  <>
                    <button onClick={(e) => handleToggleImportant(e, note.id)} className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors cursor-pointer"><Star size={14} className="text-gray-800" fill={note.isImportant ? "currentColor" : "none"} /></button>
                    <button onClick={(e) => { e.stopPropagation(); handleOpenForm(note); }} className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors cursor-pointer"><Edit2 size={14} className="text-gray-800" /></button>
                    <button onClick={(e) => handleSoftDelete(e, note.id)} className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors text-red-600 cursor-pointer"><Trash2 size={14} /></button>
                  </>
                ) : (
                  <>
                    <button onClick={(e) => handleRestore(e, note.id)} className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors cursor-pointer"><RefreshCw size={14} className="text-green-700" /></button>
                    <button onClick={(e) => handlePermanentDelete(e, note.id)} className="p-1.5 bg-white/60 hover:bg-white rounded-md transition-colors cursor-pointer"><Trash2 size={14} className="text-red-600" /></button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredNotes.length === 0 && !showForm && (
          <div className={`flex flex-col items-center justify-center h-[50vh] ${themeClasses.textSecondary} text-center px-4 animate-in fade-in zoom-in duration-500`}>
            {searchQuery ? (
              <>
                <div className={`p-6 rounded-full mb-5 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <SearchX size={48} strokeWidth={1.5} className="text-[#0177db] opacity-60" />
                </div>
                <h3 className={`text-xl font-bold mb-1 ${themeClasses.textPrimary}`}>No matches found</h3>
                <p className="text-sm">We couldn't find any notes matching "{searchQuery}".</p>
              </>
            ) : (
              <>
                <div className={`p-6 rounded-full mb-5 transform -rotate-6 transition-transform hover:rotate-0 duration-300 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <Ghost size={48} strokeWidth={1.5} className="text-[#0177db] opacity-60" /> 
                </div>
                <h3 className={`text-xl font-bold mb-1 ${themeClasses.textPrimary}`}>It's awfully quiet here...</h3>
                <p className="text-sm">Why aren't you creating any notes? 😉<br/>Click the <strong className="text-[#0177db]">+</strong> icon on the left to start.</p>
              </>
            )}
          </div>
        )}

        {/* SETTINGS MODAL */}
        {showSettings && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className={`${themeClasses.modalBg} w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden border ${isDark ? 'border-gray-700' : 'border-gray-200'} flex flex-col md:flex-row h-[85vh] md:h-[550px]`}>
              
              <div className={`w-full md:w-1/4 border-b md:border-b-0 md:border-r ${isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-100 bg-gray-50/50'} p-6 flex flex-row md:flex-col gap-1 overflow-x-auto shrink-0`}>
                <h3 className={`hidden md:block ${themeClasses.textPrimary} font-bold text-lg mb-4 px-2`}>Settings</h3>
                {[ { id: 'profile', icon: User, label: 'Profile' }, { id: 'theme', icon: Moon, label: 'Appearance' }, { id: 'encryption', icon: Shield, label: 'Security' } ].map(tab => (
                  <button key={tab.id} onClick={() => { setSettingsTab(tab.id); setSecurityView('manage'); setProfileView('details'); }} className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-semibold transition whitespace-nowrap cursor-pointer ${settingsTab === tab.id ? (isDark ? 'bg-gray-800 text-white' : 'bg-white shadow-sm border border-gray-200 text-gray-900') : `${themeClasses.textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}`}>
                    <tab.icon size={16} /> {tab.label}
                  </button>
                ))}
              </div>

              <div className="w-full md:w-3/4 p-8 relative overflow-y-auto">
                <button onClick={handleCloseSettings} className={`absolute top-6 right-6 ${themeClasses.textSecondary} hover:${themeClasses.textPrimary} cursor-pointer`}><X size={20} /></button>

                {/* --- PROFILE TAB --- */}
                {settingsTab === 'profile' && (
                  <div className="animate-in fade-in duration-300 max-w-md">
                    <h2 className={`${themeClasses.textPrimary} text-xl font-bold mb-6`}>Profile</h2>
                    
                    {profileView === 'details' && (
                      <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl shrink-0 uppercase border ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}>{authUser?.name.charAt(0)}</div>
                          <div>
                            <p className={`${themeClasses.textPrimary} font-bold text-lg capitalize`}>{authUser?.name}</p>
                            <p className={`${themeClasses.textSecondary} text-xs capitalize`}>{authUser?.gender} Account</p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className={themeClasses.inputLabel}>Email Address</label>
                            <input type="email" readOnly value={authUser?.email} className={`${themeClasses.inputField} cursor-not-allowed opacity-60`} />
                          </div>
                          <div>
                            <label className={themeClasses.inputLabel}>Phone Number</label>
                            <input type="tel" readOnly value={authUser?.phone} className={`${themeClasses.inputField} cursor-not-allowed opacity-60`} />
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                          <button onClick={triggerProfilePasswordReset} className={themeClasses.secondaryBtn}>Reset Password</button>
                          <button onClick={handleLogout} className={`${themeClasses.secondaryBtn} text-red-600 hover:text-red-700 border-red-100 dark:border-red-900/30`}><LogOut size={16} /> Logout</button>
                        </div>
                      </div>
                    )}

                    {profileView === 'verify-forgot' && (
                      <div className="animate-in slide-in-from-right-4 duration-300">
                        <p className={`${themeClasses.textSecondary} text-sm mb-6`}>Enter the 6-digit code sent to your registered contact.</p>
                        <form onSubmit={verifyProfileResetCode} className="space-y-4">
                          <div>
                            <label className={themeClasses.inputLabel}>6-Digit Code</label>
                            <input type="text" maxLength={6} required value={tempInput1} onChange={(e) => setTempInput1(e.target.value.toUpperCase())} className={`${themeClasses.inputField} text-center tracking-[0.5em] font-mono`} placeholder="••••••" />
                          </div>
                          <button type="submit" className={themeClasses.primaryBtn}>Verify</button>
                          <button type="button" onClick={() => triggerProfilePasswordReset()} disabled={getCooldown('verify-forgot') > 0} className={`${themeClasses.secondaryBtn} border-transparent bg-transparent shadow-none disabled:opacity-50 disabled:cursor-not-allowed`}>
                            {getCooldown('verify-forgot') > 0 ? `Wait ${getCooldown('verify-forgot')}s to Resend` : 'Resend Code'}
                          </button>
                        </form>
                      </div>
                    )}

                    {profileView === 'reset-pass' && (
                      <form onSubmit={saveProfileNewPassword} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                        <div>
                          <label className={themeClasses.inputLabel}>New Password</label>
                          <div className="relative">
                            <input type={showPassword ? "text" : "password"} required autoFocus value={tempInput1} onChange={(e) => setTempInput1(e.target.value)} className={themeClasses.inputField} placeholder="Min 8 chars, 1 letter, 1 number" />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className={themeClasses.inputLabel}>Confirm New Password</label>
                          <div className="relative">
                            <input type={showConfirmPassword ? "text" : "password"} required value={tempInput2} onChange={(e) => setTempInput2(e.target.value)} className={themeClasses.inputField} />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <button type="submit" className={themeClasses.primaryBtn}>Save Password</button>
                      </form>
                    )}
                  </div>
                )}

                {/* --- APPEARANCE TAB --- */}
                {settingsTab === 'theme' && (
                  <div className="animate-in fade-in duration-300 max-w-md">
                    <h2 className={`${themeClasses.textPrimary} text-xl font-bold mb-6`}>Appearance</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <button onClick={() => setAppTheme('light')} className={`p-4 rounded-xl border text-left flex flex-col gap-3 transition-colors cursor-pointer ${appTheme === 'light' ? 'border-gray-900 ring-1 ring-gray-900 bg-gray-50' : `border-gray-200 ${isDark ? 'border-gray-700 bg-gray-800' : 'bg-white'}`}`}>
                        <Sun className="text-gray-900 dark:text-gray-400" size={20} />
                        <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Light Mode</h3>
                      </button>
                      <button onClick={() => setAppTheme('dark')} className={`p-4 rounded-xl border text-left flex flex-col gap-3 transition-colors cursor-pointer ${appTheme === 'dark' ? 'border-gray-300 ring-1 ring-gray-300 bg-gray-800' : `border-gray-200 ${isDark ? 'border-gray-700 bg-gray-800' : 'bg-white'}`}`}>
                        <Moon className="text-gray-900 dark:text-gray-400" size={20} />
                        <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Dark Mode</h3>
                      </button>
                    </div>
                  </div>
                )}

                {/* --- SECURITY TAB --- */}
                {settingsTab === 'encryption' && (
                  <div className="animate-in fade-in duration-300 max-w-md">
                    <h2 className={`${themeClasses.textPrimary} text-xl font-bold mb-6`}>Device Lock</h2>
                    {!pin && securityView === 'manage' && (
                      <div className="animate-in slide-in-from-right-4 duration-300">
                        <p className={`${themeClasses.textSecondary} text-sm mb-6`}>Set a local PIN to scramble notes in browser storage.</p>
                        <form onSubmit={handleSetPin} className="space-y-4">
                          <div>
                            <label className={themeClasses.inputLabel}>Set PIN</label>
                            <input type="password" required value={pinInput} onChange={(e) => setPinInput(e.target.value)} className={themeClasses.inputField} placeholder="Min 4 digits" />
                          </div>
                          <button type="submit" className={themeClasses.primaryBtn}>Enable Lock</button>
                        </form>
                      </div>
                    )}
                    
                    {pin && securityView === 'manage' && (
                      <div className="animate-in slide-in-from-right-4 duration-300 space-y-6">
                        <div className={`border rounded-lg p-4 flex items-center gap-3 ${isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
                          <Lock size={18} className="text-gray-700 dark:text-gray-300" />
                          <span className={`text-sm font-medium ${themeClasses.textPrimary}`}>Local protection is active</span>
                        </div>
                        <div className="flex gap-3">
                          <button onClick={() => setSecurityView('verify-old')} className={themeClasses.secondaryBtn}>Change PIN</button>
                          <button onClick={triggerRemovePinOTP} className={`${themeClasses.secondaryBtn} text-red-600 hover:text-red-700 border-red-100 dark:border-red-900/30`}>Remove</button>
                        </div>
                      </div>
                    )}

                    {securityView === 'verify-remove-pin' && (
                      <div className="animate-in slide-in-from-right-4 duration-300">
                        <p className={`${themeClasses.textSecondary} text-sm mb-6`}>Enter the 6-digit code sent to your contact to remove encryption.</p>
                        <form onSubmit={verifyRemovePinCode} className="space-y-4">
                          <div>
                            <label className={themeClasses.inputLabel}>6-Digit Code</label>
                            <input type="text" maxLength={6} required value={tempInput1} onChange={(e) => setTempInput1(e.target.value.toUpperCase())} className={`${themeClasses.inputField} text-center tracking-[0.5em] font-mono`} placeholder="••••••" />
                          </div>
                          <button type="submit" className={themeClasses.primaryBtn}>Verify to Remove</button>
                          <button type="button" onClick={() => { setSecurityView('manage'); setTempInput1(''); }} className={`${themeClasses.secondaryBtn} border-transparent bg-transparent shadow-none`}>Cancel</button>
                        </form>
                      </div>
                    )}

                    {securityView === 'verify-old' && (
                      <form onSubmit={verifyOldPin} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                        <div>
                          <label className={themeClasses.inputLabel}>Current PIN</label>
                          <div className="relative">
                            <input type={showPassword ? "text" : "password"} required autoFocus value={tempInput1} onChange={(e) => setTempInput1(e.target.value)} className={themeClasses.inputField} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <button type="submit" className={themeClasses.primaryBtn}>Verify</button>
                        <div className="text-center mt-2">
                          <button type="button" onClick={triggerPinResetOTP} className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'} hover:underline cursor-pointer`}>Forgot PIN?</button>
                        </div>
                      </form>
                    )}

                    {securityView === 'verify-forgot-pin' && (
                      <div className="animate-in slide-in-from-right-4 duration-300">
                        <p className={`${themeClasses.textSecondary} text-sm mb-6`}>Enter the 6-digit code sent to your registered contact to reset your PIN.</p>
                        <form onSubmit={verifyPinResetCode} className="space-y-4">
                          <div>
                            <label className={themeClasses.inputLabel}>6-Digit Code</label>
                            <input type="text" maxLength={6} required value={tempInput1} onChange={(e) => setTempInput1(e.target.value.toUpperCase())} className={`${themeClasses.inputField} text-center tracking-[0.5em] font-mono`} placeholder="••••••" />
                          </div>
                          <button type="submit" className={themeClasses.primaryBtn}>Verify</button>
                          <button type="button" onClick={triggerPinResetOTP} disabled={getCooldown('verify-forgot-pin') > 0} className={`${themeClasses.secondaryBtn} border-transparent bg-transparent shadow-none disabled:opacity-50 disabled:cursor-not-allowed`}>
                            {getCooldown('verify-forgot-pin') > 0 ? `Wait ${getCooldown('verify-forgot-pin')}s to Resend` : 'Resend Code'}
                          </button>
                          <button type="button" onClick={() => { setSecurityView('manage'); setTempInput1(''); }} className={`${themeClasses.secondaryBtn} border-transparent bg-transparent shadow-none`}>Cancel</button>
                        </form>
                      </div>
                    )}
                    
                    {securityView === 'new-pin' && (
                      <form onSubmit={saveNewPin} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                        <div>
                          <label className={themeClasses.inputLabel}>New PIN</label>
                          <div className="relative">
                            <input type={showPassword ? "text" : "password"} required autoFocus value={tempInput1} onChange={(e) => setTempInput1(e.target.value)} className={themeClasses.inputField} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className={themeClasses.inputLabel}>Confirm New PIN</label>
                          <div className="relative">
                            <input type={showConfirmPassword ? "text" : "password"} required value={tempInput2} onChange={(e) => setTempInput2(e.target.value)} className={themeClasses.inputField} />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>
                        <button type="submit" className={themeClasses.primaryBtn}>Save PIN</button>
                      </form>
                    )}

                    {/* --- 2FA SECURITY SECTION --- */}
                    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
                      <h3 className={`text-sm font-bold mb-4 flex items-center gap-2 ${themeClasses.textPrimary}`}>
                        <Shield size={16} className={authUser?.has_2fa == 1 ? "text-green-600" : "text-gray-400"} />
                        Two-Factor Authentication (2FA)
                      </h3>
                      {authUser?.has_2fa == 1 ? (
                        <div className={`border rounded-lg p-4 ${isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
                          <div className="flex items-center gap-3 mb-4">
                            <span className={`text-sm font-medium ${themeClasses.textPrimary}`}>2FA is actively protecting your account</span>
                          </div>
                          <button type="button" onClick={disable2FA} className={`${themeClasses.secondaryBtn} text-red-600 hover:text-red-700 border-red-100 dark:border-red-900/30`}>Disable 2FA</button>
                        </div>
                      ) : (
                        <div className="animate-in slide-in-from-right-4 duration-300">
                          <p className={`${themeClasses.textSecondary} text-sm mb-4`}>Require an 8-digit backup code when logging in from a new device.</p>
                          <button type="button" onClick={enable2FA} className={themeClasses.primaryBtn}>Enable 2FA & Generate Codes</button>
                        </div>
                      )}

                      {generatedCodes.length > 0 && (
                        <div className={`mt-4 p-4 border rounded-lg ${isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                          <p className="text-xs font-bold text-gray-500 mb-3 uppercase tracking-wider">Your Secret Backup Codes</p>
                          <div className="grid grid-cols-2 gap-2 mb-4">
                            {generatedCodes.map((c, i) => (
                              <div key={i} className={`font-mono text-sm font-bold ${themeClasses.textPrimary}`}>{c}</div>
                            ))}
                          </div>
                          <button type="button" onClick={downloadBackupCodesPDF} className={themeClasses.secondaryBtn}>Download Codes as PDF</button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* NOTE EDITING FORM MODAL */}
        {showForm && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white'} w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden border flex flex-col`}>
              <div className={`flex justify-between items-center p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                <h2 className={`text-base font-bold ${themeClasses.textPrimary}`}>{currentNoteId ? 'Edit Note' : 'Create Note'}</h2>
                <button onClick={handleCloseForm} className={`${themeClasses.textSecondary} hover:${themeClasses.textPrimary} cursor-pointer`}><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveNote} className="p-6 flex flex-col" style={{ backgroundColor: selectedColor }}>
                <input autoFocus className="w-full text-xl font-bold text-gray-900 bg-transparent outline-none mb-4 placeholder-gray-500" type="text" placeholder="Note Title" value={title} onChange={(e) => setTitle(e.target.value)} />
                <textarea placeholder="Start typing..." className="w-full h-64 resize-none text-gray-800 text-sm bg-transparent outline-none placeholder-gray-500" value={content} onChange={(e) => setContent(e.target.value)}></textarea>
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-black/10">
                  <button type="button" onClick={() => setIsImportant(!isImportant)} className={`p-2 rounded-md transition-colors cursor-pointer ${isImportant ? 'bg-yellow-400 text-yellow-900' : 'bg-black/5 text-gray-800'}`}>
                    <Star size={18} fill={isImportant ? "currentColor" : "none"} />
                  </button>
                  <div className="flex gap-2">
                    <button type="button" onClick={handleCloseForm} className="px-4 py-2 text-sm font-medium text-gray-800 bg-white/50 border border-black/10 rounded-md cursor-pointer">Cancel</button>
                    <button type="submit" className="px-6 py-2 text-sm font-medium bg-[#18181b] text-white rounded-md cursor-pointer">Save</button>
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

export default App;