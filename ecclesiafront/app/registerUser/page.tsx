import { redirect } from "next/navigation";

/** Endereço antigo: o cadastro de usuário agora fica no painel (só para a coordenação). */
export default function RegisterUserRedirect() {
  redirect("/painel/usuarios/novo");
}
