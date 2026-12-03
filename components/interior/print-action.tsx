"use client";
export function PrintAction() {
  return (
    <button
      type="button"
      className="wi-print-button"
      onClick={() => window.print()}
    >
      Print this page
    </button>
  );
}
