import { z } from "zod";

export const FournisseurDocumentUploadSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["URSSAF", "ASSURANCE_CIVILE", "AUTRE"]),
  customType: z.string().nullable(),
  fileName: z.string(),
  uploadedAt: z.string().datetime(),
});

const FournisseurDocumentFileSchema = z
  .instanceof(File, { message: "Sélectionnez un document" })
  .refine(
    (file) =>
      ["application/pdf", "image/jpeg", "image/png"].includes(file.type),
    "Le document doit être un PDF, JPG ou PNG",
  )
  .refine(
    (file) => file.size <= 10 * 1024 * 1024,
    "Le fichier ne doit pas dépasser 10 Mo",
  );

function validateCustomDocumentType(
  type: "URSSAF" | "ASSURANCE_CIVILE" | "AUTRE",
  customType: string | undefined,
  context: z.RefinementCtx,
) {
  if (type === "AUTRE" && !customType) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["customType"],
      message: "Précisez le type de document",
    });
  }
}

export const CreateFournisseurDocumentSchema = z
  .object({
    type: z.enum(["URSSAF", "ASSURANCE_CIVILE", "AUTRE"]),
    customType: z.string().trim().max(100).optional(),
    file: FournisseurDocumentFileSchema,
  })
  .superRefine(({ type, customType }, context) =>
    validateCustomDocumentType(type, customType, context),
  );

export type CreateFournisseurDocumentFormData = z.infer<
  typeof CreateFournisseurDocumentSchema
>;

export const UpdateFournisseurDocumentSchema = z
  .object({
    type: z.enum(["URSSAF", "ASSURANCE_CIVILE", "AUTRE"]),
    customType: z.string().trim().max(100).optional(),
    file: FournisseurDocumentFileSchema.optional(),
  })
  .superRefine(({ type, customType }, context) =>
    validateCustomDocumentType(type, customType, context),
  );

export type UpdateFournisseurDocumentFormData = z.infer<
  typeof UpdateFournisseurDocumentSchema
>;
