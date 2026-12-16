import type { Metadata } from "next";
import "./globals.css";
import { CampusVerdictProvider } from "@/context/CampusVerdictContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Campus Verdict | Don't know where to go? Ask your campus.",
  description:
    "Discover restaurants, cafes, and hangout spots loved by students around IIIT Lucknow — powered by campus experiences and smart outing matching.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#fbf8f3] text-[#191817]">
        <CampusVerdictProvider>
          <AppShell>{children}</AppShell>
        </CampusVerdictProvider>
      </body>
    </html>
  );
}
