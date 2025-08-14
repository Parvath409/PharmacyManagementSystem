// import React, { useState } from "react";
// import {
//   Box, TextField, Button, MenuItem, Typography, Alert, Rating
// } from "@mui/material";
// import FeedbackIcon from '@mui/icons-material/Feedback';

// const FEEDBACK_API_URL = "http://localhost:9090/Patient-Micro-Service/feedbacks";

// export default function UserAddFeedbackForm() {
//   const [form, setForm] = useState({
//     userId: "",
//     rating: 3,
//     comment: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [success, setSuccess] = useState("");
//   const [error, setError] = useState("");

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleRatingChange = (_, value) => {
//     setForm({ ...form, rating: value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setSuccess("");
//     setLoading(true);

//     // Validate rating and comment
//     if (!form.comment.trim()) {
//       setError("Comment cannot be empty");
//       setLoading(false);
//       return;
//     }
//     if (form.rating < 1 || form.rating > 5) {
//       setError("Rating must be between 1 and 5");
//       setLoading(false);
//       return;
//     }

//     try {
//       const response = await fetch(FEEDBACK_API_URL, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           userId: form.userId,
//           rating: form.rating,
//           comment: form.comment,
//           // createdAt will be set at backend if not provided
//         }),
//       });
//       if (!response.ok) {
//         throw new Error("Failed to submit feedback");
//       }
//       setSuccess("Feedback submitted successfully!");
//       setForm({ userId: "", rating: 3, comment: "" });
//     } catch (err) {
//       setError(err.message || "Submission failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Box
//       sx={{ maxWidth: 420, mx: "auto", mt: 5, p: 3, boxShadow: 3, borderRadius: 2 }}
//       component="form"
//       onSubmit={handleSubmit}
//     >
//       <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
//         <FeedbackIcon color="primary" sx={{ mr: 1 }} fontSize="large" />
//         <Typography variant="h6">Submit Your Feedback</Typography>
//       </Box>

//       <TextField
//         label="User ID"
//         name="userId"
//         value={form.userId}
//         onChange={handleChange}
//         required
//         fullWidth
//         sx={{ mb: 2 }}
//       />

//       <Typography sx={{ mb: 1 }}>Rating</Typography>
//       <Rating
//         name="rating"
//         value={form.rating}
//         onChange={handleRatingChange}
//         precision={1}
//         max={5}
//         sx={{ mb: 2 }}
//       />

//       <TextField
//         label="Comment"
//         name="comment"
//         value={form.comment}
//         onChange={handleChange}
//         required
//         fullWidth
//         multiline
//         minRows={2}
//         sx={{ mb: 2 }}
//       />

//       {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
//       {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

//       <Button
//         type="submit"
//         variant="contained"
//         color="primary"
//         disabled={loading}
//         fullWidth
//       >
//         {loading ? "Submitting..." : "Submit Feedback"}
//       </Button>
//     </Box>
//   );
// }
// UserAddFeedbackForm.propTypes = {
//   userId: PropTypes.string.isRequired,
// };