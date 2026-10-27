"use client";

import { useState } from "react";

interface RouteDetailsActionsProps {
  isPending: boolean;
  onSave: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

const dangerButton =
  "cursor-pointer rounded-lg border border-[#FCA5A5] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#B91C1C] disabled:opacity-50";

export function RouteDetailsActions({
  isPending,
  onSave,
  onDuplicate,
  onDelete,
}: Readonly<RouteDetailsActionsProps>) {
  // Only this row reads it, and it should not survive leaving the tab.
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-[#EEF1EA] pt-3">
      <button
        type="button"
        onClick={onSave}
        disabled={isPending}
        className="cursor-pointer rounded-lg bg-[#1C2321] px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#2C3531] disabled:opacity-50"
      >
        {isPending ? "Saving…" : "Save changes"}
      </button>
      <button
        type="button"
        onClick={onDuplicate}
        disabled={isPending}
        className="cursor-pointer rounded-lg border border-[#D6DCD0] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#3D4A3F] hover:bg-[#F8FAF6] disabled:opacity-50"
      >
        Duplicate
      </button>
      {confirmingDelete ? (
        <span className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDelete}
            disabled={isPending}
            className={`${dangerButton} bg-[#FEF2F2] hover:bg-[#FEE2E2]`}
          >
            {isPending ? "Deleting…" : "Really delete"}
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(false)}
            className="cursor-pointer text-[12.5px] font-medium text-[#5C6B5E] hover:underline"
          >
            Cancel
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          disabled={isPending}
          className={`${dangerButton} bg-white hover:bg-[#FEF2F2]`}
        >
          Delete
        </button>
      )}
    </div>
  );
}
