// src/components/DeleteAgentButton.jsx — удаление риелтора со спиннером.

import { useDispatch, useSelector } from "react-redux";
import { deleteAgent } from "../store/slices/agentsSlice";
import { selectIsAgentDeleting } from "../store/selectors";
import DeleteButton from "./DeleteButton";

export default function DeleteAgentButton({ id }) {
  const dispatch = useDispatch();
  const loading = useSelector((state) => selectIsAgentDeleting(state, id));

  return (
    <DeleteButton loading={loading} onClick={() => dispatch(deleteAgent(id))} />
  );
}
