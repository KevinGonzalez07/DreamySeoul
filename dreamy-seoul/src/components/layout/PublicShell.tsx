import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { SiteSettingsProvider } from "@/components/layout/SiteSettingsProvider";
import { getSiteSettings } from "@/lib/queries/settings";

export default async function PublicShell({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <SiteSettingsProvider settings={settings}>
      <Navbar />
      <main>{children}</main>
      <Footer settings={settings} />
    </SiteSettingsProvider>
  );
}