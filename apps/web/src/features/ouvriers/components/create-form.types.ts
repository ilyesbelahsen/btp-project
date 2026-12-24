import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { CreateOuvrierFormInput } from "@/features/ouvriers/schemas";

export type CreateOuvrierFieldsProps = {
  register: UseFormRegister<CreateOuvrierFormInput>;
  errors: FieldErrors<CreateOuvrierFormInput>;
  inDialog: boolean;
};
