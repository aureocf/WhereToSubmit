import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function Privacy() {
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
          <h1 className="text-3xl font-bold mb-6">Política de Privacidade</h1>
          
          <div className="prose prose-gray max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Introdução</h2>
              <p className="text-gray-700 leading-relaxed">
                A privacidade dos usuários do WhereToSubmit é de extrema importância para nós. 
                Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e protegemos 
                suas informações pessoais e dados acadêmicos.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. Informações Coletadas</h2>
              <p className="text-gray-700 leading-relaxed mb-2">
                Coletamos as seguintes informações quando você se cadastra e utiliza nossos serviços:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>Nome completo</li>
                <li>Sexo</li>
                <li>Endereço de email</li>
                <li>Data de nascimento</li>
                <li>Número de celular com DDI e DDD</li>
                <li>Profissão</li>
                <li>Instituição de afiliação</li>
                <li>Nível acadêmico</li>
                <li>Artigos científicos enviados (arquivos PDF ou DOCX)</li>
                <li>Data e hora de cadastro e atividades na plataforma</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Uso das Informações</h2>
              <p className="text-gray-700 leading-relaxed mb-2">
                Utilizamos suas informações para:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>Criar e gerenciar sua conta de usuário</li>
                <li>Processar e analisar os artigos científicos enviados</li>
                <li>Fornecer recomendações personalizadas de revistas científicas</li>
                <li>Comunicar atualizações sobre o status de suas submissões</li>
                <li>Melhorar nossos serviços e desenvolver novas funcionalidades</li>
                <li>Cumprir obrigações legais e regulatórias</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Armazenamento de Dados</h2>
              <p className="text-gray-700 leading-relaxed">
                Seus dados de cadastro são armazenados de forma segura em nosso banco de dados protegido 
                e também registrados em uma planilha Google Sheets privada, acessível exclusivamente pela 
                conta aureocf@gmail.com. Os artigos científicos enviados são armazenados em servidores 
                seguros com criptografia e controles de acesso rigorosos.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Compartilhamento de Informações</h2>
              <p className="text-gray-700 leading-relaxed mb-2">
                Não compartilhamos, vendemos ou divulgamos suas informações pessoais ou artigos científicos 
                a terceiros, exceto nas seguintes situações:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>Com seu consentimento expresso</li>
                <li>Quando exigido por lei ou ordem judicial</li>
                <li>Para proteger nossos direitos legais ou a segurança da plataforma</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Segurança dos Dados</h2>
              <p className="text-gray-700 leading-relaxed">
                Implementamos medidas técnicas e organizacionais apropriadas para proteger suas informações 
                contra acesso não autorizado, alteração, divulgação ou destruição. Isso inclui criptografia 
                de dados, controles de acesso, monitoramento de segurança e auditorias regulares.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Seus Direitos</h2>
              <p className="text-gray-700 leading-relaxed mb-2">
                Você tem os seguintes direitos em relação aos seus dados pessoais:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>Acessar suas informações pessoais armazenadas</li>
                <li>Solicitar correção de dados incorretos ou incompletos</li>
                <li>Solicitar a exclusão de sua conta e dados associados</li>
                <li>Revogar consentimentos previamente fornecidos</li>
                <li>Solicitar portabilidade de seus dados</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. Retenção de Dados</h2>
              <p className="text-gray-700 leading-relaxed">
                Mantemos suas informações pessoais pelo tempo necessário para fornecer nossos serviços 
                e cumprir obrigações legais. Você pode solicitar a exclusão de sua conta e dados a qualquer 
                momento, e processaremos sua solicitação dentro de um prazo razoável.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Cookies e Tecnologias Similares</h2>
              <p className="text-gray-700 leading-relaxed">
                Utilizamos cookies e tecnologias similares para melhorar sua experiência na plataforma, 
                manter sua sessão ativa e analisar o uso dos serviços. Você pode configurar seu navegador 
                para recusar cookies, mas isso pode afetar algumas funcionalidades da plataforma.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Alterações nesta Política</h2>
              <p className="text-gray-700 leading-relaxed">
                Podemos atualizar esta Política de Privacidade periodicamente para refletir mudanças em 
                nossas práticas ou requisitos legais. Notificaremos você sobre alterações significativas 
                através do email cadastrado ou por meio de aviso na plataforma.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">11. Contato</h2>
              <p className="text-gray-700 leading-relaxed">
                Para questões sobre esta Política de Privacidade, exercer seus direitos ou relatar 
                preocupações sobre privacidade, entre em contato através do email aureocf@gmail.com.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">12. Conformidade com a LGPD</h2>
              <p className="text-gray-700 leading-relaxed">
                Esta Política de Privacidade está em conformidade com a Lei Geral de Proteção de Dados (LGPD) 
                brasileira e outras legislações aplicáveis de proteção de dados. Estamos comprometidos em 
                proteger seus direitos e garantir o tratamento adequado de suas informações pessoais.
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
