import { useAuth } from "@/_core/hooks/useAuth";
import { ArticleUpload } from "@/components/ArticleUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FileText, LogOut, Loader2, Sparkles, ExternalLink, Award, Download, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { generatePDFReport } from "@/lib/pdfGenerator";
import { AnalysisProgress, AnalysisStep } from "@/components/AnalysisProgress";

import { JournalComparisonTable } from "@/components/JournalComparisonTable";
import { UserStatistics } from "@/components/UserStatistics";

export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<AnalysisStep>('upload');
  const [showUploadForm, setShowUploadForm] = useState(false);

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
        
        const newStep = statusMap[article.analysisStatus] || 'upload';
        
        // Show toast when step changes
        if (newStep !== analysisStep) {
          if (newStep === 'extraction') {
            toast.info("📄 Extraindo texto do documento...");
          } else if (newStep === 'analysis') {
            toast.info("🤖 Analisando artigo com IA...");
          } else if (newStep === 'recommendations') {
            toast.info("✨ Gerando recomendações de revistas...");
          }
        }
        
        setAnalysisStep(newStep);
        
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
      console.log('[Dashboard] Starting analysis mutation');
      setAnalysisStep('extraction');
    },
    onError: (error) => {
      console.error('[Dashboard] Analysis mutation error:', error);
      console.error('[Dashboard] Error details:', {
        message: error.message,
        code: error.data?.code,
        httpStatus: error.data?.httpStatus,
        shape: error.shape
      });
      toast.error(error.message || "Falha ao analisar artigo. Tente novamente.");
      setIsAnalyzing(false);
      setAnalysisStep('upload');
    },
    onSuccess: () => {
      console.log('[Dashboard] Analysis mutation succeeded');
    },
  });

  const utils = trpc.useUtils();
  
  const deleteMutation = trpc.articles.delete.useMutation({
    onSuccess: () => {
      toast.success("✅ Artigo deletado com sucesso!");
      // Invalidate queries to refresh UI
      utils.articles.getLatest.invalidate();
      utils.articles.getRecommendations.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Falha ao deletar artigo");
    },
  });

  const handleDeleteArticle = () => {
    if (!latestArticle?.id) return;
    
    if (confirm("Tem certeza que deseja deletar este artigo? Esta ação não pode ser desfeita.")) {
      deleteMutation.mutate({ articleId: latestArticle.id });
    }
  };

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const handleAnalyze = () => {
    try {
      if (!latestArticle?.id) {
        console.error('[Dashboard] No article ID found');
        toast.error('Artigo não encontrado. Recarregue a página.');
        return;
      }
      
      console.log('[Dashboard] Starting analysis for article:', latestArticle.id);
      console.log('[Dashboard] Article details:', {
        id: latestArticle.id,
        fileName: latestArticle.fileName,
        analyzed: latestArticle.analyzed
      });
      
      setIsAnalyzing(true);
      toast.info("🔍 Analisando artigo... Isso pode levar alguns minutos.");
      
      console.log('[Dashboard] About to call analyzeMutation.mutate');
      analyzeMutation.mutate({ articleId: latestArticle.id });
      console.log('[Dashboard] analyzeMutation.mutate called successfully');
    } catch (error) {
      console.error('[Dashboard] Error in handleAnalyze:', error);
      toast.error('Erro inesperado. Veja o console para detalhes.');
      setIsAnalyzing(false);
    }
  };

  const exportPDFMutation = trpc.articles.exportPDF.useMutation({
    onSuccess: (data) => {
      // Convert base64 to blob and download
      const byteCharacters = atob(data.pdfData);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = data.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success("✅ Relatório PDF exportado com sucesso!");
    },
    onError: (error) => {
      console.error("Error generating PDF:", error);
      toast.error("❌ " + (error.message || "Falha ao gerar PDF. Tente novamente."));
    },
  });

  const handleExportPDF = () => {
    if (!latestArticle?.id) return;
    exportPDFMutation.mutate({ articleId: latestArticle.id });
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
          <div>
            <h1 className="text-2xl font-bold text-blue-600">WhereToSubmit</h1>
            <p className="text-xs text-gray-600 mt-0.5">por Dr. Aureo do Carmo Filho</p>
          </div>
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

        {/* User Statistics */}
        <div className="mb-8">
          <UserStatistics />
        </div>

        {/* Upload Section */}
        {(!latestArticle || showUploadForm) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Envie seu Artigo</CardTitle>
              <CardDescription>
                Faça upload do seu artigo científico em PDF ou DOCX para receber recomendações de revistas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ArticleUpload onSuccess={() => {
                setShowUploadForm(false);
                refetchArticle();
              }} />
            </CardContent>
          </Card>
        )}

        {/* Article Status */}
        {latestArticle && !showUploadForm && (
          <div className="space-y-6">
            {/* New Article Button */}
            <div className="flex justify-end mb-4">
              <Button 
                onClick={() => {
                  if (confirm('Deseja enviar um novo artigo? O artigo atual será mantido no histórico.')) {
                    setShowUploadForm(true);
                  }
                }}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <FileText className="h-4 w-4 mr-2" />
                Analisar Novo Artigo
              </Button>
            </div>
            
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
                    

                    
                    {/* Delete Article Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDeleteArticle}
                      disabled={deleteMutation.isPending}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      {deleteMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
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
                      disabled={exportPDFMutation.isPending}
                    >
                      {exportPDFMutation.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4 mr-2" />
                      )}
                      {exportPDFMutation.isPending ? "Gerando..." : "Exportar PDF"}
                    </Button>
                  </div>
                  <CardDescription>
                    Baseado na análise do seu artigo, recomendamos as seguintes revistas:
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <JournalComparisonTable 
                    recommendations={recommendationsData.recommendations} 
                    articleTitle={recommendationsData.article.title || "Artigo"}
                  />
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
