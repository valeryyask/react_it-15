// src/components/StatsBar.jsx — сводка на MUI Paper и Typography.

import { Box, Paper, Typography } from "@mui/material";

export default function StatsBar({ items }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 1.5,
        mb: 2.5,
      }}
    >
      {items.map((item) => (
        <Paper key={item.label} variant="outlined" sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {item.label}
          </Typography>
          <Typography variant="h5" fontWeight={600}>
            {item.value}
          </Typography>
        </Paper>
      ))}
    </Box>
  );
}
