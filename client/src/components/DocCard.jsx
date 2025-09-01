import { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import API from "../api/axios";

export default function DocCard({ doc, refreshDocs }) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState("");

  //fetch doc history
  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      setHistory(doc.versions || []);
      setHistoryOpen(true);
    } catch (err) {
      console.error("History fetch failed:", err);
      setError("Failed to load history");
    } finally {
      setLoadingHistory(false);
    }
  };

  //summarize doc
  const summarizeDoc = async () => {
    try {
      await API.put(`/docs/${doc._id}`, { content: doc.content });
      refreshDocs();
    } catch (err) {
      console.error("Summarize failed:", err);
      setError("Failed to summarize document");
    }
  };

  //generate tags
  const generateTags = async () => {
    try {
      await API.put(`/docs/${doc._id}`, { content: doc.content });
      refreshDocs();
    } catch (err) {
      console.error("Generate tags failed:", err);
      setError("Failed to generate tags");
    }
  };

  return (
    <>
      <Card className="shadow-lg rounded-2xl">
        <CardContent>
          <Typography variant="h6">{doc.title}</Typography>
          <Typography variant="body2" className="text-gray-600 mb-2">
            {doc.summary || doc.content.substring(0, 100) + "..."}
          </Typography>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-3">
            {doc.tags?.map((tag, idx) => (
              <Chip key={idx} label={tag} size="small" />
            ))}
          </div>

          <Typography variant="caption" className="block text-gray-500">
            By {doc.createdBy?.name || "Unknown"} on{" "}
            {new Date(doc.createdAt).toLocaleDateString()}
          </Typography>

          {/* Actions */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outlined" size="small" onClick={summarizeDoc}>
              Summarize
            </Button>
            <Button variant="outlined" size="small" onClick={generateTags}>
              Generate Tags
            </Button>
            <Button variant="outlined" size="small" onClick={fetchHistory}>
              History
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* History Modal */}
      <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Document History</DialogTitle>
        <DialogContent>
          {loadingHistory ? (
            <div className="flex justify-center items-center h-40">
              <CircularProgress />
            </div>
          ) : history.length > 0 ? (
            history.map((v, idx) => (
              <div key={idx} className="border-b py-2">
                <p>
                  <b>Edited:</b>{" "}
                  {new Date(v.updatedAt || v.timestamp).toLocaleString()}
                </p>
                <p>{v.content}</p>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No versions available.</p>
          )}
        </DialogContent>
      </Dialog>

      {/* Error Snackbar */}
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError("")}>
        <Alert severity="error">{error}</Alert>
      </Snackbar>
    </>
  );
}
