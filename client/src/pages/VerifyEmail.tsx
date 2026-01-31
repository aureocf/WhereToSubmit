import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

export default function VerifyEmail() {
  const [, setLocation] = useLocation();
  const searchParams = useSearch();
  const token = new URLSearchParams(searchParams).get("token");
  
  const [verificationStatus, setVerificationStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  const verifyMutation = trpc.verifyEmail.useMutation({
    onSuccess: (data) => {
      setVerificationStatus("success");
      setMessage(data.message);
    },
    onError: (error) => {
      setVerificationStatus("error");
      setMessage(error.message);
    },
  });

  useEffect(() => {
    if (token) {
      verifyMutation.mutate({ token });
    } else {
      setVerificationStatus("error");
      setMessage("Token de verificação não encontrado.");
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {verificationStatus === "loading" && (
              <Loader2 className="h-16 w-16 text-blue-600 animate-spin" />
            )}
            {verificationStatus === "success" && (
              <CheckCircle className="h-16 w-16 text-green-600" />
            )}
            {verificationStatus === "error" && (
              <XCircle className="h-16 w-16 text-red-600" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {verificationStatus === "loading" && "Verificando email..."}
            {verificationStatus === "success" && "Email Verificado!"}
            {verificationStatus === "error" && "Erro na Verificação"}
          </CardTitle>
          <CardDescription>
            {message || "Aguarde enquanto verificamos seu email."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {verificationStatus === "success" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 text-center">
                Seu email foi confirmado com sucesso! Agora você pode fazer login e começar a usar o WhereToSubmit.
              </p>
              <Button onClick={() => setLocation("/")} className="w-full">
                Ir para Login
              </Button>
            </div>
          )}
          
          {verificationStatus === "error" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 text-center">
                Não foi possível verificar seu email. O link pode ter expirado ou ser inválido.
              </p>
              <Button onClick={() => setLocation("/")} variant="outline" className="w-full">
                Voltar para Início
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
