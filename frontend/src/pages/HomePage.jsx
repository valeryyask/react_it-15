// src/pages/HomePage.jsx — СТРАНИЦА ОБЪЕКТОВ НЕДВИЖИМОСТИ (Material UI).
// Два вида (таблица MUI и карточки MUI), модальное добавление/изменение,
// валидация HTML5 + Formik с константами из сервиса и диалогом ошибок.

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Button, Snackbar, Stack, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import GridViewIcon from "@mui/icons-material/GridView";
import ViewListIcon from "@mui/icons-material/ViewList";
import {
  addProperty,
  clearPropertiesError,
  deleteMultipleProperties,
  deleteProperty,
  editProperty,
  fetchProperties,
  HIGH_PRICE_LIMIT,
} from "../store/slices/propertiesSlice";
import {
  selectDeletingPropertyIds,
  selectIsSavingProperty,
  selectProperties,
  selectPropertiesError,
  selectPropertiesOperationError,
  selectPropertiesStats,
  selectPropertiesStatus,
} from "../store/selectors";
import {
  DEFAULT_VALIDATION_RULES,
  loadValidationRules,
} from "../services/validationService";
import PropertyTable from "../components/PropertyTable";
import PropertyCard from "../components/PropertyCard";
import PropertyModal from "../components/PropertyModal";
import ValidationDialog from "../components/ValidationDialog";
import AsyncContent from "../components/AsyncContent";
import ErrorMessage from "../components/ErrorMessage";
import StatsBar from "../components/StatsBar";

export default function HomePage() {
  const dispatch = useDispatch();
  const properties = useSelector(selectProperties);
  const status = useSelector(selectPropertiesStatus);
  const error = useSelector(selectPropertiesError);
  const operationError = useSelector(selectPropertiesOperationError);
  const isSaving = useSelector(selectIsSavingProperty);
  const deletingIds = useSelector(selectDeletingPropertyIds);
  const stats = useSelector(selectPropertiesStats);

  const [view, setView] = useState("table");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [validationRules, setValidationRules] = useState(
    DEFAULT_VALIDATION_RULES,
  );
  const [rulesSource, setRulesSource] = useState("default");
  const [dialog, setDialog] = useState({
    open: false,
    title: "Проверьте введённые данные",
    errors: [],
  });
  const [snackbar, setSnackbar] = useState({ open: false, text: "" });

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProperties());
    }
  }, [status, dispatch]);

  useEffect(() => {
    let cancelled = false;
    loadValidationRules().then(({ rules, source }) => {
      if (!cancelled) {
        setValidationRules(rules);
        setRulesSource(source);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      dispatch(clearPropertiesError());
    };
  }, [dispatch]);

  const showToast = (text) => setSnackbar({ open: true, text });
  const closeToast = () => setSnackbar((prev) => ({ ...prev, open: false }));

  const showErrorDialog = (title, errors) => {
    setDialog({ open: true, title, errors });
  };

  const closeErrorDialog = () => {
    setDialog((prev) => ({ ...prev, open: false }));
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSave = async (item) => {
    try {
      if (editingItem !== null) {
        await dispatch(editProperty({ id: editingItem.id, item })).unwrap();
        showToast("Объект недвижимости обновлён");
      } else {
        await dispatch(addProperty(item)).unwrap();
        showToast("Объект недвижимости добавлен");
      }
      handleCloseModal();
    } catch (saveError) {
      const msg =
        typeof saveError === "string"
          ? saveError
          : saveError?.message || "Не удалось сохранить объект.";
      showErrorDialog("Ошибка сохранения", [{ message: msg }]);
    }
  };

  const handleDelete = async (id) => {
    try {
      await dispatch(deleteProperty(id)).unwrap();
      showToast("Объект удалён");
      if (editingItem?.id === id) {
        handleCloseModal();
      }
    } catch (deleteError) {
      const msg =
        typeof deleteError === "string"
          ? deleteError
          : deleteError?.message || "Не удалось удалить объект.";
      showErrorDialog("Ошибка удаления", [{ message: msg }]);
    }
  };

  const handleDeleteMultiple = async (ids) => {
    try {
      await dispatch(deleteMultipleProperties(ids)).unwrap();
      showToast(`Удалено объектов: ${ids.length}`);
      if (editingItem && ids.includes(editingItem.id)) {
        handleCloseModal();
      }
    } catch (deleteError) {
      const msg =
        typeof deleteError === "string"
          ? deleteError
          : deleteError?.message || "Не удалось удалить выбранные объекты.";
      showErrorDialog("Ошибка удаления", [{ message: msg }]);
    }
  };

  return (
    <section className="page">
      <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
        Объекты недвижимости
      </Typography>

      <ErrorMessage message={operationError} />

      <AsyncContent
        status={status}
        error={error}
        onRetry={() => dispatch(fetchProperties())}
      >
        <StatsBar
          items={[
            { label: "Всего объектов", value: stats.count },
            { label: "Общая площадь", value: `${stats.totalArea} м²` },
            {
              label: "Стоимость портфеля",
              value: `$${stats.totalValue.toLocaleString()}`,
            },
            {
              label: `Премиум (≥ $${HIGH_PRICE_LIMIT.toLocaleString()})`,
              value: stats.highPriceCount,
            },
          ]}
        />

        <div className="toolbar">
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="body2" color="text.secondary">
              Вид отображения:
            </Typography>
            <Button
              variant={view === "table" ? "contained" : "outlined"}
              size="small"
              startIcon={<ViewListIcon />}
              onClick={() => setView("table")}
            >
              Таблица
            </Button>
            <Button
              variant={view === "cards" ? "contained" : "outlined"}
              size="small"
              startIcon={<GridViewIcon />}
              onClick={() => setView("cards")}
            >
              Карточки
            </Button>
          </Stack>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
          >
            Добавить объект
          </Button>
        </div>

        {properties.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 3 }}>
            Список пуст — нажмите кнопку «Добавить объект».
          </Typography>
        ) : view === "table" ? (
          <PropertyTable
            properties={properties}
            propertyTypes={validationRules.propertyTypes}
            deletingIds={deletingIds}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onDeleteMultiple={handleDeleteMultiple}
          />
        ) : (
          <div className="cards-grid">
            {properties.map((item) => (
              <PropertyCard
                key={item.id}
                item={item}
                isDeleting={deletingIds.includes(item.id)}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </AsyncContent>

      <PropertyModal
        open={isModalOpen}
        initialItem={editingItem}
        existingProperties={properties}
        rules={validationRules}
        rulesSource={rulesSource}
        isSaving={isSaving}
        onSubmit={handleSave}
        onValidationError={(errors) =>
          showErrorDialog("Обнаружены ошибки в форме", errors)
        }
        onClose={handleCloseModal}
      />

      <ValidationDialog
        open={dialog.open}
        title={dialog.title}
        errors={dialog.errors}
        onClose={closeErrorDialog}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={closeToast}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert onClose={closeToast} severity="success" variant="filled">
          {snackbar.text}
        </Alert>
      </Snackbar>
    </section>
  );
}
