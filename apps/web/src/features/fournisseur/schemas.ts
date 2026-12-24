import { z } from "zod";

export const FournisseurSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: z.enum(["MATERIAUX", "SOUS_TRAITANCE"]),
  companyName: z.string().nullable(),
  commercialFirstName: z.string().nullable(),
  commercialLastName: z.string().nullable(),
  commercialPhone: z.string().nullable(),
  commercialEmail: z.string().nullable(),
  domaine: z.string().nullable(),
  fonction: z.string().nullable(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  documents: z
    .array(
      z.object({
        id: z.string().uuid(),
        type: z.enum(["URSSAF", "ASSURANCE_CIVILE", "AUTRE"]),
        customType: z.string().nullable(),
        fileName: z.string(),
        uploadedAt: z.string().datetime(),
        downloadUrl: z.string().url(),
      }),
    )
    .optional(),
});

export const CreateFournisseurSchema = z
  .object({
    companyName: z.string().trim().max(160),
    commercialFirstName: z.string().trim().max(80),
    commercialLastName: z.string().trim().max(80),
    commercialPhone: z.string().trim().max(30),
    commercialEmail: z
      .string()
      .trim()
      .max(254)
      .email("Adresse email invalide")
      .or(z.literal("")),
    domaine: z.string().trim().max(100),
    fonction: z.string().trim().max(100),
    firstName: z.string().trim().max(80),
    lastName: z.string().trim().max(80),
    phone: z.string().trim().max(30),
    email: z
      .string()
      .trim()
      .max(254)
      .email("Adresse email invalide")
      .or(z.literal("")),
    type: z.enum(["MATERIAUX", "SOUS_TRAITANCE"]),
  })
  .superRefine((contact, context) => {
    const requiredFields =
      contact.type === "MATERIAUX"
        ? [
            [
              "companyName",
              contact.companyName,
              "Le nom de la société est requis",
            ],
            [
              "commercialFirstName",
              contact.commercialFirstName,
              "Le prénom du commercial est requis",
            ],
            [
              "commercialLastName",
              contact.commercialLastName,
              "Le nom du commercial est requis",
            ],
            [
              "commercialPhone",
              contact.commercialPhone,
              "Le téléphone du commercial est requis",
            ],
            ["domaine", contact.domaine, "Le domaine d’activité est requis"],
          ]
        : [
            [
              "firstName",
              contact.firstName,
              "Le prénom du sous-traitant est requis",
            ],
            [
              "lastName",
              contact.lastName,
              "Le nom du sous-traitant est requis",
            ],
            ["fonction", contact.fonction, "La fonction est requise"],
            ["phone", contact.phone, "Le téléphone est requis"],
          ];

    for (const [field, value, message] of requiredFields) {
      if (!value) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field],
          message,
        });
      }
    }
  });

export type CreateFournisseurFormInput = z.input<typeof CreateFournisseurSchema>;
export type CreateFournisseurFormData = z.output<typeof CreateFournisseurSchema>;
