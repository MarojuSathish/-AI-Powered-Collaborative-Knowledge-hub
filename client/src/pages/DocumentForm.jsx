import { useState, useEffect } from "react";
import { Box, TextField, Button, Typography, Paper, Chip, Snackbar, Alert } from "@mui/material";
import API from "../api/axios";
import { useNavigate, useParams, useLocation } from "react-router-dom";

function DocumentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ title: "", content: "", tags: [] });
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch document if editing
  useEffect(() => {
    if (!id) return;
    API.get(`/docs/${id}`)
      .then(res => setFormData({
        title: res.data.title,
        content: res.data.content,
        tags: res.data.tags || [],
      }))
      .catch(err => setError("Failed to load document"));
  }, [id]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleAddTag = () => {
    const t = tagInput.trim();
    if (t && !formData.tags.includes(t)) {
      setFormData({ ...formData, tags: [...formData.tags, t] });
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) {
        await API.put(`/docs/${id}`, formData);
      } else {
        await API.post("/docs", formData);
      }
      // Redirect to dashboard with refresh flag
      navigate("/dashboard", { state: { refresh: true } });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to save document");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box display="flex" justifyContent="center" mt={5}>
      <Paper sx={{ p: 4, width: "100%", maxWidth: 600, borderRadius: 2 }}>
        <Typography variant="h4" mb={2}>
          {id ? "Edit Document" : "Create Document"}
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField fullWidth label="Title" name="title" value={formData.title} onChange={handleChange} sx={{ mb: 2 }} required />
          <TextField fullWidth label="Content" name="content" value={formData.content} onChange={handleChange} sx={{ mb: 2 }} multiline rows={6} required />

          {/* Tags */}
          <Box display="flex" gap={1} mb={2}>
            <TextField label="Add Tag" value={tagInput} onChange={e => setTagInput(e.target.value)} size="small" />
            <Button variant="outlined" onClick={handleAddTag}>Add</Button>
          </Box>
          <Box mb={2}>
            {formData.tags.map(tag => (
              <Chip key={tag} label={tag} onDelete={() => handleRemoveTag(tag)} sx={{ mr: 0.5, mb: 0.5 }} />
            ))}
          </Box>

          <Button type="submit" variant="contained" color="primary" fullWidth disabled={loading}>
            {loading ? (id ? "Updating..." : "Creating...") : id ? "Update Document" : "Create Document"}
          </Button>
        </form>

        
        <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError("")}>
          <Alert severity="error">{error}</Alert>
        </Snackbar>
      </Paper>
    </Box>
  );
}

export default DocumentForm;
