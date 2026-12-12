import React, { useState } from 'react';
import { User, Shield, X, LogOut, Lock, EyeOff, Eye, RefreshCw } from 'lucide-react';
import { createPinVerifier, generateAuthCode, isStrongPassword, secureEncrypt, secureDecrypt } from '../../../utils/helpers';

const SettingsModal = ({ showSettings, setShowSettings, authUser, setAuthUser, handleLogout, pin, setPin, setPinVerifier, setIsUnlocked, notes, setNotes, apiCall, showAlert, getCooldown, startCooldown, themeClasses, isDark }) => {
  const [settingsTab, setSettingsTab] = useState('profile');
  const [profileView, setProfileView] = useState('details');
  const [securityView, setSecurityView] = useState('manage');
  
  const [pinInput, setPinInput] = useState('');
  const [tempInput1, setTempInput1] = useState('');
  const [tempInput2, setTempInput2] = useState('');
  const [expectedCode, setExpectedCode] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [generatedCodes, setGeneratedCodes] = useState([]);

  const closeSettings = () => {
    setSettingsTab('profile');
    setProfileView('details');
    setSecurityView('manage');
    setPinInput('');
    setTempInput1('');
    setTempInput2('');
    setGeneratedCodes([]);
    setShowSettings(false);
  };

  if (!showSettings) return null;

  // PROFILE FUNCTIONS
  const triggerProfilePasswordReset = async () => {
    if (getCooldown('verify-forgot') > 0) return showAlert(`Please wait ${getCooldown('verify-forgot')}s before requesting a new code.`);
    
    const code = generateAuthCode();
    setExpectedCode(code);
    setProfileView('verify-forgot');
    startCooldown('verify-forgot');
    
    // SECURED: Send OTP to Backend for Emailing
    await apiCall('send_otp_email', { loginId: authUser.email, code: code });
    showAlert('Verification code has been sent to your registered email id.');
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

  // ENCRYPTION (PIN) FUNCTIONS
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
    setPinVerifier(createPinVerifier(newPin));
    setPin(newPin); 
    setPinInput(''); 
    setIsUnlocked(true); 
    showAlert('Encryption PIN enabled! All notes securely locked.'); 
  };

  const triggerRemovePinOTP = async () => {
    if (getCooldown('verify-remove-pin') > 0) return showAlert(`Please wait ${getCooldown('verify-remove-pin')}s before requesting a new code.`);
    
    const code = generateAuthCode();
    setExpectedCode(code);
    setSecurityView('verify-remove-pin');
    startCooldown('verify-remove-pin');
    
    // SECURED: Send OTP to Backend for Emailing
    await apiCall('send_otp_email', { loginId: authUser.email, code: code });
    showAlert('Verification code has been sent to your registered email id.');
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
      for (const n of notesToUpdate) { await apiCall('save_note', { note: n }); }

      setNotes(updatedNotes);
      setPinVerifier(null);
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
    for (const n of notesToUpdate) { await apiCall('save_note', { note: n }); }

    setNotes(updatedNotes);
    setPinVerifier(createPinVerifier(newPin));
    setPin(newPin); 
    setSecurityView('manage'); 
    setTempInput1(''); 
    setTempInput2(''); 
    showAlert('PIN changed successfully!'); 
  };

  const triggerPinResetOTP = async () => {
    if (getCooldown('verify-forgot-pin') > 0) return showAlert(`Please wait ${getCooldown('verify-forgot-pin')}s before requesting a new code.`);
    
    const code = generateAuthCode();
    setExpectedCode(code);
    setSecurityView('verify-forgot-pin');
    startCooldown('verify-forgot-pin');
    
    // SECURED: Send OTP to Backend for Emailing
    await apiCall('send_otp_email', { loginId: authUser.email, code: code });
    showAlert('Verification code has been sent to your registered email id.');
  };

  const verifyPinResetCode = (e) => {
    e.preventDefault();
    if (tempInput1.toUpperCase() === expectedCode) { 
      // SECURED: Trigger the destructive wipe view
      setSecurityView('forgot-new-pin'); 
      setTempInput1(''); 
    } else {
      showAlert("Invalid code.");
    }
  };

  // SECURED: Deletes all notes upon forgotten PIN reset
  const saveForgotPinWipe = async (e) => {
    e.preventDefault();
    if (tempInput1 !== tempInput2) return showAlert('PINs do not match!');
    if (tempInput1.length < 4) return showAlert('PIN must be at least 4 chars.');
    
    showAlert('Wiping old notes and setting new PIN...');
    
    // Wipe Database
    await apiCall('delete_all_notes');
    
    // Wipe local state & set new PIN
    setPinVerifier(createPinVerifier(tempInput1));
    setPin(tempInput1); 
    setNotes([]); 
    setSecurityView('manage'); 
    setTempInput1(''); 
    setTempInput2(''); 
    showAlert('Reset complete. Dashboard has been cleared.');
  };

  // 2FA FUNCTIONS
  const enable2FA = async () => {
    // We NO LONGER generate codes here. We ask the server to do it securely.
    const res = await apiCall('enable_2fa');
    if (res.success && res.codes) {
      setGeneratedCodes(res.codes); 
      const updatedUser = { ...authUser, has_2fa: 1 };
      setAuthUser(updatedUser);
      localStorage.setItem('drypad-user', JSON.stringify(updatedUser));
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
          <script> window.onload = function() { window.print(); window.close(); } </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-0 backdrop-blur-sm sm:p-4">
      <div className={`${themeClasses.modalBg} h-[100dvh] w-full max-w-3xl rounded-none shadow-2xl overflow-hidden border ${isDark ? 'border-gray-700' : 'border-gray-200'} flex flex-col md:flex-row sm:h-[90vh] sm:rounded-2xl md:h-[550px]`}>
        
        <div className={`w-full md:w-1/4 border-b md:border-b-0 md:border-r ${isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-100 bg-gray-50/50'} p-6 flex flex-row md:flex-col gap-1 overflow-x-auto shrink-0`}>
          <h3 className={`hidden md:block ${themeClasses.textPrimary} font-bold text-lg mb-4 px-2`}>Settings</h3>
          {[ { id: 'profile', icon: User, label: 'Profile' }, { id: 'encryption', icon: Shield, label: 'Security' } ].map(tab => (
            <button key={tab.id} onClick={() => { setSettingsTab(tab.id); setSecurityView('manage'); setProfileView('details'); }} className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-semibold transition whitespace-nowrap cursor-pointer ${settingsTab === tab.id ? (isDark ? 'bg-gray-800 text-white' : 'bg-white shadow-sm border border-gray-200 text-gray-900') : `${themeClasses.textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}`}>
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </div>

        <div className="w-full md:w-3/4 p-5 sm:p-8 relative overflow-y-auto">
          <button onClick={closeSettings} className={`absolute top-6 right-6 ${themeClasses.textSecondary} hover:${themeClasses.textPrimary} cursor-pointer`}><X size={20} /></button>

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
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><EyeOff size={16} /></button>
                    </div>
                  </div>
                  <div>
                    <label className={themeClasses.inputLabel}>Confirm New Password</label>
                    <div className="relative">
                      <input type={showConfirmPassword ? "text" : "password"} required value={tempInput2} onChange={(e) => setTempInput2(e.target.value)} className={themeClasses.inputField} />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><Eye size={16} /></button>
                    </div>
                  </div>
                  <button type="submit" className={themeClasses.primaryBtn}>Save Password</button>
                </form>
              )}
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
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><EyeOff size={16} /></button>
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

              {/* --- DESTRUCTIVE "FORGOT PIN" WIPE VIEW --- */}
              {securityView === 'forgot-new-pin' && (
                <form onSubmit={saveForgotPinWipe} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                  <h2 className={`text-[28px] font-bold text-center mb-2 tracking-tight ${themeClasses.textPrimary}`}>Reset PIN</h2>
                  
                  <div className={`border p-4 rounded-lg mb-4 ${isDark ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'}`}>
                     <h3 className={`font-bold mb-2 ${isDark ? 'text-red-400' : 'text-red-600'}`}>⚠️ Warning: Data Loss</h3>
                     <p className={`text-sm ${isDark ? 'text-red-400/80' : 'text-red-600/80'}`}>Because you forgot your PIN, we cannot decrypt your old notes. Setting a new PIN here will permanently wipe your dashboard.</p>
                  </div>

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
                  <button type="submit" className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer mt-2 ${isDark ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-600 text-white hover:bg-red-700'}`}>
                    Wipe Notes & Save PIN
                  </button>
                </form>
              )}
              
              {securityView === 'new-pin' && (
                <form onSubmit={saveNewPin} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                  <div>
                    <label className={themeClasses.inputLabel}>New PIN</label>
                    <div className="relative">
                      <input type={showPassword ? "text" : "password"} required autoFocus value={tempInput1} onChange={(e) => setTempInput1(e.target.value)} className={themeClasses.inputField} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><EyeOff size={16} /></button>
                    </div>
                  </div>
                  <div>
                    <label className={themeClasses.inputLabel}>Confirm New PIN</label>
                    <div className="relative">
                      <input type={showConfirmPassword ? "text" : "password"} required value={tempInput2} onChange={(e) => setTempInput2(e.target.value)} className={themeClasses.inputField} />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><Eye size={16} /></button>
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
  );
};

export default SettingsModal;