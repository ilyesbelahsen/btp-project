import {
  FOURNISSEUR_TYPE_LABELS,
  type Fournisseur,
} from "@/features/fournisseur/types";

export function FournisseurContactDetails({
  fournisseur,
  inDialog,
}: {
  fournisseur: Fournisseur;
  inDialog: boolean;
}) {
  return (
    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
      <ContactDetail
        label={fournisseur.type === "MATERIAUX" ? "Société" : "Sous-traitant"}
        value={
          fournisseur.type === "MATERIAUX"
            ? (fournisseur.companyName ?? fournisseur.name)
            : [fournisseur.lastName, fournisseur.firstName]
                .filter(Boolean)
                .join(" ") || fournisseur.name
        }
        inDialog={inDialog}
      />
      <ContactDetail
        label="Type"
        value={FOURNISSEUR_TYPE_LABELS[fournisseur.type]}
        inDialog={inDialog}
      />
      {fournisseur.type === "MATERIAUX" ? (
        <>
          <ContactDetail
            label="Prénom du commercial"
            value={fournisseur.commercialFirstName}
            inDialog={inDialog}
          />
          <ContactDetail
            label="Nom du commercial"
            value={fournisseur.commercialLastName}
            inDialog={inDialog}
          />
          <ContactDetail
            label="Téléphone du commercial"
            value={fournisseur.commercialPhone}
            inDialog={inDialog}
          />
          <ContactDetail
            label="Adresse mail du commercial"
            value={fournisseur.commercialEmail}
            inDialog={inDialog}
          />
        </>
      ) : (
        <>
          <ContactDetail
            label="Fonction"
            value={fournisseur.fonction}
            inDialog={inDialog}
          />
          <ContactDetail
            label="Téléphone"
            value={fournisseur.phone}
            inDialog={inDialog}
          />
          <ContactDetail
            label="Adresse mail"
            value={fournisseur.email}
            inDialog={inDialog}
          />
        </>
      )}
      {fournisseur.type === "MATERIAUX" && (
        <ContactDetail
          label="Domaine"
          value={fournisseur.domaine}
          inDialog={inDialog}
        />
      )}
    </dl>
  );
}

function ContactDetail({
  label,
  value,
  inDialog,
}: {
  label: string;
  value: string | null;
  inDialog: boolean;
}) {
  return (
    <div>
      <dt
        className={`text-xs font-medium ${
          inDialog ? "text-[#74766E]" : "text-stone-500"
        }`}
      >
        {label}
      </dt>
      <dd
        className={`mt-1 text-sm font-medium ${
          inDialog ? "text-[#252823]" : "text-stone-900"
        }`}
      >
        {value || "—"}
      </dd>
    </div>
  );
}
