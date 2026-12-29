// src/components/AgentsTable.jsx — таблица риелторов на готовом @mui/x-data-grid.

import { useMemo, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import {
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

const EMPTY_SELECTION = { type: "include", ids: new Set() };

function getSelectedIds(model, rows) {
  if (!model) return [];
  if (model.type === "exclude") {
    return rows.map((row) => row.id).filter((id) => !model.ids.has(id));
  }
  return rows.map((row) => row.id).filter((id) => model.ids.has(id));
}

export default function AgentsTable({
  data,
  deletingIds = [],
  onEdit,
  onDelete,
  onDeleteMultiple,
}) {
  const [selectionModel, setSelectionModel] = useState(EMPTY_SELECTION);

  const selectedIds = useMemo(
    () => getSelectedIds(selectionModel, data),
    [selectionModel, data],
  );

  const citiesCount = useMemo(
    () => new Set(data.map((item) => item.city)).size,
    [data],
  );

  const columns = useMemo(
    () => [
      { field: "id", headerName: "ID", width: 70, align: "center", headerAlign: "center" },
      { field: "name", headerName: "Риелтор", flex: 1, minWidth: 160 },
      { field: "agency", headerName: "Агентство", flex: 1, minWidth: 160 },
      { field: "city", headerName: "Город", width: 140 },
      { field: "phone", headerName: "Телефон", width: 170, sortable: false },
      { field: "email", headerName: "Email", flex: 1, minWidth: 190 },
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
        rows={data}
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
          Итого риелторов: {data.length} | Городов: {citiesCount}
        </Typography>

        {selectedIds.length > 0 && (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="body2">
              Выбрано: {selectedIds.length}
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
