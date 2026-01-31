import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function Terms() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => setLocation("/")} size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-3xl font-bold mb-6">Termos de Uso</h1>
          
          <div className="prose prose-gray max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Aceitação dos Termos</h2>
              <p className="text-gray-700 leading-relaxed">
                Ao acessar e utilizar a plataforma WhereToSubmit, você concorda com os presentes Termos de Uso. 
                Caso não concorde com qualquer parte destes termos, você não deve utilizar nossos serviços.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. Descrição do Serviço</h2>
              <p className="text-gray-700 leading-relaxed">
                O WhereToSubmit é uma plataforma gratuita que permite a pesquisadores e estudantes de todas as áreas 
                enviarem artigos científicos para análise e receberem recomendações de revistas científicas adequadas 
                para submissão de seus trabalhos acadêmicos.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Cadastro e Conta de Usuário</h2>
              <p className="text-gray-700 leading-relaxed mb-2">
                Para utilizar nossos serviços, você deve:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>Fornecer informações verdadeiras, precisas e completas durante o cadastro</li>
                <li>Manter suas credenciais de acesso seguras e confidenciais</li>
                <li>Notificar imediatamente sobre qualquer uso não autorizado de sua conta</li>
                <li>Ser responsável por todas as atividades realizadas em sua conta</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Uso Aceitável</h2>
              <p className="text-gray-700 leading-relaxed mb-2">
                Você concorda em utilizar a plataforma apenas para fins legítimos e acadêmicos. É proibido:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>Enviar conteúdo ilegal, ofensivo, difamatório ou que viole direitos de terceiros</li>
                <li>Utilizar a plataforma para fins comerciais não autorizados</li>
                <li>Tentar acessar áreas restritas do sistema ou comprometer sua segurança</li>
                <li>Enviar arquivos contendo vírus, malware ou código malicioso</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Propriedade Intelectual</h2>
              <p className="text-gray-700 leading-relaxed">
                Você mantém todos os direitos sobre os artigos científicos que enviar à plataforma. 
                Ao fazer upload de um artigo, você concede ao WhereToSubmit uma licença limitada para 
                analisar o conteúdo com o único propósito de fornecer recomendações de revistas científicas.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Privacidade e Proteção de Dados</h2>
              <p className="text-gray-700 leading-relaxed">
                Seus dados pessoais e artigos científicos são tratados com total confidencialidade, 
                conforme descrito em nossa Política de Privacidade. Não compartilhamos, vendemos ou 
                divulgamos suas informações sem seu consentimento expresso.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Limitação de Responsabilidade</h2>
              <p className="text-gray-700 leading-relaxed">
                O WhereToSubmit fornece recomendações baseadas em análise automatizada e não garante 
                a aceitação de artigos pelas revistas sugeridas. A decisão final de submissão e os 
                resultados do processo editorial são de responsabilidade exclusiva do usuário e das 
                revistas científicas.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. Modificações dos Termos</h2>
              <p className="text-gray-700 leading-relaxed">
                Reservamo-nos o direito de modificar estes Termos de Uso a qualquer momento. 
                As alterações entrarão em vigor imediatamente após sua publicação na plataforma. 
                O uso continuado dos serviços após as modificações constitui aceitação dos novos termos.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Rescisão</h2>
              <p className="text-gray-700 leading-relaxed">
                Podemos suspender ou encerrar sua conta a qualquer momento, sem aviso prévio, 
                caso você viole estes Termos de Uso ou por qualquer outro motivo que consideremos apropriado.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Contato</h2>
              <p className="text-gray-700 leading-relaxed">
                Para questões relacionadas a estes Termos de Uso, entre em contato através do email 
                aureocf@gmail.com.
              </p>
            </section>

            <div className="mt-8 pt-6 border-t">
              <p className="text-sm text-gray-500">
                Última atualização: 31 de janeiro de 2026
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
