import { useState, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Star, StarOff, Search, FileSpreadsheet, FileText } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface JournalRecommendation {
  id: number;
  journalName: string;
  issn: string | null;
  publisher: string | null;
  impactFactor: string | null;
  scope: string | null;
  submissionUrl: string | null;
  matchScore: number | null;
  reasoning: string | null;
  publicationTime: string | null;
  qualis: string | null;
  rejectionRate: number | null;
  publicationFeeUSD: string | null;
  publicationFeeBRL: string | null;
}

interface JournalComparisonTableProps {
  recommendations: JournalRecommendation[];
  articleTitle?: string;
}

import { exportToCSV, exportToExcel } from "@/lib/exportRecommendations";
import { SubmissionStatusSelect } from "@/components/SubmissionStatusSelect";

export function JournalComparisonTable({ recommendations, articleTitle = "Artigo" }: JournalComparisonTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [impactFactorFilter, setImpactFactorFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"matchScore" | "impactFactor" | "name" | "qualis" | "rejectionRate" | "publicationTime">("matchScore");
  
  const utils = trpc.useUtils();
  
  const addFavoriteMutation = trpc.favorites.add.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      utils.favorites.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao adicionar favorito");
    },
  });
  
  const removeFavoriteMutation = trpc.favorites.remove.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      utils.favorites.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao remover favorito");
    },
  });

  // Filter and sort recommendations
  const filteredRecommendations = useMemo(() => {
    let filtered = recommendations;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (rec) =>
          rec.journalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          rec.publisher?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          rec.scope?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Impact factor filter
    if (impactFactorFilter !== "all") {
      filtered = filtered.filter((rec) => {
        if (!rec.impactFactor) return impactFactorFilter === "none";
        const impact = parseFloat(rec.impactFactor);
        if (isNaN(impact)) return impactFactorFilter === "none";
        
        switch (impactFactorFilter) {
          case "high": return impact >= 5;
          case "medium": return impact >= 2 && impact < 5;
          case "low": return impact < 2;
          case "none": return false;
          default: return true;
        }
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "matchScore":
          return (b.matchScore || 0) - (a.matchScore || 0);
        case "impactFactor": {
          const aImpact = a.impactFactor ? parseFloat(a.impactFactor) : 0;
          const bImpact = b.impactFactor ? parseFloat(b.impactFactor) : 0;
          return bImpact - aImpact;
        }
        case "name":
          return a.journalName.localeCompare(b.journalName);
        case "qualis": {
          // Order: A1 > A2 > A3 > A4 > B1 > B2 > B3 > B4 > C > N/A
          const qualisOrder: Record<string, number> = {
            'A1': 9, 'A2': 8, 'A3': 7, 'A4': 6,
            'B1': 5, 'B2': 4, 'B3': 3, 'B4': 2,
            'C': 1, 'N/A': 0
          };
          const aOrder = qualisOrder[a.qualis || 'N/A'] || 0;
          const bOrder = qualisOrder[b.qualis || 'N/A'] || 0;
          return bOrder - aOrder;
        }
        case "rejectionRate":
          // Lower rejection rate first (easier to publish)
          return (a.rejectionRate || 100) - (b.rejectionRate || 100);
        case "publicationTime": {
          // Extract months from strings like "3-6 meses"
          const extractMonths = (time: string | null): number => {
            if (!time) return 999;
            const match = time.match(/(\d+)/);
            return match ? parseInt(match[1]) : 999;
          };
          return extractMonths(a.publicationTime) - extractMonths(b.publicationTime);
        }
        default:
          return 0;
      }
    });

    return filtered;
  }, [recommendations, searchTerm, impactFactorFilter, sortBy]);

  const handleToggleFavorite = (recommendationId: number, isFavorite: boolean) => {
    if (isFavorite) {
      removeFavoriteMutation.mutate({ recommendationId });
    } else {
      addFavoriteMutation.mutate({ recommendationId });
    }
  };

  const handleExportCSV = () => {
    exportToCSV(filteredRecommendations, articleTitle);
    toast.success("✅ Exportado para CSV com sucesso!");
  };

  const handleExportExcel = () => {
    exportToExcel(filteredRecommendations, articleTitle);
    toast.success("✅ Exportado para Excel com sucesso!");
  };

  return (
    <div className="space-y-4">
      {/* Export buttons */}
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
        >
          <FileText className="h-4 w-4 mr-2" />
          Exportar CSV
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportExcel}
        >
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Exportar Excel
        </Button>
      </div>
      
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar por nome, editora ou escopo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={impactFactorFilter} onValueChange={setImpactFactorFilter}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Impact Factor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="high">Alto (≥5)</SelectItem>
            <SelectItem value="medium">Médio (2-5)</SelectItem>
            <SelectItem value="low">Baixo (&lt;2)</SelectItem>
            <SelectItem value="none">Sem IF</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Ordenar por" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="matchScore">Match Score</SelectItem>
            <SelectItem value="impactFactor">Impact Factor</SelectItem>
            <SelectItem value="qualis">Qualis (melhor primeiro)</SelectItem>
            <SelectItem value="rejectionRate">Taxa Rejeição (menor primeiro)</SelectItem>
            <SelectItem value="publicationTime">Tempo Publicação (mais rápido)</SelectItem>
            <SelectItem value="name">Nome</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-600">
        Mostrando {filteredRecommendations.length} de {recommendations.length} revistas
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]"></TableHead>
              <TableHead>Revista</TableHead>
              <TableHead>Editora</TableHead>
              <TableHead className="text-center">Qualis</TableHead>
              <TableHead className="text-center">Impact Factor</TableHead>
              <TableHead className="text-center">Tempo Publicação</TableHead>
              <TableHead className="text-center">Taxa Rejeição</TableHead>
              <TableHead className="text-center">Preço (R$)</TableHead>
              <TableHead className="text-center">Match Score</TableHead>
              <TableHead className="w-[180px]">Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRecommendations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center text-gray-500 py-8">
                  Nenhuma revista encontrada com os filtros aplicados.
                </TableCell>
              </TableRow>
            ) : (
              filteredRecommendations.map((rec) => (
                <TableRow key={rec.id}>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => handleToggleFavorite(rec.id, false)}
                    >
                      <Star className="h-4 w-4 text-gray-400 hover:text-yellow-500" />
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{rec.journalName}</div>
                      {rec.issn && (
                        <div className="text-xs text-gray-500">ISSN: {rec.issn}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">
                      {rec.publisher || "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {rec.qualis ? (
                      <Badge 
                        variant="secondary"
                        className={
                          rec.qualis.startsWith('A') 
                            ? 'bg-green-100 text-green-800' 
                            : rec.qualis.startsWith('B')
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }
                      >
                        {rec.qualis}
                      </Badge>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {rec.impactFactor ? (
                      <Badge variant="secondary">{rec.impactFactor}</Badge>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="text-sm text-gray-600">
                      {rec.publicationTime || "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {rec.rejectionRate !== null ? (
                      <span className="text-sm text-gray-600">{rec.rejectionRate}%</span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="text-sm text-gray-600">
                      {rec.publicationFeeBRL || "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {rec.matchScore !== null ? (
                      <Badge
                        variant={
                          rec.matchScore >= 80
                            ? "default"
                            : rec.matchScore >= 60
                            ? "secondary"
                            : "outline"
                        }
                        className={
                          rec.matchScore >= 80
                            ? "bg-green-600"
                            : rec.matchScore >= 60
                            ? "bg-blue-600"
                            : ""
                        }
                      >
                        {rec.matchScore}%
                      </Badge>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <SubmissionStatusSelect recommendationId={rec.id} />
                  </TableCell>
                  <TableCell className="text-right">
                    {rec.submissionUrl && (
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                      >
                        <a
                          href={rec.submissionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Submeter
                        </a>
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
