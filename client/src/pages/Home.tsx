import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RegisterForm } from "@/components/RegisterForm";
import { LoginForm } from "@/components/LoginForm";
import { FileSearch, Users, Upload, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [, setLocation] = useLocation();

  const handleRegisterSuccess = () => {
    setShowRegister(false);
    // Don't open login dialog - user needs to verify email first
  };

  const handleLoginSuccess = () => {
    setShowLogin(false);
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold text-blue-600">WhereToSubmit</h1>
            <p className="text-xs text-gray-600 mt-0.5">por Dr. Aureo do Carmo Filho</p>
          </div>
          <div className="flex items-center justify-center space-x-4 w-full md:w-auto">
            <Button variant="ghost" onClick={() => setShowLogin(true)}>
              Login
            </Button>
            <Button onClick={() => setShowRegister(true)}>
              Cadastrar
            </Button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-5xl font-bold text-gray-900 leading-tight">
              Encontre a revista científica ideal para seu artigo
            </h2>
            <p className="text-sm text-gray-500 italic mt-2">
              feito pelo Dr. Aureo do Carmo Filho
            </p>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mt-4">
              Plataforma gratuita para pesquisadores e estudantes enviarem artigos científicos e receberem recomendações personalizadas de revistas acadêmicas.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" onClick={() => setShowRegister(true)} className="text-lg px-8 py-6">
              Começar agora
            </Button>
            <Button size="lg" variant="outline" onClick={() => setShowLogin(true)} className="text-lg px-8 py-6">
              Já tenho conta
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Cadastro Simples</h3>
              <p className="text-gray-600 text-sm">
                Crie sua conta em minutos com validação segura e comece a enviar seus artigos científicos.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-green-100 rounded-full">
                  <Upload className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Entrada de Texto</h3>
              <p className="text-gray-600 text-sm">
                Cole o texto do seu artigo (título, abstract, palavras-chave) de forma rápida e segura.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-purple-100 rounded-full">
                  <FileSearch className="h-8 w-8 text-purple-600" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Recomendações</h3>
              <p className="text-gray-600 text-sm">
                Receba sugestões de revistas científicas adequadas ao seu trabalho acadêmico.
              </p>
            </div>
          </div>

          {/* How it works */}
          <div className="mt-16 bg-white p-8 rounded-lg shadow-sm border border-gray-100">
            <h3 className="text-2xl font-bold mb-8">Como funciona</h3>
            <div className="grid md:grid-cols-3 gap-6 text-left">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    1
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Cadastre-se</h4>
                  <p className="text-sm text-gray-600">
                    Preencha seus dados acadêmicos e crie sua conta gratuita
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    2
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Envie seu artigo</h4>
                  <p className="text-sm text-gray-600">
                    Cole o texto do seu artigo (título, abstract, palavras-chave)
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                    3
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Receba recomendações</h4>
                  <p className="text-sm text-gray-600">
                    Aguarde a análise e receba sugestões de revistas adequadas
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>100% Gratuito</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Dados Seguros</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Privacidade Garantida</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-gray-600">
          <p>
            <a href="/termos" className="hover:underline" target="_blank">
              Termos de Uso
            </a>
            {" | "}
            <a href="/privacidade" className="hover:underline" target="_blank">
              Política de Privacidade
            </a>
          </p>
          <p className="mt-2">© 2026 WhereToSubmit - Aureo do Carmo Filho - Todos os direitos reservados.</p>
        </div>
      </footer>

      {/* Register Dialog */}
      <Dialog open={showRegister} onOpenChange={setShowRegister}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Criar conta</DialogTitle>
            <DialogDescription>
              Preencha seus dados para criar sua conta no WhereToSubmit
            </DialogDescription>
          </DialogHeader>
          <RegisterForm onSuccess={handleRegisterSuccess} />
        </DialogContent>
      </Dialog>

      {/* Login Dialog */}
      <Dialog open={showLogin} onOpenChange={setShowLogin}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Entrar</DialogTitle>
            <DialogDescription>
              Entre com seu email e senha para acessar sua conta
            </DialogDescription>
          </DialogHeader>
          <LoginForm onSuccess={handleLoginSuccess} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
