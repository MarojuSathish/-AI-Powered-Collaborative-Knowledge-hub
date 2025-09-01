import { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Chip,
  Stack,
  IconButton,
} from "@mui/material";
import { Delete, Edit } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  //get logged-in user & token
  const { user, token } = useSelector((state) => state.auth);

  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await API.get(`/search?q=${encodeURIComponent(query)}`);
      setResults(res.data);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/docs/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`, //attach token
        },
      });

      //remove deleted doc from state
      setResults((prev) => prev.filter((doc) => doc._id !== id));
    } catch (err) {
      console.error("Delete failed", err.response?.data || err.message);
    }
  };

  const handleEdit = (id) => {
    navigate(`/docs/edit/${id}`);
  };

  return (
    <Box display="flex" justifyContent="center" mt={5}>
      <Paper sx={{ p: 4, width: "100%", maxWidth: 700, borderRadius: 2 }}>
        <Typography variant="h4" mb={2}>
          Search Documents
        </Typography>

        <Box display="flex" gap={1} mb={2}>
          <TextField
            fullWidth
            label="Search query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </Button>
        </Box>

        {results.length === 0 && !loading && (
          <Typography variant="body2" color="textSecondary">
            No results found.
          </Typography>
        )}

        <List>
          {results.map((doc) => (
            <ListItem
              key={doc._id}
              alignItems="flex-start"
              sx={{ mb: 1 }}
              secondaryAction={
                (user?.role === "admin" || user?._id === doc.owner) && (
                  <Box>
                    <IconButton
                      onClick={() => handleEdit(doc._id)}
                      color="primary"
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(doc._id)}
                      color="error"
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                )
              }
            >
              <ListItemText
                primary={doc.title}
                secondary={
                  <Box>
                    <Typography component="div" variant="body2" sx={{ mb: 0.5 }}>
                      {doc.summary}
                    </Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {Array.isArray(doc.tags) &&
                        doc.tags.map((tag) => (
                          <Chip key={tag} label={tag} size="small" />
                        ))}
                    </Stack>
                  </Box>
                }
                secondaryTypographyProps={{ component: "div" }}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
}

export default Search;
