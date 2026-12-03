"use client";

import { createContext, useContext } from "react";
import { siteConfig } from "@/lib/site-config";
import type { SiteSettings } from "@/types";

const defaults: SiteSettings = {
  whatsapp_number: siteConfig.whatsappNumber,
  instagram_handle: siteConfig.instagramHandle,
  facebook_url: null,
  contact_email: null,
  store_tagline: null,
};

const SettingsContext = createContext<SiteSettings>(defaults);

export function SiteSettingsProvider({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: React.ReactNode;
}) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SettingsContext);
}