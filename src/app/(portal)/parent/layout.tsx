import ParentLayoutClient from "./ParentLayoutClient";

export default function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ParentLayoutClient>{children}</ParentLayoutClient>;
}
