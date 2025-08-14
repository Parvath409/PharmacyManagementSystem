import React, { useState } from "react";
import {
  TextField, Button, Box, Typography, Alert, CircularProgress
} from "@mui/material";

const API_BASE = "http://localhost:9090/SpringBootLoginApplication/api";
const ENDPOINTS = {
  INIT: API_BASE + "/forgot-password-initiate",
  VERIFY: API_BASE + "/forgot-password-verify",
  RESET: API_BASE + "/reset-password"
};

export default function ForgotPassword({ onClose }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  
  // 1. Email -> Send OTP
  const handleSendOtp = async e => {
    e.preventDefault();
    setLoading(true); setError(""); setMessage("");
    try {
      const res = await fetch(ENDPOINTS.INIT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text);
      setMessage("OTP sent to your email.");
      setStep(2);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  // 2. OTP -> Verify
  const handleVerifyOtp = async e => {
    e.preventDefault();
    setLoading(true); setError(""); setMessage("");
    try {
      const res = await fetch(ENDPOINTS.VERIFY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp })
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text);
      setMessage("OTP verified. Please set a new password.");
      setStep(3);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  // 3. New password -> Reset
  const handleReset = async e => {
    e.preventDefault();
    setError(""); setMessage("");
    if (newPassword.length < 8) return setError("Password must be at least 8 characters");
    if (newPassword !== confirmPass) return setError("Passwords do not match");
    setLoading(true);
    try {
      const res = await fetch(ENDPOINTS.RESET, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword })
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text);
      setMessage("Password reset successful. You can now login.");
      setStep(4);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  // ---- Render Steps
  if (step === 1) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6">Forgot Password?</Typography>
        {error && <Alert severity="error">{error}</Alert>}
        {message && <Alert severity="success">{message}</Alert>}
        <form onSubmit={handleSendOtp}>
          <TextField fullWidth label="Registered Email" value={email} onChange={e => setEmail(e.target.value)} required margin="normal" />
          <Button fullWidth variant="contained" type="submit" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : "Send OTP"}
          </Button>
        </form>
        {onClose && <Button onClick={onClose} sx={{ mt: 1 }}>Back to Login</Button>}
      </Box>
    );
  }
  if (step === 2) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6">Enter OTP</Typography>
        <Alert severity="info">Check your email for a 6-digit OTP.</Alert>
        {error && <Alert severity="error">{error}</Alert>}
        {message && <Alert severity="success">{message}</Alert>}
        <form onSubmit={handleVerifyOtp}>
          <TextField fullWidth label="OTP" value={otp} onChange={e => setOtp(e.target.value)} required margin="normal" inputProps={{ maxLength: 6 }} />
          <Button fullWidth variant="contained" type="submit" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : "Verify OTP"}
          </Button>
        </form>
      </Box>
    );
  }
  if (step === 3) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6">Set New Password</Typography>
        {error && <Alert severity="error">{error}</Alert>}
        <form onSubmit={handleReset}>
          <TextField fullWidth label="New Password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required margin="normal" />
          <TextField fullWidth label="Confirm Password" type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} required margin="normal" />
          <Button fullWidth variant="contained" type="submit" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : "Reset Password"}
          </Button>
        </form>
      </Box>
    );
  }
  if (step === 4) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6">Success</Typography>
        <Alert severity="success">{message}</Alert>
        <Button fullWidth variant="outlined" onClick={onClose}>Back to Login</Button>
      </Box>
    );
  }
  return null;
}
