import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const registerSchema = z.object({
  fullName: z.string().min(3, "Nome completo deve ter no mínimo 3 caracteres"),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]),
  email: z.string().email("Insira um email válido"),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data de nascimento inválida"),
  phone: z.string()
    .regex(/^\+\d+$/, "Celular deve estar no formato +$$$$$$$$$$$$$ (apenas números após o sinal de +, sem espaços)")
    .min(11, "Celular deve ter no mínimo 10 dígitos após o +"),
  profession: z.string().min(2, "Profissão é obrigatória"),
  institution: z.string().min(2, "Instituição é obrigatória"),
  academicLevel: z.enum([
    "graduation",
    "lato_sensu",
    "professional_masters",
    "academic_masters",
    "professional_doctorate",
    "academic_doctorate",
    "postdoctorate"
  ]),
  password: z.string()
    .min(8, "Use no mínimo 8 caracteres com letras e números")
    .regex(/[a-zA-Z]/, "Senha deve conter letras")
    .regex(/[0-9]/, "Senha deve conter números"),
  confirmPassword: z.string(),
  termsAccepted: z.boolean().refine(val => val === true, "Você deve aceitar os Termos de Uso e Política de Privacidade"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não coincidem",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

interface RegisterFormProps {
  onSuccess: () => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailCheckMessage, setEmailCheckMessage] = useState<string | null>(null);
  const [isEmailAvailable, setIsEmailAvailable] = useState<boolean | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<{ score: number; message: string; suggestions: string[] }>({ score: 0, message: "", suggestions: [] });
  
  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: (data) => {
      toast.success(data.message, {
        duration: 6000,
      });
      onSuccess();
    },
    onError: (error) => {
      toast.error(error.message || "❌ Algo deu errado. Tente novamente.");
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    setIsSubmitting(true);
    registerMutation.mutate(data);
  };

  const genderValue = watch("gender");
  const academicLevelValue = watch("academicLevel");
  const termsAccepted = watch("termsAccepted");
  const phoneValue = watch("phone");
  const emailValue = watch("email");
  const passwordValue = watch("password");

  // Email availability check
  const emailCheckQuery = trpc.auth.checkEmailAvailability.useQuery(
    { email: emailValue || "" },
    { 
      enabled: false, // Manual trigger only
      retry: false,
    }
  );

  // Debounced email check
  useEffect(() => {
    if (!emailValue || !emailValue.includes("@")) {
      setEmailCheckMessage(null);
      setIsEmailAvailable(null);
      return;
    }

    const timer = setTimeout(() => {
      emailCheckQuery.refetch().then((result) => {
        if (result.data) {
          setEmailCheckMessage(result.data.message);
          setIsEmailAvailable(result.data.available);
        }
      });
    }, 800); // 800ms debounce

    return () => clearTimeout(timer);
  }, [emailValue]);

  // Password strength calculation
  useEffect(() => {
    if (!passwordValue) {
      setPasswordStrength({ score: 0, message: "", suggestions: [] });
      return;
    }

    let score = 0;
    const suggestions: string[] = [];

    // Length check
    if (passwordValue.length >= 8) score++;
    else suggestions.push("Use pelo menos 8 caracteres");

    if (passwordValue.length >= 12) score++;

    // Has letters
    if (/[a-zA-Z]/.test(passwordValue)) score++;
    else suggestions.push("Adicione letras");

    // Has numbers
    if (/[0-9]/.test(passwordValue)) score++;
    else suggestions.push("Adicione números");

    // Has uppercase and lowercase
    if (/[a-z]/.test(passwordValue) && /[A-Z]/.test(passwordValue)) score++;
    else if (score >= 2) suggestions.push("Use letras maiúsculas e minúsculas");

    // Has special characters
    if (/[^a-zA-Z0-9]/.test(passwordValue)) score++;
    else if (score >= 3) suggestions.push("Adicione caracteres especiais (!@#$%)");

    let message = "";
    if (score <= 2) message = "Fraca";
    else if (score <= 4) message = "Média";
    else message = "Forte";

    setPasswordStrength({ score, message, suggestions });
  }, [passwordValue]);

  // Detect user's country for phone example
  const [countryExample, setCountryExample] = useState("+5511999999999");

  useEffect(() => {
    // Detect country from browser locale
    const locale = navigator.language || "pt-BR";
    if (locale.includes("BR")) {
      setCountryExample("+5511999999999");
    } else if (locale.includes("US")) {
      setCountryExample("+12025551234");
    } else if (locale.includes("PT")) {
      setCountryExample("+351912345678");
    } else {
      setCountryExample("+5511999999999");
    }
  }, []);

  // Auto-add + prefix when user starts typing
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    
    // Remove all non-digit characters except +
    value = value.replace(/[^\d+]/g, "");
    
    // If user deleted the +, add it back
    if (!value.startsWith("+")) {
      value = "+" + value.replace(/\+/g, "");
    }
    
    // Remove duplicate + signs
    const plusCount = (value.match(/\+/g) || []).length;
    if (plusCount > 1) {
      value = "+" + value.replace(/\+/g, "");
    }
    
    setValue("phone", value, { shouldValidate: true });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fullName">Nome completo *</Label>
        <Input
          id="fullName"
          {...register("fullName")}
          placeholder="Digite seu nome completo"
        />
        {errors.fullName && (
          <p className="text-sm text-red-500">{errors.fullName.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="gender">Sexo *</Label>
        <Select
          value={genderValue}
          onValueChange={(value) => setValue("gender", value as any)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="male">Masculino</SelectItem>
            <SelectItem value="female">Feminino</SelectItem>
            <SelectItem value="other">Outro</SelectItem>
            <SelectItem value="prefer_not_to_say">Prefiro não informar</SelectItem>
          </SelectContent>
        </Select>
        {errors.gender && (
          <p className="text-sm text-red-500">{errors.gender.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          {...register("email")}
          placeholder="seu@email.com"
        />
        {errors.email && (
          <p className="text-sm text-red-500">{errors.email.message}</p>
        )}
        {!errors.email && emailCheckMessage && (
          <p className={`text-sm ${isEmailAvailable ? "text-green-600" : "text-red-500"}`}>
            {emailCheckMessage}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="birthDate">Data de nascimento *</Label>
        <Input
          id="birthDate"
          type="date"
          {...register("birthDate")}
        />
        {errors.birthDate && (
          <p className="text-sm text-red-500">{errors.birthDate.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Celular (DDI + DDD) *</Label>
        <Input
          id="phone"
          value={phoneValue || "+"}
          onChange={handlePhoneChange}
          placeholder={countryExample}
          type="tel"
        />
        <p className="text-xs text-gray-500">
          🌍 Exemplo: {countryExample} (apenas números após o +)
        </p>
        {errors.phone && (
          <p className="text-sm text-red-500">{errors.phone.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="profession">Profissão *</Label>
        <Input
          id="profession"
          {...register("profession")}
          placeholder="Ex: Pesquisador, Estudante"
        />
        {errors.profession && (
          <p className="text-sm text-red-500">{errors.profession.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="institution">Instituição *</Label>
        <Input
          id="institution"
          {...register("institution")}
          placeholder="Nome da universidade ou instituição"
        />
        {errors.institution && (
          <p className="text-sm text-red-500">{errors.institution.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="academicLevel">Nível acadêmico *</Label>
        <Select
          value={academicLevelValue}
          onValueChange={(value) => setValue("academicLevel", value as any)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="graduation">Graduação</SelectItem>
            <SelectItem value="lato_sensu">Pós-graduação lato sensu</SelectItem>
            <SelectItem value="professional_masters">Mestrado profissional</SelectItem>
            <SelectItem value="academic_masters">Mestrado acadêmico</SelectItem>
            <SelectItem value="professional_doctorate">Doutorado profissional</SelectItem>
            <SelectItem value="academic_doctorate">Doutorado acadêmico</SelectItem>
            <SelectItem value="postdoctorate">Pós-doutorado</SelectItem>
          </SelectContent>
        </Select>
        {errors.academicLevel && (
          <p className="text-sm text-red-500">{errors.academicLevel.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Senha *</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            {...register("password")}
            placeholder="Mínimo 8 caracteres com letras e números"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            {showPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-sm text-red-500">{errors.password.message}</p>
        )}
        {passwordValue && passwordValue.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    passwordStrength.score <= 2
                      ? "bg-red-500 w-1/3"
                      : passwordStrength.score <= 4
                      ? "bg-yellow-500 w-2/3"
                      : "bg-green-500 w-full"
                  }`}
                />
              </div>
              <span
                className={`text-sm font-medium ${
                  passwordStrength.score <= 2
                    ? "text-red-500"
                    : passwordStrength.score <= 4
                    ? "text-yellow-600"
                    : "text-green-600"
                }`}
              >
                {passwordStrength.message}
              </span>
            </div>
            {passwordStrength.suggestions.length > 0 && (
              <p className="text-xs text-gray-600">
                {passwordStrength.suggestions.join(", ")}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirmar senha *</Label>
        <div className="relative">
          <Input
            id="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            {...register("confirmPassword")}
            placeholder="Digite a senha novamente"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            {showConfirmPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
        )}
      </div>

      <div className="flex items-start space-x-2">
        <Checkbox
          id="termsAccepted"
          checked={termsAccepted}
          onCheckedChange={(checked) => setValue("termsAccepted", checked as boolean)}
        />
        <Label htmlFor="termsAccepted" className="text-sm leading-tight cursor-pointer">
          Declaro que li e concordo com os{" "}
          <a href="/termos" className="text-blue-600 hover:underline" target="_blank">
            Termos de Uso
          </a>{" "}
          e a{" "}
          <a href="/privacidade" className="text-blue-600 hover:underline" target="_blank">
            Política de Privacidade
          </a>
        </Label>
      </div>
      {errors.termsAccepted && (
        <p className="text-sm text-red-500">{errors.termsAccepted.message}</p>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Cadastrando...
          </>
        ) : (
          "Cadastrar"
        )}
      </Button>
    </form>
  );
}
