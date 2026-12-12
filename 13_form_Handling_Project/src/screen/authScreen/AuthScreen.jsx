import React, { useState } from 'react';
import {  Eye, EyeOff, RefreshCw } from 'lucide-react';
import { generateAuthCode, isStrongPassword } from '../../utils/helpers';
import RouteLink from '../../shared/components/RouteLink';

const AuthScreen = ({ apiCall, showAlert, getCooldown, startCooldown, onLoginSuccess, themeClasses, isDark, onNavigate, onDemoLogin, embedded = false, initialMode = 'login' }) => {
  const [authMode, setAuthMode] = useState(initialMode); 
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', countryCode: '+91', gender: 'male', password: '', confirm: '', code: '', loginId: '' });
  const [expectedCode, setExpectedCode] = useState('');
  const [tempAuthData, setTempAuthData] = useState(null); 
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleAuthChange = (e) => setAuthForm({ ...authForm, [e.target.name]: e.target.value });
  const getNormalizedLoginId = () => {
    const loginId = authForm.loginId.trim();
    if (loginId.startsWith('+') || !/^[\d\s().-]+$/.test(loginId)) return loginId;
    return `${authForm.countryCode}${loginId}`;
  };
  const switchAccountMode = (mode) => {
    setAuthMode(mode);
    onNavigate?.(mode === "register" ? "/register" : "/signin", {
      replace: true,
    });
  };

  // SECURED: Generates code, saves to state, and routes silently to PHP Mailer
  const triggerVerificationCode = async (nextMode) => {
    if (getCooldown(nextMode) > 0) return showAlert(`Please wait ${getCooldown(nextMode)}s before requesting a new code.`);
    
    const code = generateAuthCode();
    setExpectedCode(code);
    setAuthMode(nextMode);
    startCooldown(nextMode);
    
    // Registration and forgot-password use the form identifier.
    // Login OTP is sent to the authenticated user's registered email.
    const isLoginVerification =
      nextMode === "verify-login" || nextMode === "verify-login-step1";
    const targetId = isLoginVerification
      ? tempAuthData?.user?.email || getNormalizedLoginId()
      : nextMode === "verify-reg"
        ? authForm.email
        : getNormalizedLoginId();
    
    // Send the code to the backend to be emailed
    const response = await apiCall('send_otp_email', { loginId: targetId, code: code });

    if (response?.success === false) {
      showAlert(response.error || 'Could not send the verification email.');
      return;
    }

    showAlert('Verification code has been sent to your registered email id.');
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(authForm.password)) return showAlert("Password must be 8+ characters with at least 1 letter and 1 number.");
    if (authForm.password !== authForm.confirm) return showAlert("Passwords do not match.");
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
        switchAccountMode('login');
        setAuthForm({ ...authForm, code: '', password: '', confirm: '' });
      } else showAlert(res.error || "Registration failed.");
    } else showAlert("Invalid verification code.");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const loginId = getNormalizedLoginId();
    const res = await apiCall('login', { loginId, password: authForm.password });
    if (res.success) {
      setTempAuthData(res);
      const isSameWindow = sessionStorage.getItem('drypad-trusted-window') === loginId;
      const lastLogout = localStorage.getItem('drypad-logout-time');
      const has2FA = res.user.has_2fa == 1; 

      let isOver2Days = (!lastLogout || (Date.now() - parseInt(lastLogout)) > 172800000);

      if (isSameWindow && !isOver2Days) {
        onLoginSuccess(res, loginId);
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
      onLoginSuccess(tempAuthData, getNormalizedLoginId());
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
      onLoginSuccess(tempAuthData, getNormalizedLoginId());
    } else {
      showAlert("Invalid 8-digit backup code.");
    }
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
    } else {
      showAlert("Invalid verification code.");
    }
  };

  const handleResetPassSubmit = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(authForm.password)) return showAlert("Password must be 8+ characters with at least 1 letter and 1 number.");
    if (authForm.password !== authForm.confirm) return showAlert("Passwords do not match.");
    
    const res = await apiCall('reset_password', { loginId: getNormalizedLoginId(), password: authForm.password });
    if (res.success) {
      showAlert("Password reset successfully. Please log in.");
      switchAccountMode('login');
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
    <div
      className={
        embedded
          ? "w-full text-[#EDE9DC] "
          : "min-h-screen flex flex-col items-center justify-between bg-[#181717] px-4 py-5 text-[#EDE9DC]"
      }
    >
      <div
        className={
          embedded
            ? "w-full flex flex-col animate-in fade-in duration-500 "
            : "mt-8 w-full max-w-sm flex-1 flex flex-col justify-center rounded-2xl border border-gray-800 bg-[#202020] p-5 shadow-2xl shadow-black/20 sm:p-7 animate-in fade-in duration-500"
        }
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0177db]/15 text-[#55aaff]">
          <img src="./vite.svg" alt="logo" />
        </div>
        <h2
          className={`text-2xl font-bold mb-1 tracking-tight ${themeClasses.textPrimary}`}
        >
          {authMode === "login" && "Welcome back"}
          {authMode === "register" && "Create an account"}
          {(authMode === "verify-reg" ||
            authMode === "verify-forgot" ||
            authMode === "verify-login" ||
            authMode === "verify-login-step1") &&
            "Verify your identity"}
          {authMode === "verify-2fa-backup" && "2FA Backup Required"}
          {authMode === "reset-pass" && "Reset password"}
        </h2>
        <p
          className={`text-[13px] mb-5 leading-5 ${themeClasses.textSecondary}`}
        >
          {authMode === "login" && "Sign in to continue to your notes."}
          {authMode === "register" && "Sign up to safely sync your notes."}
          {(authMode === "verify-reg" ||
            authMode === "verify-forgot" ||
            authMode === "verify-login" ||
            authMode === "verify-login-step1") &&
            "Please enter the 6-digit code we sent you."}
          {authMode === "verify-2fa-backup" &&
            "Please enter one of your 8-digit backup codes."}
          {authMode === "reset-pass" && "Enter a secure new password."}
        </p>

        {authMode === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="flex items-end gap-2">
              <div className="w-24 shrink-0">
                <label
                  className={themeClasses.inputLabel}
                  htmlFor="auth-login-country-code"
                >
                  Code
                </label>
                <select
                  id="auth-login-country-code"
                  name="countryCode"
                  value={authForm.countryCode}
                  onChange={handleAuthChange}
                  className={`cursor-pointer px-1 ${themeClasses.inputField}`}
                >
                  <option value="+91">+91</option>
                  <option value="+1">+1</option>
                  <option value="+44">+44</option>
                  <option value="+61">+61</option>
                  <option value="+971">+971</option>
                </select>
              </div>
              <div className="auth-floating-field flex-1">
                <input
                  id="auth-login-id"
                  type="text"
                  name="loginId"
                  value={authForm.loginId}
                  onChange={handleAuthChange}
                  required
                  className={`${themeClasses.inputField} auth-floating-input`}
                  placeholder=" "
                />
                <label htmlFor="auth-login-id" className="auth-floating-label">
                  Email or Mobile
                </label>
              </div>
            </div>
            <div>
              <div className="auth-floating-field relative">
                <input
                  id="auth-login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={authForm.password}
                  onChange={handleAuthChange}
                  required
                  className={`${themeClasses.inputField} auth-floating-input`}
                  placeholder=" "
                />
                <label
                  htmlFor="auth-login-password"
                  className="auth-floating-label"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400  cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="flex justify-end mt-1.5">
                <button
                  type="button"
                  onClick={handleForgotPassInit}
                  className={`text-xs font-medium cursor-pointer ${isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"}`}
                >
                  Forgot password?
                </button>
              </div>
            </div>
            <button type="submit" className={themeClasses.primaryBtn}>
              Sign in
            </button>
            {import.meta.env.DEV && onDemoLogin && (
              <button
                type="button"
                onClick={onDemoLogin}
                className={`w-full rounded-lg border py-2.5 text-sm font-medium transition-colors ${isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-gray-200 text-gray-700 hover:bg-gray-50"}`}
              >
                Continue in local demo mode
              </button>
            )}
            <div
              className={`text-center mt-4 text-xs ${themeClasses.textSecondary}`}
            >
              <span>You don't have an account? </span>
              <button
                type="button"
                onClick={() => switchAccountMode("register")}
                className={`font-semibold cursor-pointer ${isDark ? "text-white hover:text-gray-300" : "text-gray-900 hover:text-gray-500"}`}
              >
                Create account
              </button>
            </div>
          </form>
        )}

        {authMode === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <div className="auth-floating-field">
                <input
                  id="auth-name"
                  type="text"
                  name="name"
                  value={authForm.name}
                  onChange={handleAuthChange}
                  required
                  className={`${themeClasses.inputField} auth-floating-input`}
                  placeholder=" "
                />
                <label htmlFor="auth-name" className="auth-floating-label">
                  Full Name
                </label>
              </div>
            </div>
            <div>
              <div className="auth-floating-field">
                <input
                  id="auth-email"
                  type="email"
                  name="email"
                  value={authForm.email}
                  onChange={handleAuthChange}
                  required
                  className={`${themeClasses.inputField} auth-floating-input`}
                  placeholder=" "
                />
                <label htmlFor="auth-email" className="auth-floating-label">
                  Email Address
                </label>
              </div>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex-1">
                <div className="flex gap-2 items-end">
                  <div className="w-24 shrink-0">
                    <label
                      className={themeClasses.inputLabel}
                      htmlFor="auth-country-code"
                    >
                      Code
                    </label>
                    <select
                      id="auth-country-code"
                      name="countryCode"
                      value={authForm.countryCode}
                      onChange={handleAuthChange}
                      className={`cursor-pointer px-1 ${themeClasses.inputField}`}
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                      <option value="+61">+61</option>
                      <option value="+971">+971</option>
                    </select>
                  </div>
                  <div className="auth-floating-field flex-1">
                    <input
                      id="auth-phone"
                      type="tel"
                      name="phone"
                      value={authForm.phone}
                      onChange={handleAuthChange}
                      required
                      className={`${themeClasses.inputField} auth-floating-input`}
                      placeholder=" "
                    />
                    <label htmlFor="auth-phone" className="auth-floating-label">
                      Mobile No.
                    </label>
                  </div>
                </div>
              </div>
              <div className="w-full sm:w-1/3">
                <label className={themeClasses.inputLabel}>Gender</label>
                <select
                  name="gender"
                  value={authForm.gender}
                  onChange={handleAuthChange}
                  className={`cursor-pointer ${themeClasses.inputField}`}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <div className="auth-floating-field relative">
                <input
                  id="auth-register-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={authForm.password}
                  onChange={handleAuthChange}
                  required
                  minLength={8}
                  className={`${themeClasses.inputField} auth-floating-input`}
                  placeholder=" "
                />
                <label
                  htmlFor="auth-register-password"
                  className="auth-floating-label"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400  cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <div className="auth-floating-field relative">
                <input
                  id="auth-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirm"
                  value={authForm.confirm}
                  onChange={handleAuthChange}
                  required
                  minLength={8}
                  className={`${themeClasses.inputField} auth-floating-input`}
                  placeholder=" "
                />
                <label
                  htmlFor="auth-confirm-password"
                  className="auth-floating-label"
                >
                  Confirm Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400  cursor-pointer"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>
            <button type="submit" className={themeClasses.primaryBtn}>
              Create account
            </button>
            <div
              className={`text-center mt-2 text-xs ${themeClasses.textSecondary}`}
            >
              <span className="mr-1">Already have an account?</span>
              <button
                type="button"
                onClick={() => switchAccountMode("login")}
                className={`font-semibold cursor-pointer ${isDark ? "text-white hover:text-gray-300" : "text-gray-900 hover:text-gray-500"}`}
              >
                Log in
              </button>
            </div>
          </form>
        )}

        {authMode.startsWith("verify") && (
          <form onSubmit={handleVerifySubmit} className="space-y-4">
            <div>
              <label className={`text-center ${themeClasses.inputLabel}`}>
                {authMode === "verify-2fa-backup"
                  ? "8-Digit Backup Code"
                  : "6-Digit Code"}
              </label>
              <input
                type="text"
                name="code"
                value={authForm.code}
                onChange={(e) =>
                  setAuthForm({
                    ...authForm,
                    code: e.target.value.toUpperCase(),
                  })
                }
                maxLength={authMode === "verify-2fa-backup" ? 8 : 6}
                required
                className={`text-center tracking-[0.5em] font-mono py-3 text-lg ${themeClasses.inputField}`}
                placeholder={
                  authMode === "verify-2fa-backup" ? "••••••••" : "••••••"
                }
              />
            </div>
            <button type="submit" className={themeClasses.primaryBtn}>
              Verify Code
            </button>
            <div className="flex justify-between items-center mt-4">
              <button
                type="button"
                onClick={() =>
                  triggerVerificationCode(
                    authMode === "verify-login-step1"
                      ? "verify-login-step1"
                      : authMode,
                  )
                }
                disabled={
                  getCooldown(
                    authMode === "verify-login-step1"
                      ? "verify-login-step1"
                      : authMode,
                  ) > 0 || authMode === "verify-2fa-backup"
                }
                className={`text-[11px] font-medium flex items-center gap-1 cursor-pointer ${isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"} ${getCooldown(authMode === "verify-login-step1" ? "verify-login-step1" : authMode) > 0 || authMode === "verify-2fa-backup" ? "opacity-50" : ""}`}
              >
                {authMode !== "verify-2fa-backup" && (
                  <>
                    <RefreshCw
                      size={12}
                      className={
                        getCooldown(
                          authMode === "verify-login-step1"
                            ? "verify-login-step1"
                            : authMode,
                        ) > 0
                          ? "animate-spin"
                          : ""
                      }
                    />
                    {getCooldown(
                      authMode === "verify-login-step1"
                        ? "verify-login-step1"
                        : authMode,
                    ) > 0
                      ? `Wait ${getCooldown(authMode === "verify-login-step1" ? "verify-login-step1" : authMode)}s`
                      : "Resend"}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  switchAccountMode("login");
                  setTempAuthData(null);
                }}
                className={`text-[11px] font-medium cursor-pointer ${isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"}`}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {authMode === "reset-pass" && (
          <form onSubmit={handleResetPassSubmit} className="space-y-4">
            <div>
              <label className={themeClasses.inputLabel}>New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={authForm.password}
                  onChange={handleAuthChange}
                  required
                  minLength={8}
                  className={themeClasses.inputField}
                  placeholder="Min 8 chars, 1 letter, 1 number"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400  cursor-pointer"
                >
                  <EyeOff size={16} />
                </button>
              </div>
            </div>
            <div>
              <label className={themeClasses.inputLabel}>
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirm"
                  value={authForm.confirm}
                  onChange={handleAuthChange}
                  required
                  minLength={8}
                  className={themeClasses.inputField}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <Eye size={16} />
                </button>
              </div>
            </div>
            <button type="submit" className={themeClasses.primaryBtn}>
              Save Password
            </button>
          </form>
        )}
      </div>
      {!embedded && (
        <footer
          className={`w-full max-w-sm mx-auto py-5 text-center text-xs ${themeClasses.textSecondary}`}
        >
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            <RouteLink
              to="/privacy-policy"
              onNavigate={onNavigate}
              className="transition-colors hover:text-[#0177db]"
            >
              Privacy Policy
            </RouteLink>
            <RouteLink
              to="/terms-and-conditions"
              onNavigate={onNavigate}
              className="transition-colors hover:text-[#0177db]"
            >
              Terms &amp; Conditions
            </RouteLink>
            <RouteLink
              to="/support"
              onNavigate={onNavigate}
              className="transition-colors hover:text-[#0177db]"
            >
              Support
            </RouteLink>
            <RouteLink
              to="/security"
              onNavigate={onNavigate}
              className="transition-colors hover:text-[#0177db]"
            >
              Security
            </RouteLink>
          </nav>
          <p className="mt-4">
            &copy; {new Date().getFullYear()} DryPad. All rights reserved.
          </p>
        </footer>
      )}
    </div>
  );
};

export default AuthScreen;
