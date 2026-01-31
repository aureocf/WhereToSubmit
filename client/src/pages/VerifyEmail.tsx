import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

/**
 * Email verification page - simplified version
 * Since we removed email verification, this page just shows a success message
 */
export default function VerifyEmail() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Cadastro Realizado!
          </h1>
          <p className="text-gray-600">
            Seu cadastro foi realizado com sucesso. Você já pode fazer login e começar a enviar seus artigos científicos.
          </p>
        </div>

        <Button
          onClick={() => setLocation("/")}
          className="w-full"
        >
          Ir para Login
        </Button>
      </div>
    </div>
  );
}
