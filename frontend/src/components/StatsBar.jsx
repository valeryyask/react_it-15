// src/components/StatsBar.jsx — сводка в виде карточек Material UI Paper.

import { Paper, Typography } from "@mui/material";

export default function StatsBar({ items }) {
  return (
    <div className="stats">
      {items.map((item) => (
        <Paper
          key={item.label}
          variant="outlined"
          sx={{ p: 2, backgroundColor: "#f8fafc" }}
        >
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {item.label}
          </Typography>
          <Typography variant="h5" fontWeight={600} color="text.primary">
            {item.value}
          </Typography>
        </Paper>
      ))}
    </div>
  );
}
