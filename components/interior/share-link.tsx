"use client";
import { useState } from "react";
import { LinkSimple } from "@phosphor-icons/react";
import { absoluteUrl } from "@/lib/seo/site";

export function ShareLink({
  path,
  label = "Copy project link",
}: {
  path: string;
  label?: string;
}) {
  const [message, setMessage] = useState("");
  return (
    <span className="wi-share">
      <a
        href={absoluteUrl(path)}
        onClick={async (event) => {
          if (
            !navigator.clipboard ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          event.preventDefault();
          try {
            await navigator.clipboard.writeText(absoluteUrl(path));
            setMessage("Link copied");
          } catch {
            setMessage("Copy this link from the address below");
          }
        }}
      >
        <LinkSimple aria-hidden="true" size={18} />
        <span>{label}</span>
      </a>
      <span role="status">{message}</span>
      {message.startsWith("Copy this") && (
        <input
          aria-label="Project link"
          readOnly
          value={absoluteUrl(path)}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </span>
  );
}
