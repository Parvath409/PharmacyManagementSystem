// FeedbackFormDialog.jsx
import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
} from "@mui/material";
import FeedbackIcon from "@mui/icons-material/Feedback";

const FEEDBACK_API_URL = "http://localhost:9090/Patient-Micro-Service/feedbacks";

export default function FeedbackFormDialog({ open, onClose, userId }) {
  const [form, setForm] = useState({
    userId: userId || "",
    rating: 3,
    comment: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Reset form when popup opens
  React.useEffect(() => {
    if (open) {
      setForm({ userId: userId || "", rating: 3, comment: "" });
      setSuccess("");
      setError("");
      setLoading(false);
    }
  }, [open, userId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRatingChange = (_, value) => {
    setForm({ ...form, rating: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!form.userId.trim()) {
      setError("User ID is required");
      setLoading(false);
      return;
    }
    if (!form.comment.trim()) {
      setError("Comment cannot be empty");
      setLoading(false);
      return;
    }
    if (form.rating < 1 || form.rating > 5) {
      setError("Rating must be between 1 and 5");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(FEEDBACK_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: form.userId,
          rating: form.rating,
          comment: form.comment,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit feedback");
      }

      setSuccess("Feedback submitted successfully!");
      setForm({ userId: userId || "", rating: 3, comment: "" });
    } catch (err) {
      setError(err.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <FeedbackIcon color="primary" sx={{ mr: 1 }} fontSize="large" />
          Submit Your Feedback
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="User ID"
            name="userId"
            value={form.userId}
            onChange={handleChange}
            required
            fullWidth
            sx={{ mb: 2 }}
            disabled={Boolean(userId)} // Disable editing if userId passed from props
          />

          <Typography sx={{ mb: 1 }}>Rating</Typography>
          <Rating
            name="rating"
            value={form.rating}
            onChange={handleRatingChange}
            precision={1}
            max={5}
            sx={{ mb: 2 }}
          />

          <TextField
            label="Comment"
            name="comment"
            value={form.comment}
            onChange={handleChange}
            required
            fullWidth
            multiline
            minRows={3}
            sx={{ mb: 2 }}
          />

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button onClick={onClose} disabled={loading}>
              Close
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Feedback"}
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
