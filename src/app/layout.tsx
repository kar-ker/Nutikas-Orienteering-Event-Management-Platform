import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// Leaflet global styles (required for map tiles, controls and layout)
import "leaflet/dist/leaflet.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { AppNavbar } from "@/components/navigation/AppNavbar";
import { ContestProvider } from "@/context/contests/ContestProvider";
import { UserTeamProvider } from "@/context/userTeams/UserTeamProvider";
import { UserTeamLiveProvider } from "@/context/userTeams/UserTeamLiveProvider";
import { colors } from "@/lib/styleConfig";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Orienteering Navigator",
  description: "JWT and refresh-token secured Navigation and Orienteering app for the kerkaa-express backend",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className={`min-h-full flex flex-col ${colors.background.primary} ${colors.text.primary}`}>
        <AuthProvider>
          <ContestProvider>
            <UserTeamProvider>
              <UserTeamLiveProvider>
                <AppNavbar />
                {children}
              </UserTeamLiveProvider>
            </UserTeamProvider>
          </ContestProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
