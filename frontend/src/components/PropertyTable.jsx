// src/components/PropertyTable.jsx — таблица недвижимости на Material UI Table.
// Возможности: множественный выбор, сортировка, фильтрация, пагинация,
// выбор колонок, итоговая строка и кнопки Изменить / Удалить / Удалить выбранные.

import { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  Chip,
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
import { HIGH_PRICE_LIMIT } from "../store/slices/propertiesSlice";

const ALL_COLUMNS = [
  { key: "id", label: "ID", align: "center", sortable: true },
  { key: "title", label: "Название", align: "left", sortable: true },
  { key: "type", label: "Тип", align: "left", sortable: true },
  { key: "location", label: "Локация", align: "left", sortable: true },
  { key: "area", label: "Площадь", align: "right", sortable: true },
  { key: "price", label: "Цена", align: "right", sortable: true },
  {
    key: "createdAt",
    label: "Дата добавления",
    align: "left",
    sortable: true,
  },
  { key: "actions", label: "Действия", align: "center", sortable: false },
];

const DEFAULT_VISIBLE = ALL_COLUMNS.map((c) => c.key);

export default function PropertyTable({
  properties,
  propertyTypes = [],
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
    title: "",
    type: "",
    location: "",
    minPrice: "",
    maxPrice: "",
  });

  const filteredData = useMemo(() => {
    return properties.filter((item) => {
      const matchTitle = String(item.title ?? "")
        .toLowerCase()
        .includes(filters.title.toLowerCase());
      const matchType = filters.type ? item.type === filters.type : true;
      const matchLocation = String(item.location ?? "")
        .toLowerCase()
        .includes(filters.location.toLowerCase());
      const price = Number(item.price) || 0;
      const matchMin =
        filters.minPrice !== "" ? price >= Number(filters.minPrice) : true;
      const matchMax =
        filters.maxPrice !== "" ? price <= Number(filters.maxPrice) : true;
      return matchTitle && matchType && matchLocation && matchMin && matchMax;
    });
  }, [properties, filters]);

  const sortedData = useMemo(() => {
    const dir = order === "asc" ? 1 : -1;
    return [...filteredData].sort((a, b) => {
      let cmp = 0;
      if (orderBy === "id" || orderBy === "area" || orderBy === "price") {
        cmp = (Number(a[orderBy]) || 0) - (Number(b[orderBy]) || 0);
      } else if (orderBy === "createdAt") {
        cmp = new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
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

  const totalArea = useMemo(
    () => filteredData.reduce((sum, item) => sum + (Number(item.area) || 0), 0),
    [filteredData],
  );

  const totalPrice = useMemo(
    () =>
      filteredData.reduce((sum, item) => sum + (Number(item.price) || 0), 0),
    [filteredData],
  );

  const validSelectedIds = useMemo(
    () =>
      selectedIds.filter((id) => properties.some((item) => item.id === id)),
    [selectedIds, properties],
  );

  const selectedTotalPrice = useMemo(() => {
    const set = new Set(validSelectedIds);
    return properties.reduce(
      (sum, item) => (set.has(item.id) ? sum + Number(item.price) : sum),
      0,
    );
  }, [validSelectedIds, properties]);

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
    setFilters({
      title: "",
      type: "",
      location: "",
      minPrice: "",
      maxPrice: "",
    });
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
          placeholder="Поиск по названию..."
          value={filters.title}
          onChange={handleFilterChange("title")}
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
          select
          size="small"
          label="Тип"
          value={filters.type}
          onChange={handleFilterChange("type")}
          sx={{ width: 165 }}
          slotProps={{
            select: { native: true },
            inputLabel: { shrink: true },
          }}
        >
          <option value="">Все типы</option>
          {propertyTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </TextField>
        <TextField
          size="small"
          placeholder="Локация..."
          value={filters.location}
          onChange={handleFilterChange("location")}
          sx={{ width: 175 }}
        />
        <TextField
          size="small"
          type="number"
          placeholder="Цена от ($)"
          value={filters.minPrice}
          onChange={handleFilterChange("minPrice")}
          sx={{ width: 130 }}
        />
        <TextField
          size="small"
          type="number"
          placeholder="Цена до ($)"
          value={filters.maxPrice}
          onChange={handleFilterChange("maxPrice")}
          sx={{ width: 130 }}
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
        <Table size="small" sx={{ minWidth: 760 }}>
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
                  объект».
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((item) => {
                const isSelected = validSelectedIds.includes(item.id);
                const isDeleting = deletingIds.includes(item.id);
                const isPremium = Number(item.price) >= HIGH_PRICE_LIMIT;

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
                    {visibleColumns.includes("title") && (
                      <TableCell>{item.title}</TableCell>
                    )}
                    {visibleColumns.includes("type") && (
                      <TableCell>
                        <Chip
                          label={item.type}
                          size="small"
                          color={isPremium ? "warning" : "primary"}
                          variant="outlined"
                        />
                      </TableCell>
                    )}
                    {visibleColumns.includes("location") && (
                      <TableCell>{item.location}</TableCell>
                    )}
                    {visibleColumns.includes("area") && (
                      <TableCell align="right">{item.area} м²</TableCell>
                    )}
                    {visibleColumns.includes("price") && (
                      <TableCell align="right">
                        ${Number(item.price).toLocaleString()}
                      </TableCell>
                    )}
                    {visibleColumns.includes("createdAt") && (
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString("ru-RU")
                          : "—"}
                      </TableCell>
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
          Итого объектов: {filteredData.length} &nbsp;|&nbsp; Площадь:{" "}
          {totalArea} м² &nbsp;|&nbsp; Сумма: ${totalPrice.toLocaleString()}
        </Typography>

        {validSelectedIds.length > 0 && (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="body2">
              Выбрано: {validSelectedIds.length} (на $
              {selectedTotalPrice.toLocaleString()})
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
