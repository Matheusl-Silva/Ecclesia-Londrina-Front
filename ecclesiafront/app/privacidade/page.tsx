import Footer from "@/components/Footer";
import Header from "@/components/Header";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "Como o Ecclesia Londrina trata dados pessoais.",
};

export default function PrivacidadePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">Ecclesia Londrina</p>
        <h1 className="mt-1 font-serif text-4xl font-medium text-primary sm:text-5xl">Privacidade</h1>
        <p className="mt-2 text-sm text-muted-foreground">Atualizado em dezembro de 2026.</p>

        <div className="mt-8 space-y-8 text-base leading-relaxed text-foreground">
          <section>
            <h2 className="font-serif text-2xl font-medium text-primary">Para quem consulta os horários</h2>
            <p className="mt-2">
              O site público não pede cadastro e não coleta dados de quem visita. Não usamos cookies de
              rastreamento nem ferramentas de publicidade. Os horários, endereços e telefones mostrados são
              das paróquias, informados por elas.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-primary">Para as secretarias e a coordenação</h2>
            <p className="mt-2">
              O painel guarda o nome e o e-mail de quem tem acesso, além da senha em formato protegido
              (criptografada), apenas para permitir o login e saber quem cuida de cada paróquia. Esses dados
              não aparecem no site e não são repassados a ninguém.
            </p>
            <p className="mt-3">
              Ao entrar, o navegador guarda um código de acesso temporário no próprio aparelho. Ele é apagado
              quando você toca em “Sair”.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-primary">Seus direitos</h2>
            <p className="mt-2">
              Quem tem acesso ao painel pode pedir a qualquer momento para ver, corrigir ou apagar os próprios
              dados, como prevê a Lei Geral de Proteção de Dados (Lei 13.709/2018).
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-medium text-primary">Contato</h2>
            <p className="mt-2">
              Coordenação do Ecclesia Londrina: [A PREENCHER].
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
