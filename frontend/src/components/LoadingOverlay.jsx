// src/components/LoadingOverlay.jsx — глобальный индикатор загрузки на MUI Backdrop.

import { useSelector } from "react-redux";
import { Backdrop, CircularProgress } from "@mui/material";
import { selectIsLoading } from "../store/selectors";

export default function LoadingOverlay() {
  const isLoading = useSelector(selectIsLoading);

  return (
    <Backdrop
      open={isLoading}
      sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.modal + 100 }}
    >
      <CircularProgress color="inherit" />
    </Backdrop>
  );
}
