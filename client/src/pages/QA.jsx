  import { useState } from "react";
  import { Box, TextField, Button, Typography, Paper, List, ListItem, ListItemText } from "@mui/material";
  import API from "../api/axios";

  function QA() {
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loading, setLoading] = useState(false);

    const handleAsk = async () => {
      if (!question.trim()) return;
      setLoading(true);
      setAnswer("");
      try {
        const res = await API.post("/qa", { question });
        setAnswer(res.data.answer);
      } catch (err) {
        console.error(err);
        setAnswer("Failed to get answer.");
      } finally {
        setLoading(false);
      }
    };

    return (
      <Box display="flex" justifyContent="center" mt={5}>
        <Paper sx={{ p: 4, width: "100%", maxWidth: 600, borderRadius: 2 }}>
          <Typography variant="h4" mb={2}>
            Team Q&A
          </Typography>

          <TextField
            fullWidth
            label="Ask a question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            multiline
            rows={3}
            sx={{ mb: 2 }}
          />

          <Button variant="contained" color="primary" onClick={handleAsk} disabled={loading}>
            {loading ? "Asking..." : "Ask"}
          </Button>

          {answer && (
            <Box mt={3}>
              <Typography variant="h6">Answer:</Typography>
              <Typography>{answer}</Typography>
            </Box>
          )}
        </Paper>
      </Box>
    );
  }

  export default QA;
