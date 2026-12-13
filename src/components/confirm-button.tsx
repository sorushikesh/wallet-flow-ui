"use client";

import { useState } from "react";

// A button that asks once more before it acts, for anything that sends money.
export function ConfirmButton({
  label,
  question,
  onConfirm,
  disabled,
  testId,
}: {
  label: string;
  question: string;
  onConfirm: () => void;
  disabled?: boolean;
  testId: string;
}) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button
        onClick={() => setAsking(true)}
        disabled={disabled}
        data-testid={testId}
        className="btn btn-primary"
      >
        {label}
      </button>
    );
  }
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-medium">{question}</span>
      <button
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
        disabled={disabled}
        data-testid={`${testId}-confirm`}
        className="btn-sm btn-primary"
      >
        Confirm
      </button>
      <button
        onClick={() => setAsking(false)}
        data-testid={`${testId}-cancel`}
        className="btn-sm btn-secondary"
      >
        Cancel
      </button>
    </div>
  );
}
