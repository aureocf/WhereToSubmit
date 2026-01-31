import { CheckCircle2, Loader2, Circle } from "lucide-react";

export type AnalysisStep = 'upload' | 'extraction' | 'analysis' | 'recommendations' | 'complete';

interface AnalysisProgressProps {
  currentStep: AnalysisStep;
  error?: string;
}

const steps = [
  { id: 'upload', label: 'Upload do Arquivo', description: 'Enviando PDF para o servidor' },
  { id: 'extraction', label: 'Extração de Texto', description: 'Extraindo conteúdo do PDF' },
  { id: 'analysis', label: 'Análise com IA', description: 'Analisando artigo com GPT-4' },
  { id: 'recommendations', label: 'Recomendações', description: 'Gerando sugestões de revistas' },
] as const;

export function AnalysisProgress({ currentStep, error }: AnalysisProgressProps) {
  const currentStepIndex = steps.findIndex(s => s.id === currentStep);
  
  return (
    <div className="w-full space-y-6 py-6">
      {/* Progress Bar */}
      <div className="relative">
        <div className="absolute top-5 left-0 w-full h-0.5 bg-border">
          <div 
            className="h-full bg-primary transition-all duration-500 ease-out"
            style={{ 
              width: currentStep === 'complete' 
                ? '100%' 
                : `${(currentStepIndex / (steps.length - 1)) * 100}%` 
            }}
          />
        </div>
        
        {/* Steps */}
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const isCompleted = index < currentStepIndex || currentStep === 'complete';
            const isCurrent = index === currentStepIndex && currentStep !== 'complete';
            const isPending = index > currentStepIndex && currentStep !== 'complete';
            
            return (
              <div key={step.id} className="flex flex-col items-center gap-2 flex-1">
                {/* Icon */}
                <div className={`
                  relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300
                  ${isCompleted ? 'bg-primary border-primary text-primary-foreground' : ''}
                  ${isCurrent ? 'bg-background border-primary text-primary animate-pulse' : ''}
                  ${isPending ? 'bg-background border-border text-muted-foreground' : ''}
                `}>
                  {isCompleted && <CheckCircle2 className="w-5 h-5" />}
                  {isCurrent && <Loader2 className="w-5 h-5 animate-spin" />}
                  {isPending && <Circle className="w-5 h-5" />}
                </div>
                
                {/* Label */}
                <div className="text-center max-w-[120px]">
                  <p className={`text-sm font-medium transition-colors ${
                    isCompleted || isCurrent ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {step.label}
                  </p>
                  {isCurrent && (
                    <p className="text-xs text-muted-foreground mt-1 animate-pulse">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <p className="text-sm text-destructive font-medium">❌ Erro na análise</p>
          <p className="text-sm text-destructive/80 mt-1">{error}</p>
        </div>
      )}
      
      {/* Success Message */}
      {currentStep === 'complete' && !error && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
          <p className="text-sm text-primary font-medium">✅ Análise concluída com sucesso!</p>
          <p className="text-sm text-primary/80 mt-1">
            Suas recomendações de revistas estão prontas abaixo.
          </p>
        </div>
      )}
    </div>
  );
}
