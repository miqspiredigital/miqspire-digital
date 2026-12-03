// src/app/admin/layout.tsx
import AdminDock from "@/components/layout/AdminDock";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AdminDock />
      <div className="pb-16 md:pb-0 md:pl-16">{children}</div>
    </>
  );
}