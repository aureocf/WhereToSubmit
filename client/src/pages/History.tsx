import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FileText, LogOut, Loader2, ArrowLeft, Calendar, CheckCircle, Clock, Search } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function History() {
  const { user, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "title">("date");

  const { data: articles, isLoading: articlesLoading } = trpc.articles.getAll.useQuery(
    undefined,
    {
      enabled: !!user,
    }
  );

  const { data: recommendationsData, isLoading: recsLoading } = trpc.articles.getRecommendations.useQuery(
    { articleId: selectedArticleId || 0 },
    {
      enabled: !!selectedArticleId,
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

  const academicLevelLabels = {
    undergraduate: "Graduação",
    masters: "Mestrado",
    doctorate: "Doutorado",
    postdoctorate: "Pós-Doutorado",
  };

  // Filter and sort articles
  const filteredArticles = useMemo(() => {
    if (!articles) return [];

    let filtered = articles;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((article) =>
        (article.title || article.fileName)?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((article) => {
        if (statusFilter === "analyzed") return article.analyzed;
        if (statusFilter === "pending") return !article.analyzed;
        return true;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date":
          return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
        case "title":
          return (a.title || a.fileName || "").localeCompare(b.title || b.fileName || "");
        default:
          return 0;
      }
    });

    return filtered;
  }, [articles, searchTerm, statusFilter, sortBy]);

  const selectedArticle = articles?.find(a => a.id === selectedArticleId);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">WhereToSubmit</h1>
            <p className="text-xs text-gray-600 mt-0.5">por Dr. Aureo do Carmo Filho</p>
          </div>
          <div className="flex items-center gap-4">
            <Button onClick={() => setLocation("/dashboard")} variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
            <Button onClick={handleLogout} variant="ghost" size="sm">
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Histórico de Artigos</h2>
          <p className="text-gray-600">
            Visualize todos os artigos que você enviou e suas análises.
          </p>
        </div>

        {articlesLoading && (
          <Card>
            <CardContent className="py-8 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-2" />
              <span className="text-gray-600">Carregando artigos...</span>
            </CardContent>
          </Card>
        )}

        {!articlesLoading && articles && articles.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Nenhum artigo enviado ainda
              </h3>
              <p className="text-gray-600 mb-4">
                Comece enviando seu primeiro artigo científico
              </p>
              <Button onClick={() => setLocation("/dashboard")}>
                Ir para Dashboard
              </Button>
            </CardContent>
          </Card>
        )}

        {!articlesLoading && articles && articles.length > 0 && !selectedArticleId && (
          <>
            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Buscar por título..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full md:w-[200px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="analyzed">Analisado</SelectItem>
                      <SelectItem value="pending">Pendente</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                    <SelectTrigger className="w-full md:w-[200px]">
                      <SelectValue placeholder="Ordenar por" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">Data (mais recente)</SelectItem>
                      <SelectItem value="title">Título (A-Z)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-sm text-gray-600 mt-4">
                  Mostrando {filteredArticles.length} de {articles.length} artigos
                </div>
              </CardContent>
            </Card>

            {filteredArticles.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-gray-500">
                    Nenhum artigo encontrado com os filtros aplicados.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.map((article) => (
              <Card
                key={article.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setSelectedArticleId(article.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      <CardTitle className="text-lg">
                        {article.title || article.fileName}
                      </CardTitle>
                    </div>
                    {article.analyzed ? (
                      <Badge variant="default" className="bg-green-600">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Analisado
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <Clock className="h-3 w-3 mr-1" />
                        Pendente
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(article.uploadedAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </CardDescription>
                </CardHeader>
                {article.analyzed && article.abstract && (
                  <CardContent>
                    <p className="text-sm text-gray-700 line-clamp-3">
                      {article.abstract}
                    </p>
                    {article.researchArea && (
                      <p className="text-xs text-gray-500 mt-2">
                        <strong>Área:</strong> {article.researchArea}
                      </p>
                    )}
                  </CardContent>
                )}
              </Card>
            ))}
              </div>
            )}
          </>
        )}

        {/* Article Details View */}
        {selectedArticle && (
          <div className="space-y-6">
            <Button
              variant="ghost"
              onClick={() => setSelectedArticleId(null)}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar para lista
            </Button>

            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">
                        {selectedArticle.title || selectedArticle.fileName}
                      </CardTitle>
                      <CardDescription>
                        Enviado em {format(new Date(selectedArticle.uploadedAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </CardDescription>
                    </div>
                  </div>
                  {selectedArticle.analyzed ? (
                    <Badge variant="default" className="bg-green-600">
                      ✓ Analisado
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      Aguardando Análise
                    </Badge>
                  )}
                </div>
              </CardHeader>

              {selectedArticle.analyzed && selectedArticle.abstract && (
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Resumo</h3>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {selectedArticle.abstract}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Área de Pesquisa</h3>
                      <p className="text-sm text-gray-700">{selectedArticle.researchArea}</p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Metodologia</h3>
                      <p className="text-sm text-gray-700">{selectedArticle.methodology}</p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Nível Acadêmico</h3>
                      <p className="text-sm text-gray-700">
                        {selectedArticle.academicLevel ? academicLevelLabels[selectedArticle.academicLevel] : "Não especificado"}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Palavras-chave</h3>
                      <p className="text-sm text-gray-700">{selectedArticle.keywords}</p>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Recommendations */}
            {selectedArticle.analyzed && recommendationsData?.recommendations && recommendationsData.recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recomendações de Revistas</CardTitle>
                  <CardDescription>
                    {recommendationsData.recommendations.length} revistas recomendadas para este artigo
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recommendationsData.recommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className="p-4 border rounded-lg"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{rec.journalName}</h4>
                          <Badge variant="outline">
                            {rec.matchScore}% compatível
                          </Badge>
                        </div>
                        {rec.publisher && (
                          <p className="text-sm text-gray-600 mb-2">{rec.publisher}</p>
                        )}
                        <p className="text-sm text-gray-700 mb-3">{rec.reasoning}</p>
                        {rec.submissionUrl && (
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="w-full"
                          >
                            <a href={rec.submissionUrl} target="_blank" rel="noopener noreferrer">
                              Acessar Página de Submissão
                            </a>
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {recsLoading && (
              <Card>
                <CardContent className="py-8 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-2" />
                  <span className="text-gray-600">Carregando recomendações...</span>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
