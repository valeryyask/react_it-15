// src/components/PropertyCard.jsx — карточка объекта недвижимости на Material UI Card.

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
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { HIGH_PRICE_LIMIT } from "../store/slices/propertiesSlice";

export default function PropertyCard({ item, onEdit, onDelete, isDeleting }) {
  const isPremium = Number(item.price) >= HIGH_PRICE_LIMIT;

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
            {item.title}
          </Typography>
          <Chip
            label={item.type}
            size="small"
            color={isPremium ? "warning" : "primary"}
            variant="outlined"
          />
        </Stack>

        <Stack
          direction="row"
          spacing={0.5}
          alignItems="center"
          sx={{ color: "text.secondary", mb: 1.5 }}
        >
          <LocationOnOutlinedIcon fontSize="small" />
          <Typography variant="body2">{item.location}</Typography>
        </Stack>

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="baseline"
          sx={{ mb: item.description ? 1 : 0 }}
        >
          <Typography variant="h6" fontWeight={700}>
            ${Number(item.price).toLocaleString()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {item.area} м²
          </Typography>
        </Stack>

        {item.description ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {item.description}
          </Typography>
        ) : null}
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
