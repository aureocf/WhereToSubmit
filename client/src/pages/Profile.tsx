import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Loader2, Save, User as UserIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    profession: "",
    institution: "",
    phone: "",
    gender: "" as "male" | "female" | "other" | "prefer_not_to_say" | "",
    academicLevel: "" as "graduation" | "lato_sensu" | "professional_masters" | "academic_masters" | "professional_doctorate" | "academic_doctorate" | "postdoctorate" | "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        email: user.email || "",
        profession: user.profession || "",
        institution: user.institution || "",
        phone: user.phone || "",
        gender: user.gender || "",
        academicLevel: user.academicLevel || "",
      });
    }
  }, [user]);

  const updateMutation = trpc.auth.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("✅ Perfil atualizado com sucesso!");
      setIsEditing(false);
      window.location.reload(); // Reload to get updated user data
    },
    onError: (error) => {
      toast.error(error.message || "Falha ao atualizar perfil");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updates: any = {};
    
    if (formData.fullName !== user?.fullName) updates.fullName = formData.fullName;
    if (formData.email !== user?.email) updates.email = formData.email;
    if (formData.profession !== user?.profession) updates.profession = formData.profession;
    if (formData.institution !== user?.institution) updates.institution = formData.institution;
    if (formData.phone !== user?.phone) updates.phone = formData.phone;
    if (formData.gender !== user?.gender) updates.gender = formData.gender;
    if (formData.academicLevel !== user?.academicLevel) updates.academicLevel = formData.academicLevel;

    if (Object.keys(updates).length === 0) {
      toast.info("Nenhuma alteração detectada");
      return;
    }

    updateMutation.mutate(updates);
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const genderLabels: Record<string, string> = {
    male: "Masculino",
    female: "Feminino",
    other: "Outro",
    prefer_not_to_say: "Prefiro não dizer",
  };

  const academicLevelLabels: Record<string, string> = {
    graduation: "Graduação",
    lato_sensu: "Especialização (Lato Sensu)",
    professional_masters: "Mestrado profissional",
    academic_masters: "Mestrado acadêmico",
    professional_doctorate: "Doutorado profissional",
    academic_doctorate: "Doutorado acadêmico",
    postdoctorate: "Pós-doutorado",
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-12">
      <div className="container max-w-4xl">
        <div className="mb-8">
          <Button variant="outline" onClick={() => setLocation("/dashboard")}>
            ← Voltar ao Dashboard
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-full">
                <UserIcon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle>Meu Perfil</CardTitle>
                <CardDescription>Gerencie suas informações pessoais e acadêmicas</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nome Completo</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profession">Profissão</Label>
                  <Input
                    id="profession"
                    value={formData.profession}
                    onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="institution">Instituição</Label>
                  <Input
                    id="institution"
                    value={formData.institution}
                    onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Celular</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={!isEditing}
                    placeholder="+5511999999999"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender">Sexo</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) => setFormData({ ...formData, gender: value as any })}
                    disabled={!isEditing}
                  >
                    <SelectTrigger id="gender">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(genderLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="academicLevel">Nível Acadêmico</Label>
                  <Select
                    value={formData.academicLevel}
                    onValueChange={(value) => setFormData({ ...formData, academicLevel: value as any })}
                    disabled={!isEditing}
                  >
                    <SelectTrigger id="academicLevel">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(academicLevelLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-3">
                {!isEditing ? (
                  <Button type="button" onClick={() => setIsEditing(true)}>
                    Editar Perfil
                  </Button>
                ) : (
                  <>
                    <Button type="submit" disabled={updateMutation.isPending}>
                      {updateMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Salvando...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Salvar Alterações
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        // Reset form data
                        if (user) {
                          setFormData({
                            fullName: user.fullName || "",
                            email: user.email || "",
                            profession: user.profession || "",
                            institution: user.institution || "",
                            phone: user.phone || "",
                            gender: user.gender || "",
                            academicLevel: user.academicLevel || "",
                          });
                        }
                      }}
                    >
                      Cancelar
                    </Button>
                  </>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
