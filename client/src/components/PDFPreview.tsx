import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, ExternalLink, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface PDFPreviewProps {
  articleId: number;
  fileName: string;
  trigger?: React.ReactNode;
}

export function PDFPreview({ articleId, fileName, trigger }: PDFPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  
  // Get signed URL when dialog opens
  const { data: urlData, isLoading: isLoadingUrl } = trpc.articles.getSignedUrl.useQuery(
    { articleId },
    { enabled: isOpen }
  );
  
  useEffect(() => {
    if (urlData?.url) {
      setSignedUrl(urlData.url);
    }
  }, [urlData]);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Visualizar PDF
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold truncate pr-4">
              {fileName}
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              asChild
            >
              <a href={signedUrl || '#'} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                Abrir em nova aba
              </a>
            </Button>
          </div>
        </DialogHeader>
        
        <div className="flex-1 relative bg-gray-100 rounded-lg overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Carregando PDF...</p>
              </div>
            </div>
          )}
          
          {signedUrl ? (
            <iframe
              src={`${signedUrl}#view=FitH`}
              className="w-full h-full border-0"
              title={fileName}
              onLoad={handleLoad}
              onError={handleError}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-sm text-gray-600">Carregando URL...</p>
            </div>
          )}
        </div>
        
        {signedUrl && (
          <div className="text-xs text-gray-500 text-center pt-2">
            Se o PDF não carregar, <a href={signedUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">clique aqui para abrir em nova aba</a>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
