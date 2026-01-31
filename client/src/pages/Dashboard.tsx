import { useAuth } from "@/_core/hooks/useAuth";
import { ArticleUpload } from "@/components/ArticleUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FileText, LogOut, Loader2, Sparkles, ExternalLink, Award, Download } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { generatePDFReport } from "@/lib/pdfGenerator";
import { AnalysisProgress, AnalysisStep } from "@/components/AnalysisProgress";
import { PDFPreview } from "@/components/PDFPreview";

export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<AnalysisStep>('upload');

  const { data: latestArticle, isLoading: articleLoading, refetch: refetchArticle } = trpc.articles.getLatest.useQuery(
    undefined,
    {
      enabled: !!user,
    }
  );

  const { data: recommendationsData, isLoading: recsLoading, refetch: refetchRecs } = trpc.articles.getRecommendations.useQuery(
    { articleId: latestArticle?.id || 0 },
    {
      enabled: !!latestArticle?.id && !!latestArticle?.analyzed,
    }
  );

  // Poll article status while analyzing
  useEffect(() => {
    if (!isAnalyzing || !latestArticle?.id) return;

    const interval = setInterval(async () => {
      const result = await refetchArticle();
      const article = result.data;
      
      if (article?.analysisStatus) {
        // Map backend status to frontend steps
        const statusMap: Record<string, AnalysisStep> = {
          'pending': 'upload',
          'extracting': 'extraction',
          'analyzing': 'analysis',
          'generating_recommendations': 'recommendations',
          'complete': 'complete',
          'error': 'upload',
        };
        
        setAnalysisStep(statusMap[article.analysisStatus] || 'upload');
        
        if (article.analysisStatus === 'complete') {
          setIsAnalyzing(false);
          toast.success("✅ Análise concluída com sucesso!");
          refetchRecs();
          clearInterval(interval);
        } else if (article.analysisStatus === 'error') {
          setIsAnalyzing(false);
          toast.error(article.analysisError || "Falha ao analisar artigo");
          clearInterval(interval);
        }
      }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [isAnalyzing, latestArticle?.id, refetchArticle, refetchRecs]);

  const analyzeMutation = trpc.articles.analyze.useMutation({
    onMutate: () => {
      setAnalysisStep('extraction');
    },
    onError: (error) => {
      toast.error(error.message || "Falha ao analisar artigo");
      setIsAnalyzing(false);
      setAnalysisStep('upload');
    },
  });

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const handleAnalyze = () => {
    if (!latestArticle?.id) return;
    
    setIsAnalyzing(true);
    toast.info("🔍 Analisando artigo... Isso pode levar alguns minutos.");
    analyzeMutation.mutate({ articleId: latestArticle.id });
  };

  const handleExportPDF = () => {
    if (!latestArticle || !recommendationsData?.recommendations) return;

    const academicLevelLabels = {
      undergraduate: "Graduação",
      masters: "Mestrado",
      doctorate: "Doutorado",
      postdoctorate: "Pós-Doutorado",
    };

    try {
      generatePDFReport(
        {
          title: latestArticle.title || latestArticle.fileName,
          abstract: latestArticle.abstract || "",
          researchArea: latestArticle.researchArea || "",
          methodology: latestArticle.methodology || "",
          keywords: latestArticle.keywords || "",
          academicLevel: latestArticle.academicLevel ? academicLevelLabels[latestArticle.academicLevel] : "Não especificado",
          uploadedAt: new Date(latestArticle.uploadedAt),
        },
        recommendationsData.recommendations,
        user?.name || "Pesquisador"
      );
      toast.success("✅ Relatório PDF exportado com sucesso!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("❌ Falha ao gerar PDF. Tente novamente.");
    }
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600">WhereToSubmit</h1>
          <div className="flex items-center gap-2">
            <Button onClick={() => setLocation("/historico")} variant="ghost" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Histórico
            </Button>
            <Button onClick={handleLogout} variant="ghost" size="sm">
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Olá, {user.name || "Pesquisador"}!
          </h2>
          <p className="text-gray-600">
            Gerencie seus artigos científicos e receba recomendações personalizadas de revistas acadêmicas.
          </p>
        </div>

        {/* Upload Section */}
        {!latestArticle && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Envie seu Artigo</CardTitle>
              <CardDescription>
                Faça upload do seu artigo científico em PDF ou DOCX para receber recomendações de revistas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ArticleUpload onSuccess={() => refetchArticle()} />
            </CardContent>
          </Card>
        )}

        {/* Article Status */}
        {latestArticle && (
          <div className="space-y-6">
            {/* Article Info Card */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">
                        {latestArticle.title || latestArticle.fileName}
                      </CardTitle>
                      <CardDescription>
                        Enviado em {format(new Date(latestArticle.uploadedAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {latestArticle.analyzed ? (
                      <Badge variant="default" className="bg-green-600">
                        ✓ Analisado
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        Aguardando Análise
                      </Badge>
                    )}
                    
                    {/* PDF Preview Button */}
                    {latestArticle.mimeType === 'application/pdf' && (
                      <PDFPreview 
                        pdfUrl={latestArticle.fileUrl} 
                        fileName={latestArticle.fileName}
                      />
                    )}
                  </div>
                </div>
              </CardHeader>

              {latestArticle.analyzed && latestArticle.abstract && (
                <CardContent className="space-y-4">
                  {/* Analysis Results */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Resumo</h3>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {latestArticle.abstract}
                    </p>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Área de Pesquisa</h3>
                      <p className="text-sm text-gray-700">{latestArticle.researchArea}</p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Metodologia</h3>
                      <p className="text-sm text-gray-700">{latestArticle.methodology}</p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Nível Acadêmico</h3>
                      <p className="text-sm text-gray-700">
                        {latestArticle.academicLevel ? academicLevelLabels[latestArticle.academicLevel] : "Não especificado"}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Palavras-chave</h3>
                      <p className="text-sm text-gray-700">{latestArticle.keywords}</p>
                    </div>
                  </div>
                </CardContent>
              )}

              {!latestArticle.analyzed && (
                <CardContent>
                  {/* Progress Bar */}
                  {isAnalyzing && (
                    <AnalysisProgress 
                      currentStep={analysisStep} 
                      error={latestArticle.analysisStatus === 'error' ? (latestArticle.analysisError || undefined) : undefined}
                    />
                  )}
                  
                  <Button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || analyzeMutation.isPending}
                    className="w-full"
                    size="lg"
                  >
                    {isAnalyzing || analyzeMutation.isPending ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Analisando artigo...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 mr-2" />
                        Analisar Artigo com IA
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    A análise pode levar alguns minutos
                  </p>
                </CardContent>
              )}
            </Card>

            {/* Recommendations */}
            {latestArticle.analyzed && recommendationsData?.recommendations && recommendationsData.recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-blue-600" />
                      <CardTitle>Recomendações de Revistas Científicas</CardTitle>
                    </div>
                    <Button
                      onClick={handleExportPDF}
                      variant="outline"
                      size="sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Exportar PDF
                    </Button>
                  </div>
                  <CardDescription>
                    Baseado na análise do seu artigo, recomendamos as seguintes revistas:
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recommendationsData.recommendations.map((rec, index) => (
                      <div
                        key={rec.id}
                        className="p-4 border rounded-lg hover:border-blue-300 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-gray-900">{rec.journalName}</h4>
                              <Badge variant="outline" className="text-xs">
                                {rec.matchScore}% compatível
                              </Badge>
                            </div>
                            {rec.publisher && (
                              <p className="text-sm text-gray-600">{rec.publisher}</p>
                            )}
                          </div>
                        </div>

                        {rec.issn && (
                          <p className="text-xs text-gray-500 mb-2">ISSN: {rec.issn}</p>
                        )}

                        {rec.impactFactor && (
                          <p className="text-xs text-gray-500 mb-2">
                            Fator de Impacto: {rec.impactFactor}
                          </p>
                        )}

                        {rec.scope && (
                          <p className="text-sm text-gray-700 mb-3">{rec.scope}</p>
                        )}

                        <div className="bg-blue-50 p-3 rounded-md mb-3">
                          <p className="text-sm text-gray-700">
                            <span className="font-semibold">Por que recomendamos:</span> {rec.reasoning}
                          </p>
                        </div>

                        {rec.submissionUrl && (
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="w-full"
                          >
                            <a
                              href={rec.submissionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Acessar Página de Submissão
                              <ExternalLink className="h-4 w-4 ml-2" />
                            </a>
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Loading Recommendations */}
            {latestArticle.analyzed && recsLoading && (
              <Card>
                <CardContent className="py-8 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-2" />
                  <span className="text-gray-600">Carregando recomendações...</span>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {articleLoading && (
          <Card>
            <CardContent className="py-8 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-2" />
              <span className="text-gray-600">Carregando...</span>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
