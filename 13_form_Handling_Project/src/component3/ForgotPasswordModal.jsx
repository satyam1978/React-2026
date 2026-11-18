// src/components/ForgotPasswordModal.jsx
import React, { useState } from "react";
import { X, ArrowLeft, Mail, Lock, KeyRound } from "lucide-react";

const ForgotPasswordModal = ({
  isOpen,
  onClose,
  apiCall,
  showAlert,
  getCooldown,
  startCooldown,
  themeClasses,
  isDark,
}) => {
  const [step, setStep] = useState(1); // 1: Identifier input, 2: Code & New Password verification
  const [identifier, setIdentifier] = useState(""); // Email or Phone Number
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const cooldown = getCooldown("forgot-password-otp");

  // Step 1: Request OTP / Verification Code
  const handleSendCode = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      showAlert("Please enter your registered email or phone number.");
      return;
    }

    setLoading(true);
    const res = await apiCall("request_password_reset", { identifier });
    setLoading(false);

    if (res.success) {
      startCooldown("forgot-password-otp");
      showAlert(res.message || "Verification code sent successfully!");
      setStep(2);
    } else {
      showAlert(
        res.error ||
          "Failed to send verification code. Please check your details.",
      );
    }
  };

  // Step 2: Verify OTP & Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      showAlert("Please enter the verification code.");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      showAlert("Password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showAlert("Passwords do not match.");
      return;
    }

    setLoading(true);
    const res = await apiCall("reset_password", {
      identifier,
      code: otpCode,
      newPassword,
    });
    setLoading(false);

    if (res.success) {
      showAlert("Password reset successfully! You can now log in.");
      handleClose();
    } else {
      showAlert(res.error || "Invalid verification code or request failed.");
    }
  };

  const handleClose = () => {
    setStep(1);
    setIdentifier("");
    setOtpCode("");
    setNewPassword("");
    setConfirmPassword("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[110] p-4 animate-in fade-in duration-200">
      <div
        className={`${themeClasses.modalBg} w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border p-6 relative`}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6 border-b pb-4 border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2">
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`${themeClasses.textSecondary} hover:${themeClasses.textPrimary} mr-1 cursor-pointer`}
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <h2 className={`text-lg font-bold ${themeClasses.textPrimary}`}>
              {step === 1 ? "Forgot Password" : "Reset Password"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className={`${themeClasses.textSecondary} hover:${themeClasses.textPrimary} cursor-pointer`}
          >
            <X size={20} />
          </button>
        </div>

        {/* STEP 1: Enter Email / Phone Number */}
        {step === 1 && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <p className={`text-xs ${themeClasses.textSecondary}`}>
              Enter your registered email address or phone number. We will send
              you a verification code to reset your password.
            </p>

            <div>
              <label className={themeClasses.inputLabel}>
                Email or Phone Number
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  required
                  placeholder="e.g. user@example.com or +1234567890"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className={themeClasses.inputField}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || cooldown > 0}
              className={`${themeClasses.primaryBtn} mt-2 flex justify-center items-center gap-2 disabled:opacity-50`}
            >
              {loading
                ? "Sending..."
                : cooldown > 0
                  ? `Resend code in ${cooldown}s`
                  : "Send Verification Code"}
            </button>
          </form>
        )}

        {/* STEP 2: Enter OTP Code & Set New Password */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className={`text-xs ${themeClasses.textSecondary}`}>
              Enter the verification code sent to{" "}
              <strong className={themeClasses.textPrimary}>{identifier}</strong>{" "}
              and set your new password.
            </p>

            <div>
              <label className={themeClasses.inputLabel}>
                Verification Code
              </label>
              <input
                type="text"
                required
                placeholder="Enter verification code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className={themeClasses.inputField}
              />
            </div>

            <div>
              <label className={themeClasses.inputLabel}>New Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={themeClasses.inputField}
              />
            </div>

            <div>
              <label className={themeClasses.inputLabel}>
                Confirm New Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={themeClasses.inputField}
              />
            </div>

            <div className="flex justify-between items-center text-xs mt-1">
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={handleSendCode}
                className="text-[#0177db] hover:underline disabled:opacity-50 cursor-pointer"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend Code"}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`${themeClasses.primaryBtn} mt-2 flex justify-center items-center gap-2`}
            >
              {loading ? "Updating Password..." : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
