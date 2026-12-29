// src/components/PropertyTable.jsx — таблица недвижимости на готовом @mui/x-data-grid.

import { useMemo, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { PREMIUM_PRICE_THRESHOLD, PROPERTY_TYPES } from "../validation/schemas";

const EMPTY_SELECTION = { type: "include", ids: new Set() };

function getSelectedIds(model, rows) {
  if (!model) return [];
  if (model.type === "exclude") {
    return rows.map((row) => row.id).filter((id) => !model.ids.has(id));
  }
  return rows.map((row) => row.id).filter((id) => model.ids.has(id));
}

export default function PropertyTable({
  properties,
  deletingIds = [],
  onEdit,
  onDelete,
  onDeleteMultiple,
}) {
  const [selectionModel, setSelectionModel] = useState(EMPTY_SELECTION);

  const selectedIds = useMemo(
    () => getSelectedIds(selectionModel, properties),
    [selectionModel, properties],
  );

  const totals = useMemo(() => {
    const selectedSet = new Set(selectedIds);
    return properties.reduce(
      (acc, item) => {
        const area = Number(item.area) || 0;
        const price = Number(item.price) || 0;
        acc.area += area;
        acc.price += price;
        if (selectedSet.has(item.id)) acc.selectedPrice += price;
        return acc;
      },
      { area: 0, price: 0, selectedPrice: 0 },
    );
  }, [properties, selectedIds]);

  const columns = useMemo(
    () => [
      { field: "id", headerName: "ID", width: 70, align: "center", headerAlign: "center" },
      { field: "title", headerName: "Название", flex: 1, minWidth: 170 },
      {
        field: "type",
        headerName: "Тип",
        width: 145,
        type: "singleSelect",
        valueOptions: PROPERTY_TYPES,
        renderCell: (params) => (
          <Chip
            label={params.value}
            size="small"
            color={
              Number(params.row.price) >= PREMIUM_PRICE_THRESHOLD
                ? "warning"
                : "primary"
            }
            variant="outlined"
          />
        ),
      },
      { field: "location", headerName: "Локация", flex: 1, minWidth: 180 },
      {
        field: "area",
        headerName: "Площадь",
        type: "number",
        width: 110,
        valueFormatter: (value) => `${value} м²`,
      },
      {
        field: "price",
        headerName: "Цена",
        type: "number",
        width: 130,
        valueFormatter: (value) => `$${Number(value).toLocaleString()}`,
      },
      {
        field: "createdAt",
        headerName: "Добавлен",
        width: 120,
        valueGetter: (value) => (value ? new Date(value) : null),
        valueFormatter: (value) =>
          value ? value.toLocaleDateString("ru-RU") : "—",
      },
      {
        field: "actions",
        headerName: "Действия",
        width: 210,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: "center",
        headerAlign: "center",
        renderCell: (params) => {
          const isDeleting = deletingIds.includes(params.row.id);
          return (
            <Stack direction="row" spacing={0.5} alignItems="center" height="100%">
              <Button
                size="small"
                startIcon={<EditOutlinedIcon fontSize="small" />}
                onClick={() => onEdit(params.row)}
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
                    <DeleteOutlinedIcon fontSize="small" />
                  )
                }
                onClick={() => onDelete(params.row.id)}
              >
                Удалить
              </Button>
            </Stack>
          );
        },
      },
    ],
    [deletingIds, onEdit, onDelete],
  );

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    await onDeleteMultiple(selectedIds);
    setSelectionModel(EMPTY_SELECTION);
  };

  return (
    <Box>
      <DataGrid
        rows={properties}
        columns={columns}
        checkboxSelection
        disableRowSelectionOnClick
        showToolbar
        rowSelectionModel={selectionModel}
        onRowSelectionModelChange={setSelectionModel}
        pageSizeOptions={[5, 10, 20, 50]}
        initialState={{
          pagination: { paginationModel: { pageSize: 5, page: 0 } },
        }}
        autoHeight
        sx={{ bgcolor: "background.paper" }}
      />

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
        sx={{ mt: 1.5 }}
      >
        <Typography variant="body2" fontWeight={600}>
          Итого объектов: {properties.length} | Площадь: {totals.area} м² |
          Сумма: ${totals.price.toLocaleString()}
        </Typography>

        {selectedIds.length > 0 && (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="body2">
              Выбрано: {selectedIds.length} (на $
              {totals.selectedPrice.toLocaleString()})
            </Typography>
            <Button
              variant="contained"
              color="error"
              size="small"
              startIcon={<DeleteOutlinedIcon />}
              onClick={handleDeleteSelected}
            >
              Удалить выбранные
            </Button>
          </Stack>
        )}
      </Stack>
    </Box>
  );
}
