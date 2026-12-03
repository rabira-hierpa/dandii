"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DirectionLabels } from "@/features/console/components/direction-labels";
import { FieldError } from "@/features/console/components/field-error";
import { FlagStopFields } from "@/features/console/components/flag-stop-fields";
import { RouteColourField } from "@/features/console/components/route-colour-field";
import { RouteDetailsActions } from "@/features/console/components/route-details-actions";
import { useRouteDetailsActions } from "@/features/console/hooks/use-route-details-actions";
import { defaultsFromDetail } from "@/features/console/lib/route-details-form";
import {
  routeDetailsFormSchema,
  type RouteDetailsFormValues,
} from "@/features/console/schemas/route-details.schema";
import { ROUTE_TYPES, type RouteEditorDetail } from "@/features/console/types/console";
import { OPERATOR_CODES, OPERATOR_META } from "@/lib/operators";
import { cx } from "@/utils/cx";

interface RouteDetailsTabProps {
  readonly detail: RouteEditorDetail;
  readonly onChanged: () => void;
}

const inputClass =
  "rounded-lg border border-[#D6DCD0] bg-white px-2.5 py-2 text-[13px] font-normal text-[#1C2321] placeholder:text-[#9AA69C]";
const labelClass = "flex flex-col gap-1 text-xs font-semibold text-[#5C6B5E]";

export function RouteDetailsTab({ detail, onChanged }: RouteDetailsTabProps) {
  const form = useForm<RouteDetailsFormValues>({
    resolver: zodResolver(routeDetailsFormSchema),
    defaultValues: defaultsFromDetail(detail),
  });
  const actions = useRouteDetailsActions(detail, onChanged);
  const errors = form.formState.errors;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(actions.save)}
      className="flex flex-col gap-2.5"
    >
      {detail.operatorCreated && (
        <p className="rounded-lg bg-[#EFF6FF] px-3 py-2 text-[12px] text-[#1E40AF]">
          Created in the console. It survives a feed reload and ships in the next
          published version.
        </p>
      )}

      <label className={labelClass}>
        Short name *
        <input {...form.register("shortName")} className={inputClass} />
        <FieldError message={errors.shortName?.message} />
      </label>

      <label className={labelClass}>
        Long name
        <input {...form.register("longName")} className={inputClass} />
        <FieldError message={errors.longName?.message} />
      </label>

      <label className={labelClass}>
        Description
        <input
          {...form.register("desc")}
          placeholder="Brief route description"
          className={inputClass}
        />
        <FieldError message={errors.desc?.message} />
      </label>

      <label className={labelClass}>
        URL
        <input {...form.register("url")} placeholder="https://…" className={inputClass} />
        <FieldError message={errors.url?.message} />
      </label>

      <label className={labelClass}>
        Route type
        <select
          {...form.register("type", { valueAsNumber: true })}
          className={cx(inputClass, "cursor-pointer")}
        >
          {ROUTE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className={labelClass}>
        Operator
        <select
          {...form.register("operatorCode")}
          className={cx(inputClass, "cursor-pointer")}
        >
          <option value="">Unassigned</option>
          {OPERATOR_CODES.map((code) => (
            <option key={code} value={code}>
              {OPERATOR_META[code].name}
            </option>
          ))}
        </select>
        <span className="text-[11px] font-normal text-[#7E9182]">
          Drives agency filtering and result ranking for riders.
        </span>
      </label>

      <RouteColourField form={form} />

      <label className={labelClass}>
        Text colour
        <input {...form.register("textColor")} placeholder="FFFFFF" className={inputClass} />
        <FieldError message={errors.textColor?.message} />
      </label>

      <DirectionLabels directions={detail.directions} />
      <FlagStopFields form={form} />

      <RouteDetailsActions
        isPending={actions.isPending}
        onSave={() => void form.handleSubmit(actions.save)()}
        onDuplicate={actions.duplicate}
        onDelete={actions.remove}
      />
    </form>
  );
}
