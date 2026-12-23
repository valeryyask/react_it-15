// src/pages/AgentsPage.jsx — СТРАНИЦА РИЕЛТОРОВ (Material UI).
// Список загружается реальным fetch с JSONPlaceholder.
// Два вида (таблица MUI и карточки MUI), модальное добавление/изменение и валидация.

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Alert, Button, Snackbar, Stack, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import GridViewIcon from "@mui/icons-material/GridView";
import ViewListIcon from "@mui/icons-material/ViewList";
import {
  addAgent,
  clearAgentsError,
  deleteAgent,
  deleteMultipleAgents,
  editAgent,
  fetchAgents,
} from "../store/slices/agentsSlice";
import {
  selectAgents,
  selectAgentsError,
  selectAgentsOperationError,
  selectAgentsStats,
  selectAgentsStatus,
  selectDeletingAgentIds,
  selectIsSavingAgent,
} from "../store/selectors";
import {
  DEFAULT_VALIDATION_RULES,
  loadValidationRules,
} from "../services/validationService";
import AsyncContent from "../components/AsyncContent";
import ErrorMessage from "../components/ErrorMessage";
import StatsBar from "../components/StatsBar";
import AgentsTable from "../components/AgentsTable";
import AgentCard from "../components/AgentCard";
import AgentModal from "../components/AgentModal";
import ValidationDialog from "../components/ValidationDialog";

export default function AgentsPage() {
  const dispatch = useDispatch();
  const agents = useSelector(selectAgents);
  const status = useSelector(selectAgentsStatus);
  const error = useSelector(selectAgentsError);
  const operationError = useSelector(selectAgentsOperationError);
  const isSaving = useSelector(selectIsSavingAgent);
  const deletingIds = useSelector(selectDeletingAgentIds);
  const stats = useSelector(selectAgentsStats);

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
      dispatch(fetchAgents());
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
      dispatch(clearAgentsError());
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
        await dispatch(editAgent({ id: editingItem.id, item })).unwrap();
        showToast("Данные риелтора обновлены");
      } else {
        await dispatch(addAgent(item)).unwrap();
        showToast("Риелтор добавлен");
      }
      handleCloseModal();
    } catch (saveError) {
      const msg =
        typeof saveError === "string"
          ? saveError
          : saveError?.message || "Не удалось сохранить данные риелтора.";
      showErrorDialog("Ошибка сохранения", [{ message: msg }]);
    }
  };

  const handleDelete = async (id) => {
    try {
      await dispatch(deleteAgent(id)).unwrap();
      showToast("Риелтор удалён");
      if (editingItem?.id === id) {
        handleCloseModal();
      }
    } catch (deleteError) {
      const msg =
        typeof deleteError === "string"
          ? deleteError
          : deleteError?.message || "Не удалось удалить риелтора.";
      showErrorDialog("Ошибка удаления", [{ message: msg }]);
    }
  };

  const handleDeleteMultiple = async (ids) => {
    try {
      await dispatch(deleteMultipleAgents(ids)).unwrap();
      showToast(`Удалено риелторов: ${ids.length}`);
      if (editingItem && ids.includes(editingItem.id)) {
        handleCloseModal();
      }
    } catch (deleteError) {
      const msg =
        typeof deleteError === "string"
          ? deleteError
          : deleteError?.message || "Не удалось удалить выбранных риелторов.";
      showErrorDialog("Ошибка удаления", [{ message: msg }]);
    }
  };

  return (
    <section className="page">
      <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
        Риелторы
      </Typography>

      <ErrorMessage message={operationError} />

      <AsyncContent
        status={status}
        error={error}
        onRetry={() => dispatch(fetchAgents())}
      >
        <StatsBar
          items={[
            { label: "Всего риелторов", value: stats.count },
            { label: "Городов", value: stats.cities },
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
            Добавить риелтора
          </Button>
        </div>

        {agents.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 3 }}>
            Список пуст — нажмите кнопку «Добавить риелтора».
          </Typography>
        ) : view === "table" ? (
          <AgentsTable
            data={agents}
            deletingIds={deletingIds}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onDeleteMultiple={handleDeleteMultiple}
          />
        ) : (
          <div className="cards-grid">
            {agents.map((item) => (
              <AgentCard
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

      <AgentModal
        open={isModalOpen}
        initialItem={editingItem}
        existingAgents={agents}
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
