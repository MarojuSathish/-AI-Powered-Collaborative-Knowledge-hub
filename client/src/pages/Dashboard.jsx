import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Grid, CircularProgress, Snackbar, Alert } from "@mui/material";
import API from "../api/axios";
import DocCard from "../components/DocCard";
import TagFilters from "../components/TagFilters";
import ActivityFeed from "../components/ActivityFeed";

export default function Dashboard() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filterTag, setFilterTag] = useState(null);
  const [activities, setActivities] = useState([]);
  const location = useLocation();

  const fetchDocs = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/docs");
      setDocs(Array.isArray(data) ? data : data.docs || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load documents");
      setDocs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivity = async () => {
    try {
      const { data } = await API.get("/activity");
      setActivities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setActivities([]);
    }
  };

  useEffect(() => {
    fetchDocs();
    fetchActivity();
  }, []);

  useEffect(() => {
    if (location.state?.refresh) {
      fetchDocs();
    }
  }, [location.state]);

  const allTags = [...new Set(docs.flatMap(d => d.tags || []))];

  const filteredDocs = filterTag
    ? docs.filter(d => d.tags?.includes(filterTag))
    : docs;

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6">
      <div className="flex-1">
        <h2 className="text-2xl font-bold mb-4">Documents</h2>

        {/* Tag Filters */}
        {allTags.length > 0 && (
          <TagFilters
            tags={allTags}
            selectedTag={filterTag}
            onSelectTag={setFilterTag}  // matches TagFilters prop
          />
        )}

        {/* Document Cards */}
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <CircularProgress />
          </div>
        ) : filteredDocs.length > 0 ? (
          <Grid container spacing={3} columns={{ xs: 4, sm: 8, md: 12 }}>
            {filteredDocs.map((doc) => (
              <Grid key={doc._id} xs={4} sm={4} md={4}>
                <DocCard doc={doc} refreshDocs={fetchDocs} />
              </Grid>
            ))}
          </Grid>
        ) : (
          <p className="text-gray-500 mt-6">No documents found.</p>
        )}
      </div>

      {/* Activity Feed */}
      <div className="w-full lg:w-80">
        <ActivityFeed activities={activities} />
      </div>

      {/* Error Snackbar */}
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError("")}>
        <Alert severity="error">{error}</Alert>
      </Snackbar>
    </div>
  );
}
