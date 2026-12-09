import type { Metadata } from "next";
import { AdminOnly } from "../../_components/PainelShell";
import NovoUsuarioForm from "./NovoUsuarioForm";

export const metadata: Metadata = {
  title: "Novo usuário",
};

export default function NovoUsuarioPage() {
  return (
    <AdminOnly>
      <NovoUsuarioForm />
    </AdminOnly>
  );
}
