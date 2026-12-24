"use client";

import { useState } from "react";
import { Check, ChevronDown, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/PageHeader";
import { useOuvriers } from "@/features/ouvriers/hooks/useOuvriers";
import {
  useCreateIndemnite,
  useCreateIndemniteAffectation,
  useDeleteIndemniteAffectation,
  useIndemniteAffectations,
  useIndemnites,
  useUpdateIndemnite,
  useUpdateIndemniteAffectation,
} from "@/features/paie/indemnites.hooks";

const today = new Date().toISOString().slice(0, 10);
const controlClassName =
  "h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] focus-visible:ring-[#D86E3B]";

export function IndemnitesPage() {
  const { data: indemnites, isLoading: loadingIndemnites } = useIndemnites();
  const { data: affectations, isLoading: loadingAffectations } =
    useIndemniteAffectations();
  const { data: ouvriers } = useOuvriers();
  const createIndemnite = useCreateIndemnite();
  const updateIndemnite = useUpdateIndemnite();
  const createAffectation = useCreateIndemniteAffectation();
  const deleteAffectation = useDeleteIndemniteAffectation();
  const updateAffectation = useUpdateIndemniteAffectation();
  const [libelle, setLibelle] = useState("");
  const [montant, setMontant] = useState("");
  const [regle, setRegle] = useState("");
  const [userId, setUserId] = useState("");
  const [indemniteId, setIndemniteId] = useState("");
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);
  const [quantite, setQuantite] = useState("1");
  const [note, setNote] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLibelle, setEditingLibelle] = useState("");
  const [editingMontant, setEditingMontant] = useState("");
  const [editingRegle, setEditingRegle] = useState("");
  const [editingAffectationId, setEditingAffectationId] = useState<
    string | null
  >(null);
  const [editingDateFrom, setEditingDateFrom] = useState("");
  const [editingDateTo, setEditingDateTo] = useState("");
  const [editingQuantite, setEditingQuantite] = useState("1");
  const [editingNote, setEditingNote] = useState("");

  const startEditing = (id: string) => {
    const indemnite = indemnites?.find((item) => item.id === id);
    if (!indemnite) return;
    setEditingId(id);
    setEditingLibelle(indemnite.libelle);
    setEditingMontant(
      indemnite.montant === null ? "" : String(indemnite.montant),
    );
    setEditingRegle(indemnite.regle ?? "");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingLibelle("");
    setEditingMontant("");
    setEditingRegle("");
  };

  const saveEditing = () => {
    if (!editingId || !editingLibelle.trim()) return;
    const parsedMontant = editingMontant.trim()
      ? Number(editingMontant)
      : undefined;
    if (parsedMontant === undefined && !editingRegle.trim()) return;
    updateIndemnite.mutate(
      {
        id: editingId,
        dto: {
          libelle: editingLibelle.trim(),
          ...(parsedMontant === undefined
            ? { montant: undefined }
            : { montant: parsedMontant }),
          regle: editingRegle.trim() || undefined,
        },
      },
      { onSuccess: cancelEditing },
    );
  };

  const startEditingAffectation = (id: string) => {
    const affectation = affectations?.find((item) => item.id === id);
    if (!affectation) return;
    setEditingAffectationId(id);
    setEditingDateFrom(affectation.dateFrom.slice(0, 10));
    setEditingDateTo(affectation.dateTo.slice(0, 10));
    setEditingQuantite(String(affectation.quantite));
    setEditingNote(affectation.note ?? "");
  };

  const cancelEditingAffectation = () => {
    setEditingAffectationId(null);
    setEditingDateFrom("");
    setEditingDateTo("");
    setEditingQuantite("1");
    setEditingNote("");
  };

  const saveEditingAffectation = () => {
    if (!editingAffectationId || !editingDateFrom || !editingDateTo) return;
    updateAffectation.mutate(
      {
        id: editingAffectationId,
        dto: {
          dateFrom: editingDateFrom,
          dateTo: editingDateTo,
          quantite: Number(editingQuantite) || 1,
          note: editingNote.trim() || undefined,
        },
      },
      { onSuccess: cancelEditingAffectation },
    );
  };

  const addIndemnite = () => {
    const parsedMontant = montant.trim() ? Number(montant) : undefined;
    if (!libelle.trim() || (parsedMontant === undefined && !regle.trim()))
      return;
    createIndemnite.mutate(
      {
        libelle: libelle.trim(),
        ...(parsedMontant === undefined ? {} : { montant: parsedMontant }),
        ...(regle.trim() ? { regle: regle.trim() } : {}),
      },
      {
        onSuccess: () => {
          setLibelle("");
          setMontant("");
          setRegle("");
        },
      },
    );
  };

  const addAffectation = () => {
    if (!userId || !indemniteId || !dateFrom || !dateTo) return;
    createAffectation.mutate({
      userId,
      indemniteId,
      dateFrom,
      dateTo,
      quantite: Number(quantite) || 1,
      note: note.trim() || undefined,
    });
  };

  return (
    <main className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          eyebrow="Paramétrage paie"
          title="Indemnités"
          description="Gérez le catalogue puis affectez plusieurs indemnités aux ouvriers sur une période."
        />

        <details className="group rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg p-4 text-sm font-semibold text-[#252823] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D86E3B]">
            Catalogue des indemnités
            <ChevronDown
              aria-hidden="true"
              className="size-4 shrink-0 text-[#74766E] transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="space-y-5 px-4 pb-4">
            <div className="grid gap-3 md:grid-cols-[1.2fr_0.7fr_1.5fr_auto] md:items-end">
              <label className="text-xs font-medium text-[#41443D]">
                Libellé
                <Input
                  className={controlClassName}
                  value={libelle}
                  onChange={(event) => setLibelle(event.target.value)}
                  placeholder="Panier repas"
                />
              </label>
              <label className="text-xs font-medium text-[#41443D]">
                Montant
                <Input
                  className={controlClassName}
                  type="number"
                  min="0"
                  step="0.01"
                  value={montant}
                  onChange={(event) => setMontant(event.target.value)}
                  placeholder="12,50"
                />
              </label>
              <label className="text-xs font-medium text-[#41443D]">
                Règle de calcul
                <Input
                  className={controlClassName}
                  value={regle}
                  onChange={(event) => setRegle(event.target.value)}
                  placeholder="Selon convention collective"
                />
              </label>
              <Button
                className="h-11 rounded-[4px] bg-[#D86E3B] font-semibold text-[#FFFEFA] hover:bg-[#252823]"
                onClick={addIndemnite}
                disabled={createIndemnite.isPending}
              >
                Ajouter
              </Button>
            </div>
            <div className="divide-y divide-[#DEDED6] rounded-md border border-[#DEDED6]">
              {loadingIndemnites && (
                <p className="p-4 text-sm text-[#74766E]">Chargement…</p>
              )}
              {indemnites?.map((indemnite) => (
                <div
                  key={indemnite.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3"
                >
                  {editingId === indemnite.id ? (
                    <div className="grid w-full gap-2 md:grid-cols-[1.2fr_0.7fr_1.5fr_auto] md:items-end">
                      <Input
                        className={controlClassName}
                        value={editingLibelle}
                        onChange={(event) =>
                          setEditingLibelle(event.target.value)
                        }
                        aria-label="Libellé de l'indemnité"
                      />
                      <Input
                        className={controlClassName}
                        type="number"
                        min="0"
                        step="0.01"
                        value={editingMontant}
                        onChange={(event) =>
                          setEditingMontant(event.target.value)
                        }
                        aria-label="Montant de l'indemnité"
                      />
                      <Input
                        className={controlClassName}
                        value={editingRegle}
                        onChange={(event) =>
                          setEditingRegle(event.target.value)
                        }
                        aria-label="Règle de calcul"
                      />
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          className="rounded-[4px]"
                          title="Enregistrer la modification"
                          onClick={saveEditing}
                          disabled={updateIndemnite.isPending}
                        >
                          <Check className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-[4px] text-[#74766E] hover:bg-[#EAE9E3] hover:text-[#252823]"
                          title="Annuler la modification"
                          onClick={cancelEditing}
                        >
                          <X className="size-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="font-medium text-[#252823]">
                          {indemnite.libelle}
                        </p>
                        <p className="text-xs text-[#74766E]">
                          {indemnite.montant !== null
                            ? `${indemnite.montant.toFixed(2)} €`
                            : indemnite.regle}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-[4px] text-[#74766E] hover:bg-[#EAE9E3] hover:text-[#252823]"
                          title="Modifier l'indemnité"
                          onClick={() => startEditing(indemnite.id)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
                          disabled={updateIndemnite.isPending}
                          onClick={() =>
                            updateIndemnite.mutate({
                              id: indemnite.id,
                              dto: { actif: !indemnite.actif },
                            })
                          }
                        >
                          {indemnite.actif ? "Désactiver" : "Réactiver"}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </details>

        <details className="group rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg p-4 text-sm font-semibold text-[#252823] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D86E3B]">
            Affecter une indemnité
            <ChevronDown
              aria-hidden="true"
              className="size-4 shrink-0 text-[#74766E] transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="px-4 pb-4">
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-medium text-[#41443D]">
                Ouvrier
                <select
                  className={`mt-1 w-full px-3 text-sm ${controlClassName}`}
                  value={userId}
                  onChange={(event) => setUserId(event.target.value)}
                >
                  <option value="">Sélectionner</option>
                  {ouvriers?.map((ouvrier) => (
                    <option key={ouvrier.id} value={ouvrier.id}>
                      {ouvrier.lastName} {ouvrier.firstName}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-medium text-[#41443D]">
                Indemnité
                <select
                  className={`mt-1 w-full px-3 text-sm ${controlClassName}`}
                  value={indemniteId}
                  onChange={(event) => setIndemniteId(event.target.value)}
                >
                  <option value="">Sélectionner</option>
                  {indemnites
                    ?.filter((indemnite) => indemnite.actif)
                    .map((indemnite) => (
                      <option key={indemnite.id} value={indemnite.id}>
                        {indemnite.libelle}
                      </option>
                    ))}
                </select>
              </label>
              <label className="text-xs font-medium text-[#41443D]">
                Du
                <Input
                  className={controlClassName}
                  type="date"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                />
              </label>
              <label className="text-xs font-medium text-[#41443D]">
                Au
                <Input
                  className={controlClassName}
                  type="date"
                  value={dateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                />
              </label>
              <label className="text-xs font-medium text-[#41443D]">
                Quantité
                <Input
                  className={controlClassName}
                  type="number"
                  min="1"
                  step="1"
                  value={quantite}
                  onChange={(event) => setQuantite(event.target.value)}
                />
              </label>
              <label className="text-xs font-medium text-[#41443D] lg:col-span-2">
                Note
                <Input
                  className={controlClassName}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Motif ou précision"
                />
              </label>
              <div className="flex items-end">
                <Button
                  className="h-11 rounded-[4px] bg-[#D86E3B] font-semibold text-[#FFFEFA] hover:bg-[#252823]"
                  onClick={addAffectation}
                  disabled={createAffectation.isPending}
                >
                  Affecter
                </Button>
              </div>
            </div>
          </div>
        </details>

        <section className="overflow-x-auto rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-[#ECEBE5] text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#41443D]">
              <tr>
                <th className="p-3">Ouvrier</th>
                <th className="p-3">Indemnité</th>
                <th className="p-3">Période</th>
                <th className="p-3">Quantité</th>
                <th className="p-3">Traçabilité</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {loadingAffectations && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-4 text-center text-sm text-[#74766E]"
                  >
                    Chargement…
                  </td>
                </tr>
              )}
              {affectations?.map((affectation) =>
                editingAffectationId === affectation.id ? (
                  <tr
                    key={affectation.id}
                    className="border-t border-[#DEDED6]"
                  >
                    <td className="p-3 font-medium text-[#252823]">
                      {affectation.user.lastName} {affectation.user.firstName}
                    </td>
                    <td className="p-3 text-[#41443D]">
                      {affectation.indemnite.libelle}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Input
                          className={controlClassName}
                          type="date"
                          value={editingDateFrom}
                          onChange={(event) =>
                            setEditingDateFrom(event.target.value)
                          }
                        />
                        <Input
                          className={controlClassName}
                          type="date"
                          value={editingDateTo}
                          onChange={(event) =>
                            setEditingDateTo(event.target.value)
                          }
                        />
                      </div>
                    </td>
                    <td className="p-3">
                      <Input
                        className={`w-20 ${controlClassName}`}
                        type="number"
                        min="1"
                        step="1"
                        value={editingQuantite}
                        onChange={(event) =>
                          setEditingQuantite(event.target.value)
                        }
                      />
                    </td>
                    <td className="p-3">
                      <Input
                        className={controlClassName}
                        value={editingNote}
                        onChange={(event) => setEditingNote(event.target.value)}
                        placeholder="Note"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          className="rounded-[4px]"
                          title="Enregistrer la modification"
                          onClick={saveEditingAffectation}
                          disabled={updateAffectation.isPending}
                        >
                          <Check className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-[4px] text-[#74766E] hover:bg-[#EAE9E3] hover:text-[#252823]"
                          title="Annuler la modification"
                          onClick={cancelEditingAffectation}
                        >
                          <X className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr
                    key={affectation.id}
                    className="border-t border-[#DEDED6] transition-colors duration-150 hover:bg-[#F6F5F1]"
                  >
                    <td className="p-3 font-medium text-[#252823]">
                      {affectation.user.lastName} {affectation.user.firstName}
                    </td>
                    <td className="p-3 text-[#41443D]">
                      {affectation.indemnite.libelle}
                    </td>
                    <td className="p-3 text-[#41443D]">
                      {new Date(affectation.dateFrom).toLocaleDateString(
                        "fr-FR",
                      )}{" "}
                      -{" "}
                      {new Date(affectation.dateTo).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="p-3 text-right tabular-nums text-[#252823]">
                      {affectation.quantite}
                    </td>
                    <td className="p-3 text-xs text-[#74766E]">
                      {affectation.createdBy.lastName}
                      {affectation.note ? ` · ${affectation.note}` : ""}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-[4px] text-[#74766E] hover:bg-[#EAE9E3] hover:text-[#252823]"
                          title="Modifier l'affectation"
                          onClick={() =>
                            startEditingAffectation(affectation.id)
                          }
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-[4px] text-red-700 hover:bg-red-50 hover:text-red-800"
                          title="Retirer l'affectation"
                          onClick={() =>
                            deleteAffectation.mutate(affectation.id)
                          }
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}
