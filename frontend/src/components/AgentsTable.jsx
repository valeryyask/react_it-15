// src/components/AgentsTable.jsx — таблица риелторов на Material UI Table.
// Возможности: множественный выбор, сортировка, фильтрация, пагинация,
// выбор колонок, итоговая строка и кнопки Изменить / Удалить / Удалить выбранные.

import { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  InputAdornment,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
import ViewColumnOutlinedIcon from "@mui/icons-material/ViewColumnOutlined";

const ALL_COLUMNS = [
  { key: "id", label: "ID", align: "center", sortable: true },
  { key: "name", label: "Риелтор", align: "left", sortable: true },
  { key: "agency", label: "Агентство", align: "left", sortable: true },
  { key: "city", label: "Город", align: "left", sortable: true },
  { key: "phone", label: "Телефон", align: "left", sortable: false },
  { key: "email", label: "Email", align: "left", sortable: true },
  { key: "actions", label: "Действия", align: "center", sortable: false },
];

const DEFAULT_VISIBLE = ALL_COLUMNS.map((c) => c.key);

export default function AgentsTable({
  data,
  deletingIds = [],
  onEdit,
  onDelete,
  onDeleteMultiple,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [orderBy, setOrderBy] = useState("id");
  const [order, setOrder] = useState("asc");
  const [visibleColumns, setVisibleColumns] = useState(DEFAULT_VISIBLE);
  const [columnsAnchor, setColumnsAnchor] = useState(null);
  const [filters, setFilters] = useState({
    name: "",
    agency: "",
    city: "",
  });

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchName = String(item.name ?? "")
        .toLowerCase()
        .includes(filters.name.toLowerCase());
      const matchAgency = String(item.agency ?? "")
        .toLowerCase()
        .includes(filters.agency.toLowerCase());
      const matchCity = String(item.city ?? "")
        .toLowerCase()
        .includes(filters.city.toLowerCase());
      return matchName && matchAgency && matchCity;
    });
  }, [data, filters]);

  const sortedData = useMemo(() => {
    const dir = order === "asc" ? 1 : -1;
    return [...filteredData].sort((a, b) => {
      let cmp = 0;
      if (orderBy === "id") {
        cmp = (Number(a.id) || 0) - (Number(b.id) || 0);
      } else {
        cmp = String(a[orderBy] ?? "").localeCompare(
          String(b[orderBy] ?? ""),
          "ru",
        );
      }
      return cmp * dir;
    });
  }, [filteredData, orderBy, order]);

  const paginatedData = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedData.slice(start, start + rowsPerPage);
  }, [sortedData, page, rowsPerPage]);

  const validSelectedIds = useMemo(
    () => selectedIds.filter((id) => data.some((item) => item.id === id)),
    [selectedIds, data],
  );

  const uniqueCitiesCount = useMemo(
    () => new Set(filteredData.map((item) => item.city)).size,
    [filteredData],
  );

  const visibleIdsOnPage = paginatedData.map((item) => item.id);
  const allOnPageSelected =
    visibleIdsOnPage.length > 0 &&
    visibleIdsOnPage.every((id) => validSelectedIds.includes(id));
  const someOnPageSelected =
    visibleIdsOnPage.some((id) => validSelectedIds.includes(id)) &&
    !allOnPageSelected;

  const handleRequestSort = (columnKey) => {
    const isAsc = orderBy === columnKey && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(columnKey);
    setPage(0);
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedIds((prev) => [...new Set([...prev, ...visibleIdsOnPage])]);
    } else {
      const pageSet = new Set(visibleIdsOnPage);
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    }
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleFilterChange = (field) => (event) => {
    setFilters((prev) => ({ ...prev, [field]: event.target.value }));
    setPage(0);
  };

  const handleClearFilters = () => {
    setFilters({ name: "", agency: "", city: "" });
    setPage(0);
  };

  const toggleColumn = (key) => {
    setVisibleColumns((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== key);
      }
      return [...prev, key];
    });
  };

  const handleDeleteSelected = async () => {
    if (validSelectedIds.length === 0) return;
    await onDeleteMultiple(validSelectedIds);
    setSelectedIds([]);
  };

  const activeColumns = ALL_COLUMNS.filter((c) =>
    visibleColumns.includes(c.key),
  );

  return (
    <div className="mui-table-wrapper">
      <div className="table-filters">
        <TextField
          size="small"
          placeholder="Поиск по имени..."
          value={filters.name}
          onChange={handleFilterChange("name")}
          sx={{ width: 210 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          size="small"
          placeholder="Агентство..."
          value={filters.agency}
          onChange={handleFilterChange("agency")}
          sx={{ width: 190 }}
        />
        <TextField
          size="small"
          placeholder="Город..."
          value={filters.city}
          onChange={handleFilterChange("city")}
          sx={{ width: 165 }}
        />
        <Button variant="outlined" onClick={handleClearFilters}>
          Сбросить
        </Button>
        <Button
          variant="outlined"
          startIcon={<ViewColumnOutlinedIcon />}
          onClick={(e) => setColumnsAnchor(e.currentTarget)}
        >
          Колонки
        </Button>
        <Menu
          anchorEl={columnsAnchor}
          open={Boolean(columnsAnchor)}
          onClose={() => setColumnsAnchor(null)}
        >
          {ALL_COLUMNS.map((col) => (
            <MenuItem key={col.key} dense onClick={() => toggleColumn(col.key)}>
              <FormControlLabel
                sx={{ m: 0, pointerEvents: "none" }}
                control={
                  <Checkbox
                    size="small"
                    checked={visibleColumns.includes(col.key)}
                  />
                }
                label={col.label}
              />
            </MenuItem>
          ))}
        </Menu>
      </div>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small" sx={{ minWidth: 740 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f8fafc" }}>
              <TableCell padding="checkbox">
                <Checkbox
                  size="small"
                  checked={allOnPageSelected}
                  indeterminate={someOnPageSelected}
                  onChange={handleSelectAll}
                  inputProps={{ "aria-label": "Выбрать все строки" }}
                />
              </TableCell>
              {activeColumns.map((col) => (
                <TableCell
                  key={col.key}
                  align={col.align}
                  sx={{ fontWeight: 600, whiteSpace: "nowrap" }}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={orderBy === col.key}
                      direction={orderBy === col.key ? order : "asc"}
                      onClick={() => handleRequestSort(col.key)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={activeColumns.length + 1}
                  align="center"
                  sx={{ py: 4, color: "text.secondary" }}
                >
                  Ничего не найдено — измените фильтры или нажмите «Добавить
                  риелтора».
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((item) => {
                const isSelected = validSelectedIds.includes(item.id);
                const isDeleting = deletingIds.includes(item.id);

                return (
                  <TableRow
                    key={item.id}
                    hover
                    selected={isSelected}
                    sx={{
                      "&:nth-of-type(even)": {
                        backgroundColor: "rgba(248, 250, 252, 0.7)",
                      },
                    }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={isSelected}
                        onChange={() => handleToggleRow(item.id)}
                      />
                    </TableCell>
                    {visibleColumns.includes("id") && (
                      <TableCell align="center">{item.id}</TableCell>
                    )}
                    {visibleColumns.includes("name") && (
                      <TableCell>{item.name}</TableCell>
                    )}
                    {visibleColumns.includes("agency") && (
                      <TableCell>{item.agency}</TableCell>
                    )}
                    {visibleColumns.includes("city") && (
                      <TableCell>{item.city}</TableCell>
                    )}
                    {visibleColumns.includes("phone") && (
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {item.phone}
                      </TableCell>
                    )}
                    {visibleColumns.includes("email") && (
                      <TableCell>{item.email}</TableCell>
                    )}
                    {visibleColumns.includes("actions") && (
                      <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                        <Stack
                          direction="row"
                          spacing={0.5}
                          justifyContent="center"
                        >
                          <Button
                            size="small"
                            startIcon={<EditOutlinedIcon fontSize="small" />}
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
                                <DeleteOutlineIcon fontSize="small" />
                              )
                            }
                            onClick={() => onDelete(item.id)}
                          >
                            Удалить
                          </Button>
                        </Stack>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={sortedData.length}
          page={page}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[5, 10, 20, 50]}
          labelRowsPerPage="Строк на странице:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} из ${count}`
          }
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>

      <Divider sx={{ my: 1.5 }} />

      <div className="table-summary">
        <Typography variant="body2" fontWeight={600}>
          Итого риелторов: {filteredData.length} &nbsp;|&nbsp; Городов:{" "}
          {uniqueCitiesCount}
        </Typography>

        {validSelectedIds.length > 0 && (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="body2">
              Выбрано: {validSelectedIds.length}
            </Typography>
            <Button
              variant="contained"
              color="error"
              size="small"
              startIcon={<DeleteOutlineIcon />}
              onClick={handleDeleteSelected}
            >
              Удалить выбранные
            </Button>
          </Stack>
        )}
      </div>
    </div>
  );
}
