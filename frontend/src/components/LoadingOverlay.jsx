// src/components/LoadingOverlay.jsx — ГЛОБАЛЬНОЕ ОКНО ЗАГРУЗКИ (спиннер на весь экран).

import { useSelector } from "react-redux";
import { selectIsLoading } from "../store/selectors";
import Spinner from "./Spinner";

export default function LoadingOverlay() {
  const isLoading = useSelector(selectIsLoading);

  if (!isLoading) return null;

  return (
    <div className="overlay overlay-fixed" role="status" aria-live="polite">
      <Spinner />
    </div>
  );
}
