import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Upload, FileText, Type } from "lucide-react";

interface ArticleUploadProps {
  onSuccess?: () => void;
}

export function ArticleUpload({ onSuccess }: ArticleUploadProps = {}) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [textContent, setTextContent] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.articles.upload.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || "❌ Algo deu errado. Tente novamente.");
    },
    onSettled: () => {
      setIsUploading(false);
    },
  });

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
      setIsUploading(false);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("❌ Formato inválido! Apenas arquivos PDF ou DOCX são aceitos.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      const fileSizeMB = (file.size / 1024 / 1024).toFixed(2);
      toast.error(`❌ Arquivo muito grande (${fileSizeMB}MB). O tamanho máximo é 10MB.`);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    setSelectedFile(file);
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast.error("❌ Selecione um arquivo primeiro.");
      return;
    }

    setIsUploading(true);

    // Convert file to base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      uploadMutation.mutate({
        fileName: selectedFile.name,
        fileData: base64,
        fileSize: selectedFile.size,
        mimeType: selectedFile.type,
      });
    };
    reader.onerror = () => {
      toast.error("❌ Erro ao ler o arquivo.");
      setIsUploading(false);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleTextSubmit = async () => {
    if (!textContent.trim()) {
      toast.error("❌ Digite o conteúdo do artigo.");
      return;
    }

    if (textContent.length < 100) {
      toast.error("❌ O texto é muito curto. Digite pelo menos título, abstract e palavras-chave.");
      return;
    }

    setIsUploading(true);
    submitTextMutation.mutate({
      text: textContent.trim(),
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Tabs defaultValue="file" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="file" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload de Arquivo
          </TabsTrigger>
          <TabsTrigger value="text" className="flex items-center gap-2">
            <Type className="h-4 w-4" />
            Colar Texto
          </TabsTrigger>
        </TabsList>

        <TabsContent value="file" className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center gap-3"
            >
              <div className="p-4 rounded-full bg-primary/10">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-lg font-medium">
                  {selectedFile ? selectedFile.name : "Clique para selecionar um arquivo"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  PDF ou DOCX (máx. 10MB)
                </p>
              </div>
            </label>
          </div>

          {selectedFile && (
            <Button
              onClick={handleFileUpload}
              disabled={isUploading}
              className="w-full"
              size="lg"
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Enviar Arquivo
                </>
              )}
            </Button>
          )}
        </TabsContent>

        <TabsContent value="text" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="article-text">
              Conteúdo do Artigo
            </Label>
            <Textarea
              id="article-text"
              placeholder="Cole aqui o título, abstract, palavras-chave e/ou metodologia do seu artigo...

Exemplo:
Título: Aplicação de Machine Learning na Detecção de Fraudes Bancárias

Abstract: Este estudo investiga o uso de algoritmos de machine learning para detecção de fraudes em transações bancárias...

Palavras-chave: machine learning, detecção de fraudes, segurança bancária, inteligência artificial"
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
            />
            <p className="text-sm text-muted-foreground">
              {textContent.length} caracteres • Mínimo 100 caracteres
            </p>
          </div>

          <Button
            onClick={handleTextSubmit}
            disabled={isUploading || textContent.length < 100}
            className="w-full"
            size="lg"
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Type className="mr-2 h-4 w-4" />
                Enviar Texto
              </>
            )}
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
