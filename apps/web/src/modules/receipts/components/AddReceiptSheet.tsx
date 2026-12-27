"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createReceiptSchema, formatMoney, parseReceiptText, todayIso, type CreateReceiptInput } from "@repo/shared";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button, DateTimePicker, Field, Input, Modal, Textarea } from "@repo/ui";

interface AddReceiptSheetProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: CreateReceiptInput) => void;
  submitting?: boolean;
  /** Error to show under the form (e.g. "nenhum item com preço"). */
  error?: string | null;
}

const EMPTY: CreateReceiptInput = { store: "", purchasedAt: "", text: "" };

/** Paste a receipt, see the items we understood right away, then save. A bottom sheet on mobile, a side panel on desktop. */
export function AddReceiptSheet({ open, onClose, onSubmit, submitting = false, error = null }: AddReceiptSheetProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getFieldState,
    reset,
    formState: { errors },
  } = useForm<CreateReceiptInput>({ resolver: zodResolver(createReceiptSchema), defaultValues: EMPTY, mode: "onChange" });

  const text = watch("text");
  const parsed = useMemo(() => parseReceiptText(text ?? ""), [text]);

  // Fill the store and the date from the pasted text while the user hasn't typed them.
  useEffect(() => {
    if (parsed.store && !getFieldState("store").isDirty) setValue("store", parsed.store, { shouldValidate: true });
    if (parsed.purchasedAt && !getFieldState("purchasedAt").isDirty) setValue("purchasedAt", parsed.purchasedAt, { shouldValidate: true });
  }, [parsed.store, parsed.purchasedAt, getFieldState, setValue]);

  useEffect(() => {
    if (!open) reset(EMPTY);
  }, [open, reset]);

  const canSubmit = parsed.items.length > 0 && !submitting;

  return (
    <Modal
      open={open}
      onClose={onClose}
      placement="sheet"
      size="md"
      title="Adicionar recibo"
      subtitle="Cole o texto da compra: o app acha os itens e o último dia de cada um."
      footer={
        <div className="flex w-full justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="add-receipt-form" loading={submitting} disabled={!canSubmit}>
            Salvar recibo
          </Button>
        </div>
      }
    >
      <form id="add-receipt-form" className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Texto do recibo" error={errors.text?.message}>
          <Textarea rows={7} placeholder={"Centauro\n20/12/2026\nTênis Nike Pegasus 41   599,90\nMeia esportiva   39,80"} invalid={!!errors.text} {...register("text")} />
        </Field>

        <div aria-live="polite" className="rounded-lg border border-border bg-surface p-3 text-sm">
          {parsed.items.length === 0 ? (
            <p className="text-muted-foreground">Nenhum item encontrado ainda — cada linha de item deve terminar com o valor (ex.: 39,90).</p>
          ) : (
            <>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                {parsed.items.length} {parsed.items.length === 1 ? "item encontrado" : "itens encontrados"}
              </p>
              <ul className="flex flex-col gap-1">
                {parsed.items.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="flex justify-between gap-3">
                    <span className="truncate text-foreground">{item.name}</span>
                    <span className="shrink-0 font-mono tabular-nums text-muted-foreground">{formatMoney(item.priceCents)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Loja" error={errors.store?.message}>
            <Input placeholder="Ex.: Amazon" invalid={!!errors.store} {...register("store")} />
          </Field>
          <Field label="Data da compra" error={errors.purchasedAt?.message}>
            <Controller
              control={control}
              name="purchasedAt"
              render={({ field }) => (
                <DateTimePicker
                  aria-label="Data da compra"
                  withTime={false}
                  max={todayIso()}
                  value={field.value}
                  onChange={(value, state) => {
                    // `incomplete`/`invalid` come back as "" and must NOT count as an empty-but-OK date.
                    field.onChange(state === "incomplete" || state === "invalid" ? "" : value);
                  }}
                />
              )}
            />
          </Field>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-negative">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
