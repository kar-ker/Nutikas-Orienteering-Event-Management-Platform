import OrganiserProvider from "@/context/organiser/OrganiserProvider";

export default function OrganiserLayout({ children }: { children: React.ReactNode }) {
  return <OrganiserProvider>{children}</OrganiserProvider>;
}