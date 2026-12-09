import { redirect } from "next/navigation";

/** Endereço antigo: o cadastro de paróquia agora fica no painel (só para a coordenação). */
export default function RegisterChurchRedirect() {
  redirect("/painel/paroquias/nova");
}
