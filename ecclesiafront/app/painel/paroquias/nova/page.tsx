import type { Metadata } from "next";
import { AdminOnly } from "../../_components/PainelShell";
import NovaParoquiaForm from "./NovaParoquiaForm";

export const metadata: Metadata = {
  title: "Nova paróquia",
};

export default function NovaParoquiaPage() {
  return (
    <AdminOnly>
      <NovaParoquiaForm />
    </AdminOnly>
  );
}
