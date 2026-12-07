"use client";

import { useLanguage } from "@/components/i18n/LanguageProvider";

type Role = "user" | "agent" | "progress" | "response" | "output";

/** Shared, text-labelled conversation roles; color is never the only distinction. */
export function ConversationLabel({ role }: { role: Role }) {
  const { t } = useLanguage();
  return (
    <span className="aleyon-role" data-role={role}>
      {t(`conversation.${role}`)}
    </span>
  );
}
