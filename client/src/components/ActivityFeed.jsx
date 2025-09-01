
import {
  List,
  ListItem,
  ListItemText,
  Typography,
  Paper,
  Divider,
} from "@mui/material";

const ActivityFeed = ({ activities }) => {
  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
        height: "100%",
        maxHeight: 400,
        overflowY: "auto",
        borderRadius: 2,
      }}
    >
      <Typography variant="h6" gutterBottom>
        Team Activity
      </Typography>
      <Divider sx={{ mb: 1 }} />
      <List dense>
        {activities && activities.length > 0 ? (
          activities.map((activity, index) => (
            <ListItem key={index}>
              <ListItemText
                primary={`${activity.userName || "Someone"} edited "${activity.docTitle}"`}
                secondary={new Date(activity.timestamp).toLocaleString()}
              />
            </ListItem>
          ))
        ) : (
          <Typography variant="body2" color="textSecondary">
            No recent activity
          </Typography>
        )}
      </List>
    </Paper>
  );
};

export default ActivityFeed;
