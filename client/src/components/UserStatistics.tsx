import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, FileText, CheckCircle, Clock, Award, TrendingUp, BarChart3 } from "lucide-react";

export function UserStatistics() {
  const { data: stats, isLoading } = trpc.stats.get.useQuery();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-2" />
          <span className="text-gray-600">Carregando estatísticas...</span>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return null;
  }

  const researchAreasData = Object.entries(stats.researchAreas)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const articlesByMonthData = Object.entries(stats.articlesByMonth)
    .sort((a, b) => {
      const [monthA] = a[0].split(' ');
      const [monthB] = b[0].split(' ');
      const monthsOrder = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
      return monthsOrder.indexOf(monthA.toLowerCase()) - monthsOrder.indexOf(monthB.toLowerCase());
    });

  const maxArticlesInMonth = Math.max(...articlesByMonthData.map(([, count]) => count), 1);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Artigos</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalArticles}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Analisados</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.analyzedArticles}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pendentes</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">{stats.pendingArticles}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Recomendações</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">{stats.totalRecommendations}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Award className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Research Areas Chart */}
        {researchAreasData.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                <CardTitle>Áreas de Pesquisa</CardTitle>
              </div>
              <CardDescription>
                Distribuição dos seus artigos por área
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {researchAreasData.map(([area, count]) => {
                  const percentage = (count / stats.totalArticles) * 100;
                  return (
                    <div key={area}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">{area}</span>
                        <span className="text-sm text-gray-600">{count} artigos</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Articles Timeline */}
        {articlesByMonthData.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <CardTitle>Artigos ao Longo do Tempo</CardTitle>
              </div>
              <CardDescription>
                Últimos 6 meses de atividade
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {articlesByMonthData.map(([month, count]) => {
                  const barHeight = (count / maxArticlesInMonth) * 100;
                  return (
                    <div key={month} className="flex items-end gap-3">
                      <span className="text-xs font-medium text-gray-600 w-16 capitalize">
                        {month}
                      </span>
                      <div className="flex-1 flex items-end">
                        <div
                          className="bg-green-500 rounded-t transition-all"
                          style={{ 
                            height: `${Math.max(barHeight, 10)}px`,
                            width: '100%'
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-gray-700 w-8 text-right">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Top Journals */}
      {stats.topJournals.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-600" />
              <CardTitle>Revistas Mais Recomendadas</CardTitle>
            </div>
            <CardDescription>
              Top 5 revistas que aparecem nas suas recomendações
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topJournals.map((journal, index) => (
                <div key={journal.name} className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 text-purple-600 font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{journal.name}</p>
                  </div>
                  <span className="text-sm text-gray-600">{journal.count}x</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
