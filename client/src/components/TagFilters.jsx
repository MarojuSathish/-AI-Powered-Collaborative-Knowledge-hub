
import { Chip, Box } from "@mui/material";


const TagFilters = ({ tags, selectedTag, onSelectTag }) => {
  if (!tags || tags.length === 0) return null;

  return (
    <Box sx={{ mb: 2, display: "flex", flexWrap: "wrap", gap: 1 }}>
      <Chip
        label="All"
        clickable
        color={selectedTag === null ? "primary" : "default"}
        onClick={() => onSelectTag(null)}
      />
      {tags.map((tag) => (
        <Chip
          key={tag}
          label={tag}
          clickable
          color={selectedTag === tag ? "primary" : "default"}
          onClick={() => onSelectTag(tag)}
        />
      ))}
    </Box>
  );
};

export default TagFilters;
