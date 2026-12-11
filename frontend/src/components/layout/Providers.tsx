"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/core/clients/auth-context";
import { I18nProvider } from "@/i18n/I18nProvider";
import TelemetryTracker from "@/components/layout/TelemetryTracker";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <I18nProvider>
        <TelemetryTracker />
        {children}
      </I18nProvider>
    </AuthProvider>
  );
}
