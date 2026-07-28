import React, { useState } from 'react';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { generateAuthCode, isStrongPassword } from '../utils/helpers';

const AuthScreen = ({ apiCall, showAlert, getCooldown, startCooldown, onLoginSuccess }) => {
  const [authMode, setAuthMode] = useState('login'); 
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', countryCode: '+91', gender: 'male', password: '', confirm: '', code: '', loginId: '' });
  const [expectedCode, setExpectedCode] = useState('');
  const [tempAuthData, setTempAuthData] = useState(null); 
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
    if (checkRes.exists) return showAlert("User already exists with this Email or Mobile No.");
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

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const res = await apiCall('login', { loginId: authForm.loginId, password: authForm.password });
    if (res.success) {
      setTempAuthData(res);
      const isSameWindow = sessionStorage.getItem('drypad-trusted-window') === authForm.loginId;
      const lastLogout = localStorage.getItem('drypad-logout-time');
      const has2FA = res.user.has_2fa == 1; 

      let isOver2Days = (!lastLogout || (Date.now() - parseInt(lastLogout)) > 172800000);

      if (isSameWindow && !isOver2Days) {
        onLoginSuccess(res, authForm.loginId);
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
      onLoginSuccess(tempAuthData, authForm.loginId);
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
      onLoginSuccess(tempAuthData, authForm.loginId);
    } else {
      showAlert("Invalid 8-digit backup code.");
    }
  };

  const handleForgotPassInit = () => {
    if (!authForm.loginId) return showAlert("Please enter your Email or Mobile No. first.");
    triggerVerificationCode('verify-forgot');
  };

  // FIX: Added the missing handler for forgotten passwords
  const handleVerifyForgot = (e) => {
    e.preventDefault();
    if (authForm.code.toUpperCase() === expectedCode) {
      setAuthMode('reset-pass');
      setAuthForm({ ...authForm, code: '', password: '', confirm: '' });
    } else {
      showAlert("Invalid verification code.");
    }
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

  const handleVerifySubmit = (e) => {
    if (authMode === 'verify-reg') handleVerifyRegistration(e);
    else if (authMode === 'verify-login') handleVerifyLogin(e);
    else if (authMode === 'verify-login-step1') handleVerifyLoginStep1(e);
    else if (authMode === 'verify-2fa-backup') handleVerifyBackupCode(e);
    else handleVerifyForgot(e);
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4 py-12">
      {/* FIX: Applied Tailwind IntelliSense suggestion (max-w-85 replaces max-w-[340px]) */}
      <div className="w-full max-w-85 animate-in fade-in duration-500">
        <h2 className="text-[28px] font-bold text-center mb-1 mt-3 tracking-tight text-gray-900">
          {authMode === 'login' && 'Welcome to drypad'}
          {authMode === 'register' && 'Create an account'}
          {(authMode === 'verify-reg' || authMode === 'verify-forgot' || authMode === 'verify-login' || authMode === 'verify-login-step1') && 'Verify your identity'}
          {authMode === 'verify-2fa-backup' && '2FA Backup Required'}
          {authMode === 'reset-pass' && 'Reset password'}
        </h2>
        <p className="text-gray-500 text-center text-[13px] mb-4">
          {authMode === 'login' && 'Note management designed for teams and individuals'}
          {authMode === 'register' && 'Sign up to safely sync your notes.'}
          {(authMode === 'verify-reg' || authMode === 'verify-forgot' || authMode === 'verify-login' || authMode === 'verify-login-step1') && 'Please enter the 6-digit code we sent you.'}
          {authMode === 'verify-2fa-backup' && 'Please enter one of your 8-digit backup codes.'}
          {authMode === 'reset-pass' && 'Enter a secure new password.'}
        </p>

        {authMode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">Email or Mobile</label>
              <input type="text" name="loginId" value={authForm.loginId} onChange={handleAuthChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all placeholder-gray-400" placeholder="Type your email or phone" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-gray-800">Password</label>
              </div>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} name="password" value={authForm.password} onChange={handleAuthChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all placeholder-gray-400" placeholder="Type your password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="flex justify-end mt-1.5">
                <button type="button" onClick={handleForgotPassInit} className="text-xs text-gray-500 hover:text-gray-900 font-medium cursor-pointer">Forgot Password?</button>
              </div>
            </div>
            <button type="submit" className="w-full bg-[#18181b] text-white font-medium py-2.5 rounded-lg text-sm hover:bg-gray-800 transition-colors mt-2 cursor-pointer">Continue with email</button>
            <div className="text-center mt-4 text-gray-500 text-xs"><span>You don't have an account? </span>
              <button type="button" onClick={() => setAuthMode('register')} className="text-gray-900 hover:text-gray-500 font-semibold cursor-pointer">Create Account</button>
            </div>
          </form>
        )}

        {authMode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">Full Name</label>
              <input type="text" name="name" value={authForm.name} onChange={handleAuthChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">Email Address</label>
              <input type="email" name="email" value={authForm.email} onChange={handleAuthChange} required className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-800 mb-1.5">Mobile No.</label>
                <div className="flex gap-2">
                  {/* FIX: Applied Tailwind IntelliSense suggestion (w-13.75 replaces w-[55px]) */}
                  <select name="countryCode" value={authForm.countryCode} onChange={handleAuthChange} className="w-13.75 px-1 py-2 border border-gray-200 rounded-lg text-sm outline-none cursor-pointer focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all bg-white">
                    <option value="+91">+91</option><option value="+1">+1</option><option value="+44">+44</option><option value="+61">+61</option><option value="+971">+971</option>
                  </select>
                  <input type="tel" name="phone" value={authForm.phone} onChange={handleAuthChange} required className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" />
                </div>
              </div>
              <div className="w-1/3">
                <label className="block text-xs font-bold text-gray-800 mb-1.5">Gender</label>
                <select name="gender" value={authForm.gender} onChange={handleAuthChange} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all bg-white cursor-pointer">
                  <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5 ">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} name="password" value={authForm.password} onChange={handleAuthChange} required minLength={8} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" placeholder="Min 8 chars, 1 letter, 1 number" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="w-full bg-[#18181b] text-white font-medium py-2.5 rounded-lg text-sm hover:bg-gray-800 transition-colors mt-2 cursor-pointer">Create Account</button>
            <div className="text-center mt-2 text-xs"><span className="text-gray-500 mr-1">Already have an account?</span>
              <button type="button" onClick={() => setAuthMode('login')} className="text-gray-900 hover:text-gray-500 font-semibold cursor-pointer">Log in</button>
            </div>
          </form>
        )}

        {(authMode.startsWith('verify')) && (
          <form onSubmit={handleVerifySubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5 text-center">
                {authMode === 'verify-2fa-backup' ? '8-Digit Backup Code' : '6-Digit Code'}
              </label>
              <input type="text" name="code" value={authForm.code} onChange={(e) => setAuthForm({...authForm, code: e.target.value.toUpperCase()})} maxLength={authMode === 'verify-2fa-backup' ? 8 : 6} required className="w-full px-3 py-3 border border-gray-200 rounded-lg text-lg text-center tracking-[0.5em] font-mono outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" placeholder={authMode === 'verify-2fa-backup' ? "••••••••" : "••••••"} />
            </div>
            <button type="submit" className="w-full bg-[#18181b] text-white font-medium py-2.5 rounded-lg text-sm hover:bg-gray-800 transition-colors cursor-pointer">Verify Code</button>
            <div className="flex justify-between items-center mt-4">
              <button type="button" onClick={() => triggerVerificationCode(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode)} disabled={getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode) > 0 || authMode === 'verify-2fa-backup'} className={`text-[11px] text-gray-500 hover:text-gray-900 font-medium flex items-center gap-1 cursor-pointer ${(getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode) > 0 || authMode === 'verify-2fa-backup') ? 'opacity-50' : ''}`}>
                {authMode !== 'verify-2fa-backup' && (
                  <>
                    <RefreshCw size={12} className={getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode) > 0 ? "animate-spin" : ""} /> 
                    {getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode) > 0 ? `Wait ${getCooldown(authMode === 'verify-login-step1' ? 'verify-login-step1' : authMode)}s` : 'Resend'}
                  </>
                )}
              </button>
              <button type="button" onClick={() => { setAuthMode('login'); setTempAuthData(null); }} className="text-[11px] text-gray-500 hover:text-gray-900 font-medium cursor-pointer">Cancel</button>
            </div>
          </form>
        )}

        {authMode === 'reset-pass' && (
          <form onSubmit={handleResetPassSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">New Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} name="password" value={authForm.password} onChange={handleAuthChange} required minLength={8} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" placeholder="Min 8 chars, 1 letter, 1 number" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><EyeOff size={16} /></button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">Confirm Password</label>
              <div className="relative">
                <input type={showConfirmPassword ? "text" : "password"} name="confirm" value={authForm.confirm} onChange={handleAuthChange} required minLength={8} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all" />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"><Eye size={16} /></button>
              </div>
            </div>
            <button type="submit" className="w-full bg-[#18181b] text-white font-medium py-2.5 rounded-lg text-sm transition-colors mt-2 hover:bg-gray-800 cursor-pointer">Save Password</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthScreen;