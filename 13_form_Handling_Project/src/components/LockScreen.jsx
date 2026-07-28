// src/components/LockScreen.jsx
import React, { useState } from 'react';
import { Lock, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { generateAuthCode } from '../utils/helpers';

const LockScreen = ({ pin, setIsUnlocked, setPin, setNotes, handleLogout, getCooldown, startCooldown, showAlert, themeClasses }) => {
  const [pinInput, setPinInput] = useState('');
  const [lockView, setLockView] = useState('enter-pin');
  const [tempInput1, setTempInput1] = useState('');
  const [tempInput2, setTempInput2] = useState('');
  const [expectedCode, setExpectedCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const unlockApp = (e) => { 
    e.preventDefault(); 
    if (pinInput === pin) { 
      setIsUnlocked(true); 
      setPinInput(''); 
    } else {
      showAlert('Incorrect PIN'); 
    }
  };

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
    localStorage.setItem('drypad-pin', tempInput1);
    setPin(tempInput1);
    setNotes([]); 
    setLockView('enter-pin');
    setTempInput1('');
    setTempInput2('');
    setIsUnlocked(true);
    showAlert('Factory Reset complete. New security pointer assigned.');
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-[340px] animate-in fade-in duration-500">
        
        {lockView === 'enter-pin' && (
          <>
            <div className="flex justify-center mb-4"><Lock size={32} className="text-gray-300" strokeWidth={1.5} /></div>
            <h2 className="text-[28px] font-bold text-center mb-2 tracking-tight">App Locked</h2>
            <p className="text-gray-500 text-center text-[13px] mb-8">Enter your local PIN to access your notes.</p>
            <form onSubmit={unlockApp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5 text-center">Security PIN</label>
                <input type="password" value={pinInput} onChange={(e) => setPinInput(e.target.value)} className="w-full px-3 py-3 border border-gray-200 rounded-lg text-lg text-center tracking-[0.5em] outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" placeholder="••••" autoFocus />
              </div>
              <button type="submit" className="w-full bg-[#18181b] text-white font-medium py-2.5 rounded-lg text-sm hover:bg-black transition-colors cursor-pointer">Unlock Application</button>
              <div className="flex flex-col items-center mt-6 gap-4">
                <button type="button" onClick={() => setLockView('factory-reset-warning')} className="text-[11px] text-red-500 hover:text-red-700 font-medium cursor-pointer">Factory Reset Data</button>
                <button type="button" onClick={handleLogout} className="text-[11px] text-gray-500 hover:text-gray-900 font-medium cursor-pointer">Switch User / Logout</button>
              </div>
            </form>
          </>
        )}

        {lockView === 'factory-reset-warning' && (
          <div className="animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-[28px] font-bold text-center mb-6 tracking-tight text-gray-900">Factory Reset</h2>
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6">
                <h3 className="text-red-600 font-bold mb-2">⚠️ Warning: Data Loss</h3>
                <p className="text-sm text-red-600/80">This will wipe your complete data access. Your encrypted notes will be permanently unreadable. Continue?</p>
            </div>
            <div className="flex flex-col gap-3">
                <button onClick={triggerFactoryResetOTP} className="w-full py-2.5 rounded-lg text-sm font-medium transition-colors border text-red-600 border-red-200 hover:bg-red-50 cursor-pointer">Confirm Reset</button>
                <button onClick={() => setLockView('enter-pin')} className="w-full bg-[#18181b] text-white font-medium py-2.5 rounded-lg text-sm hover:bg-black transition-colors cursor-pointer">Cancel</button>
            </div>
          </div>
        )}

        {lockView === 'verify-factory-otp' && (
          <div className="animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-[28px] font-bold text-center mb-2 tracking-tight text-gray-900">Verify Reset</h2>
            <p className="text-gray-500 text-center text-[13px] mb-8">Enter the 6-digit code sent to your contact.</p>
            <form onSubmit={verifyFactoryResetCode} className="space-y-4">
              <div>
                <input type="text" maxLength={6} required value={tempInput1} onChange={(e) => setTempInput1(e.target.value.toUpperCase())} className="w-full px-3 py-3 border border-gray-200 rounded-lg text-lg text-center tracking-[0.5em] font-mono outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" placeholder="••••••" />
              </div>
              <button type="submit" className="w-full bg-red-600 text-white font-medium py-2.5 rounded-lg text-sm hover:bg-red-700 transition-colors cursor-pointer">Verify Reset</button>
              <div className="flex justify-between items-center mt-4">
                <button type="button" onClick={triggerFactoryResetOTP} disabled={getCooldown('verify-factory-otp') > 0} className="text-[11px] text-gray-500 hover:text-gray-900 font-medium flex items-center gap-1 cursor-pointer disabled:opacity-50">
                  <RefreshCw size={12} className={getCooldown('verify-factory-otp') > 0 ? "animate-spin" : ""} /> 
                  {getCooldown('verify-factory-otp') > 0 ? `Wait ${getCooldown('verify-factory-otp')}s` : 'Resend'}
                </button>
                <button type="button" onClick={() => { setLockView('enter-pin'); setTempInput1(''); }} className="text-[11px] text-gray-500 hover:text-gray-900 font-medium cursor-pointer">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {lockView === 'factory-new-pin' && (
          <form onSubmit={saveFactoryNewPin} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-[28px] font-bold text-center mb-2 tracking-tight text-gray-900">New PIN</h2>
            <p className="text-gray-500 text-center text-[13px] mb-8">Set a new PIN. This will change your data pointer.</p>
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">New Reset PIN</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} required autoFocus value={tempInput1} onChange={(e) => setTempInput1(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">Confirm Reset PIN</label>
              <div className="relative">
                <input type={showConfirmPassword ? "text" : "password"} required value={tempInput2} onChange={(e) => setTempInput2(e.target.value)} className={themeClasses.inputField} />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="w-full bg-red-600 text-white font-medium py-2.5 rounded-lg text-sm hover:bg-red-700 transition-colors cursor-pointer mt-2">Complete Factory Reset</button>
          </form>
        )}

      </div>
    </div>
  );
};

export default LockScreen;