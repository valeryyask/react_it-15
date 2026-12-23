// src/components/AsyncContent.jsx — обёртка для асинхронной загрузки данных.

import { Button } from "@mui/material";
import ErrorMessage from "./ErrorMessage";
import LoadingBlock from "./LoadingBlock";

export default function AsyncContent({ status, error, onRetry, children }) {
  if (status === "failed") {
    return (
      <div>
        <ErrorMessage message={error} />
        {onRetry && (
          <Button variant="outlined" onClick={onRetry}>
            Повторить загрузку
          </Button>
        )}
      </div>
    );
  }

  if (status !== "succeeded") {
    return <LoadingBlock loading />;
  }

  return <>{children}</>;
}
