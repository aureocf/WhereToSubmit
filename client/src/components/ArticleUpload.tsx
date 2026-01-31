import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, FileText } from "lucide-react";

interface ArticleUploadProps {
  onSuccess?: () => void;
}

export function ArticleUpload({ onSuccess }: ArticleUploadProps = {}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [textContent, setTextContent] = useState("");

  const submitTextMutation = trpc.articles.submitText.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setTextContent("");
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || "❌ Algo deu errado. Tente novamente.");
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const handleSubmitText = () => {
    if (!textContent.trim()) {
      toast.error("Por favor, insira o texto do seu artigo.");
      return;
    }

    if (textContent.length < 100) {
      toast.error("O texto deve ter pelo menos 100 caracteres.");
      return;
    }

    setIsSubmitting(true);
    submitTextMutation.mutate({ text: textContent });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Enviar Artigo para Análise
        </CardTitle>
        <CardDescription>
          Cole o texto do seu artigo (título, abstract, palavras-chave, metodologia) para receber recomendações personalizadas de revistas científicas.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="article-text">
            Texto do Artigo <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="article-text"
            placeholder="Cole aqui o texto do seu artigo incluindo:&#10;&#10;• Título&#10;• Abstract/Resumo&#10;• Palavras-chave&#10;• Metodologia (opcional)&#10;&#10;Quanto mais informações, melhores serão as recomendações!"
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            className="min-h-[300px] font-mono text-sm"
            disabled={isSubmitting}
          />
          <p className="text-sm text-muted-foreground">
            Mínimo de 100 caracteres. Caracteres atuais: {textContent.length}
          </p>
        </div>

        <Button
          onClick={handleSubmitText}
          disabled={isSubmitting || textContent.length < 100}
          className="w-full"
          size="lg"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enviando...
            </>
          ) : (
            <>
              <FileText className="mr-2 h-4 w-4" />
              Enviar para Análise
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
