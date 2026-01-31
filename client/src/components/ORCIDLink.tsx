import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Link as LinkIcon, Unlink, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";

export function ORCIDLink() {
  const [location] = useLocation();
  const [isLinking, setIsLinking] = useState(false);
  
  const { data: profile, isLoading, refetch } = trpc.orcid.getProfile.useQuery();
  const getAuthUrlMutation = trpc.orcid.getAuthUrl.useQuery(undefined, { enabled: false });
  const linkMutation = trpc.orcid.link.useMutation();
  const unlinkMutation = trpc.orcid.unlink.useMutation();

  // Handle OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    
    if (code && state && location.includes('/orcid/callback')) {
      setIsLinking(true);
      
      linkMutation.mutate(
        { code, state },
        {
          onSuccess: (data) => {
            toast.success(`✅ Conta ORCID vinculada com sucesso! (${data.orcidId})`);
            refetch();
            setIsLinking(false);
            // Clean URL
            window.history.replaceState({}, '', '/dashboard');
          },
          onError: (error) => {
            toast.error(`❌ Falha ao vincular conta ORCID: ${error.message}`);
            setIsLinking(false);
            // Clean URL
            window.history.replaceState({}, '', '/dashboard');
          },
        }
      );
    }
  }, [location]);

  const handleLink = async () => {
    try {
      const { data } = await getAuthUrlMutation.refetch();
      if (data?.authUrl) {
        // Redirect to ORCID authorization
        window.location.href = data.authUrl;
      }
    } catch (error: any) {
      toast.error(`❌ Falha ao gerar URL de autorização: ${error.message}`);
    }
  };

  const handleUnlink = () => {
    if (!confirm("Tem certeza que deseja desvincular sua conta ORCID?")) {
      return;
    }

    unlinkMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("✅ Conta ORCID desvinculada com sucesso!");
        refetch();
      },
      onError: (error) => {
        toast.error(`❌ Falha ao desvincular conta ORCID: ${error.message}`);
      },
    });
  };

  if (isLoading || isLinking) {
    return (
      <Card>
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-2" />
          <span className="text-gray-600">
            {isLinking ? "Vinculando conta ORCID..." : "Carregando..."}
          </span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <img 
                src="https://orcid.org/assets/vectors/orcid.logo.icon.svg" 
                alt="ORCID" 
                className="h-6 w-6"
              />
              Integração ORCID
            </CardTitle>
            <CardDescription>
              Vincule sua conta ORCID para importar seu perfil acadêmico
            </CardDescription>
          </div>
          {profile && (
            <Badge className="bg-green-600">
              Vinculado
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {profile ? (
          <div className="space-y-4">
            {/* ORCID Info */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">ORCID iD</p>
                  <p className="text-lg font-semibold text-gray-900">{profile.orcidId}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  asChild
                >
                  <a
                    href={`https://orcid.org/${profile.orcidId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ver Perfil
                  </a>
                </Button>
              </div>

              {profile.fullName && (
                <div className="mb-2">
                  <p className="text-sm font-medium text-gray-700">Nome Completo</p>
                  <p className="text-sm text-gray-900">{profile.fullName}</p>
                </div>
              )}

              {profile.biography && (
                <div className="mb-2">
                  <p className="text-sm font-medium text-gray-700">Biografia</p>
                  <p className="text-sm text-gray-700 line-clamp-3">{profile.biography}</p>
                </div>
              )}

              {profile.keywords && profile.keywords.length > 0 && (
                <div className="mb-2">
                  <p className="text-sm font-medium text-gray-700 mb-1">Palavras-chave</p>
                  <div className="flex flex-wrap gap-1">
                    {profile.keywords.map((keyword: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {profile.affiliations && profile.affiliations.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Afiliações</p>
                  <div className="space-y-2">
                    {profile.affiliations.slice(0, 3).map((affiliation: any, index: number) => (
                      <div key={index} className="text-sm">
                        <p className="font-medium text-gray-900">{affiliation.organization}</p>
                        {affiliation.role && (
                          <p className="text-gray-600">{affiliation.role}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Unlink Button */}
            <Button
              variant="outline"
              onClick={handleUnlink}
              disabled={unlinkMutation.isPending}
              className="w-full"
            >
              {unlinkMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Desvinculando...
                </>
              ) : (
                <>
                  <Unlink className="h-4 w-4 mr-2" />
                  Desvincular Conta ORCID
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="text-center py-6">
            <img 
              src="https://orcid.org/assets/vectors/orcid.logo.icon.svg" 
              alt="ORCID" 
              className="h-16 w-16 mx-auto mb-4 opacity-50"
            />
            <p className="text-gray-600 mb-4">
              Vincule sua conta ORCID para importar automaticamente seu perfil acadêmico,
              incluindo afiliações, publicações e palavras-chave.
            </p>
            <Button
              onClick={handleLink}
              disabled={getAuthUrlMutation.isFetching}
              className="bg-green-600 hover:bg-green-700"
            >
              {getAuthUrlMutation.isFetching ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Carregando...
                </>
              ) : (
                <>
                  <LinkIcon className="h-4 w-4 mr-2" />
                  Vincular Conta ORCID
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
