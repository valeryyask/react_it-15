// src/components/AgentCard.jsx — карточка риелтора на Material UI Card.

import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";

export default function AgentCard({ item, onEdit, onDelete, isDeleting }) {
  return (
    <Card
      variant="outlined"
      sx={{ height: "100%", display: "flex", flexDirection: "column" }}
    >
      <CardContent sx={{ flex: 1 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          spacing={1}
          sx={{ mb: 1 }}
        >
          <Typography variant="subtitle1" fontWeight={600} lineHeight={1.3}>
            <Box component="span" sx={{ color: "text.secondary", mr: 0.75 }}>
              #{item.id}
            </Box>
            {item.name}
          </Typography>
          <Chip label={item.city} size="small" color="info" variant="outlined" />
        </Stack>

        <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
          {item.agency}
        </Typography>

        <Stack spacing={0.5} sx={{ color: "text.secondary" }}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <PhoneOutlinedIcon fontSize="small" />
            <Typography variant="body2">{item.phone}</Typography>
          </Stack>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <MailOutlineIcon fontSize="small" />
            <Typography variant="body2" noWrap>
              {item.email}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>

      <Divider />
      <CardActions sx={{ justifyContent: "space-between", px: 1.5 }}>
        <Button
          size="small"
          startIcon={<EditOutlinedIcon />}
          onClick={() => onEdit(item)}
        >
          Изменить
        </Button>
        <Button
          size="small"
          color="error"
          disabled={isDeleting}
          startIcon={
            isDeleting ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <DeleteOutlineIcon />
            )
          }
          onClick={() => onDelete(item.id)}
        >
          Удалить
        </Button>
      </CardActions>
    </Card>
  );
}
