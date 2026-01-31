import { useAuth } from "@/_core/hooks/useAuth";
import { ArticleUpload } from "@/components/ArticleUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FileText, LogOut, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();

  const { data: latestArticle, isLoading: articleLoading } = trpc.articles.getLatest.useQuery(
    undefined,
    {
      enabled: !!user,
    }
  );

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600">WhereToSubmit</h1>
          <Button onClick={handleLogout} variant="ghost" size="sm">
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          {/* Welcome Card */}
          <Card>
            <CardHeader>
              <CardTitle>Bem-vindo, {user.name || user.email}!</CardTitle>
              <CardDescription>
                Gerencie seus artigos científicos e receba recomendações de revistas
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Article Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Status do Artigo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {articleLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                </div>
              ) : latestArticle ? (
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Arquivo:</span> {latestArticle.fileName}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Enviado em:</span>{" "}
                    {format(new Date(latestArticle.uploadedAt), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", {
                      locale: ptBR,
                    })}
                  </p>
                  <p className="text-sm text-green-600 font-medium mt-4">
                    ✅ Artigo recebido com sucesso. Em breve você receberá recomendações.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-500 py-4">
                  Nenhum artigo enviado ainda.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Upload Card */}
          <Card>
            <CardHeader>
              <CardTitle>Enviar Novo Artigo</CardTitle>
              <CardDescription>
                Faça upload do seu artigo científico em formato PDF ou DOCX
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ArticleUpload />
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>
            <a href="/termos" className="hover:underline" target="_blank">
              Termos de Uso
            </a>
            {" | "}
            <a href="/privacidade" className="hover:underline" target="_blank">
              Política de Privacidade
            </a>
          </p>
          <p className="mt-2">© 2026 WhereToSubmit. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
