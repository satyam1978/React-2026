import React, { useState } from 'react';
import { Lock, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { createPinVerifier, generateAuthCode, verifyPinVerifier } from '../../utils/helpers';

// FIX: Added apiCall and authUser to the props list
const LockScreen = ({ pin, pinVerifier, setIsUnlocked, setPin, setPinVerifier, setNotes, handleLogout, getCooldown, startCooldown, showAlert, themeClasses, isDark, apiCall, authUser }) => {
  const [pinInput, setPinInput] = useState('');
  const [lockView, setLockView] = useState('enter-pin');
  const [tempInput1, setTempInput1] = useState('');
  const [tempInput2, setTempInput2] = useState('');
  const [expectedCode, setExpectedCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const unlockApp = (e) => {
    e.preventDefault();
    const isValidPin = pinVerifier
      ? verifyPinVerifier(pinInput, pinVerifier)
      : pinInput === pin;

    if (isValidPin) {
      setPin(pinInput);
      sessionStorage.removeItem('drypad-pin');
      setIsUnlocked(true);
      setPinInput('');
    } else {
      showAlert('Incorrect PIN'); 
    }
  };

  // SECURED: Safely checks for user email without fatal crashing
  const triggerFactoryResetOTP = async () => {
    if (getCooldown('verify-factory-otp') > 0) return showAlert(`Please wait ${getCooldown('verify-factory-otp')}s before requesting a new code.`);
    
    // 1. Safely attempt to get the email from props or local storage
    let userEmail = authUser?.email;
    if (!userEmail) {
      try {
        const storedUser = JSON.parse(localStorage.getItem('drypad-user') || '{}');
        userEmail = storedUser.email;
      } catch {
        console.error("Could not parse user from local storage");
      }
    }

    // 2. If email is completely missing, stop gracefully instead of crashing
    if (!userEmail) {
      return showAlert('Error: Could not identify user. Please switch user/logout and log back in.');
    }

    const code = generateAuthCode();
    setExpectedCode(code);
    setLockView('verify-factory-otp');
    startCooldown('verify-factory-otp');
    
    // 3. Send the code using the safely retrieved email
    await apiCall('send_otp_email', { loginId: userEmail, code: code });
    
    showAlert('Verification code has been sent to your registered email id.');
  };

  const verifyFactoryResetCode = (e) => {
    e.preventDefault();
    if (tempInput1.toUpperCase() === expectedCode) { 
      setLockView('factory-new-pin'); 
      setTempInput1(''); 
    } else {
      showAlert("Invalid code.");
    }
  };

  const saveFactoryNewPin = async (e) => {
    e.preventDefault();
    if (tempInput1 !== tempInput2) return showAlert('PINs do not match!');
    if (tempInput1.length < 4) return showAlert('PIN must be at least 4 chars.');
    
    showAlert('Wiping old data and setting new PIN...');
    
    // 1. Wipe the backend database completely
    await apiCall('delete_all_notes');

    // 2. Set the new PIN and wipe the local React state
    setPinVerifier(createPinVerifier(tempInput1));
    setPin(tempInput1);
    setNotes([]); 
    setLockView('enter-pin');
    setTempInput1('');
    setTempInput2('');
    setIsUnlocked(true);
    
    showAlert('Reset complete. Dashboard has been cleared.');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#181717] px-4 py-6">
      <div className="w-full max-w-sm rounded-2xl border border-gray-800 bg-[#202020] p-5 shadow-2xl shadow-black/20 sm:p-7 animate-in fade-in duration-500">
        {lockView === "enter-pin" && (
          <>
            <div
              className={`flex justify-center mb-4 ${themeClasses.textSecondary}`}
            >
              <Lock size={32} strokeWidth={1.5} />
            </div>
            <h2
              className={`text-[28px] font-bold text-center mb-2 tracking-tight ${themeClasses.textPrimary}`}
            >
              App Locked
            </h2>
            <p
              className={`text-center text-[13px] mb-8 ${themeClasses.textSecondary}`}
            >
              Enter your encryption password to open your dashboard.
            </p>

            <form onSubmit={unlockApp} className="space-y-4">
              <div>
                <label className={`text-center ${themeClasses.inputLabel}`}>
                  Encryption password
                </label>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className={`text-center placeholder:tracking-normal py-3 text-lg ${themeClasses.inputField}`}
                  placeholder="Enter encryption password"
                  autoFocus
                  autoComplete="current-password"
                />
              </div>
              <button type="submit" className={themeClasses.primaryBtn}>
                Unlock Dashboard
              </button>
              <div className="flex flex-col items-center mt-6 gap-4">
                <button
                  type="button"
                  onClick={() => setLockView("factory-reset-warning")}
                  className={`text-[11px] font-medium cursor-pointer ${isDark ? "text-red-400 hover:text-red-300" : "text-red-500 hover:text-red-700"}`}
                >
                  Factory Reset Data
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`text-[11px] font-medium cursor-pointer ${isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"}`}
                >
                  Switch User / Logout
                </button>
              </div>
            </form>
          </>
        )}

        {lockView === "factory-reset-warning" && (
          <div className="animate-in slide-in-from-right-4 duration-300">
            <h2
              className={`text-[28px] font-bold text-center mb-6 tracking-tight ${themeClasses.textPrimary}`}
            >
              Factory Reset
            </h2>
            <div
              className={`border p-4 rounded-lg mb-6 ${isDark ? "bg-red-900/20 border-red-800" : "bg-red-50 border-red-200"}`}
            >
              <h3
                className={`font-bold mb-2 ${isDark ? "text-red-400" : "text-red-600"}`}
              >
                ⚠️ Warning: Data Loss
              </h3>
              <p
                className={`text-sm ${isDark ? "text-red-400/80" : "text-red-600/80"}`}
              >
                This will wipe your complete data access. Your encrypted notes
                will be permanently unreadable. Continue?
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={triggerFactoryResetOTP}
                className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors border cursor-pointer ${isDark ? "text-red-400 border-red-800 hover:bg-red-900/40" : "text-red-600 border-red-200 hover:bg-red-50"}`}
              >
                Confirm Reset
              </button>
              <button
                onClick={() => setLockView("enter-pin")}
                className={themeClasses.primaryBtn}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {lockView === "verify-factory-otp" && (
          <div className="animate-in slide-in-from-right-4 duration-300">
            <h2
              className={`text-[28px] font-bold text-center mb-2 tracking-tight ${themeClasses.textPrimary}`}
            >
              Verify Reset
            </h2>
            <p
              className={`text-center text-[13px] mb-8 ${themeClasses.textSecondary}`}
            >
              Enter the 6-digit code sent to your contact.
            </p>
            <form onSubmit={verifyFactoryResetCode} className="space-y-4">
              <div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={tempInput1}
                  onChange={(e) => setTempInput1(e.target.value.toUpperCase())}
                  className={`text-center tracking-[0.5em] font-mono py-3 text-lg ${themeClasses.inputField}`}
                  placeholder="••••••"
                />
              </div>
              <button
                type="submit"
                className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isDark ? "bg-red-600 hover:bg-red-700 text-white" : "bg-red-600 text-white hover:bg-red-700"}`}
              >
                Verify Reset
              </button>
              <div className="flex justify-between items-center mt-4">
                <button
                  type="button"
                  onClick={triggerFactoryResetOTP}
                  disabled={getCooldown("verify-factory-otp") > 0}
                  className={`text-[11px] font-medium flex items-center gap-1 cursor-pointer ${isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"} ${getCooldown("verify-factory-otp") > 0 ? "opacity-50" : ""}`}
                >
                  <RefreshCw
                    size={12}
                    className={
                      getCooldown("verify-factory-otp") > 0
                        ? "animate-spin"
                        : ""
                    }
                  />
                  {getCooldown("verify-factory-otp") > 0
                    ? `Wait ${getCooldown("verify-factory-otp")}s`
                    : "Resend"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLockView("enter-pin");
                    setTempInput1("");
                  }}
                  className={`text-[11px] font-medium cursor-pointer ${isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"}`}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {lockView === "factory-new-pin" && (
          <form
            onSubmit={saveFactoryNewPin}
            className="space-y-4 animate-in slide-in-from-right-4 duration-300"
          >
            <h2
              className={`text-[28px] font-bold text-center mb-2 tracking-tight ${themeClasses.textPrimary}`}
            >
              New PIN
            </h2>
            <p
              className={`text-center text-[13px] mb-8 ${themeClasses.textSecondary}`}
            >
              Set a new PIN. This will change your data pointer.
            </p>
            <div>
              <label className={themeClasses.inputLabel}>New Reset PIN</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoFocus
                  value={tempInput1}
                  onChange={(e) => setTempInput1(e.target.value)}
                  className={themeClasses.inputField}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className={themeClasses.inputLabel}>
                Confirm Reset PIN
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={tempInput2}
                  onChange={(e) => setTempInput2(e.target.value)}
                  className={themeClasses.inputField}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer mt-2 ${isDark ? "bg-red-600 hover:bg-red-700 text-white" : "bg-red-600 text-white hover:bg-red-700"}`}
            >
              Complete Factory Reset
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default LockScreen;