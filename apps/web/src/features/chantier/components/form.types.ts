import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { CreateChantierFormData } from "@/features/chantier/schemas";

export type CreateChantierFieldsProps = {
  register: UseFormRegister<CreateChantierFormData>;
  errors: FieldErrors<CreateChantierFormData>;
};
