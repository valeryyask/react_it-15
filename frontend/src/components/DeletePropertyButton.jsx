// src/components/DeletePropertyButton.jsx — удаление объекта недвижимости со спиннером.

import { useDispatch, useSelector } from "react-redux";
import { deleteProperty } from "../store/slices/propertiesSlice";
import { selectIsPropertyDeleting } from "../store/selectors";
import DeleteButton from "./DeleteButton";

export default function DeletePropertyButton({ id }) {
  const dispatch = useDispatch();
  const loading = useSelector((state) => selectIsPropertyDeleting(state, id));

  return (
    <DeleteButton loading={loading} onClick={() => dispatch(deleteProperty(id))} />
  );
}
