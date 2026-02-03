import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface SubmissionStatusSelectProps {
  recommendationId: number;
}

const statusLabels = {
  not_submitted: "Não submetido",
  preparing: "Preparando",
  submitted: "Submetido",
  under_review: "Em análise",
  revision_requested: "Revisão solicitada",
  accepted: "Aceito",
  rejected: "Rejeitado",
  withdrawn: "Retirado",
};

const statusColors = {
  not_submitted: "text-gray-600",
  preparing: "text-blue-600",
  submitted: "text-indigo-600",
  under_review: "text-purple-600",
  revision_requested: "text-orange-600",
  accepted: "text-green-600",
  rejected: "text-red-600",
  withdrawn: "text-gray-500",
};

export function SubmissionStatusSelect({ recommendationId }: SubmissionStatusSelectProps) {
  const [currentStatus, setCurrentStatus] = useState<string>("not_submitted");
  
  const { data: history, isLoading } = trpc.submissionHistory.getForRecommendation.useQuery(
    { recommendationId },
    {
      refetchOnMount: true,
    }
  );

  useEffect(() => {
    if (history?.status) {
      setCurrentStatus(history.status);
    }
  }, [history]);

  const updateStatusMutation = trpc.submissionHistory.updateStatus.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar status");
      // Revert to previous status on error
      if (history?.status) {
        setCurrentStatus(history.status);
      }
    },
  });

  const handleStatusChange = (newStatus: string) => {
    setCurrentStatus(newStatus);
    
    const submissionDate = 
      (newStatus === "submitted" || newStatus === "under_review") && currentStatus === "not_submitted"
        ? new Date().toISOString().split('T')[0]
        : undefined;

    const responseDate = 
      (newStatus === "accepted" || newStatus === "rejected") && 
      (currentStatus === "submitted" || currentStatus === "under_review")
        ? new Date().toISOString().split('T')[0]
        : undefined;

    updateStatusMutation.mutate({
      recommendationId,
      status: newStatus as any,
      submissionDate,
      responseDate,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-9">
        <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <Select
      value={currentStatus}
      onValueChange={handleStatusChange}
      disabled={updateStatusMutation.isPending}
    >
      <SelectTrigger className={`h-9 text-sm ${statusColors[currentStatus as keyof typeof statusColors]}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(statusLabels).map(([value, label]) => (
          <SelectItem key={value} value={value} className={statusColors[value as keyof typeof statusColors]}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
