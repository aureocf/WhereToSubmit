# WhereToSubmit - TODO

## Estrutura do Banco de Dados
- [x] Criar tabela de usuários com campos estendidos (sexo, data de nascimento, celular, profissão, instituição, nível acadêmico)
- [x] Criar tabela de artigos enviados
- [x] Configurar integração com Google Sheets API

## Sistema de Autenticação e Cadastro
- [x] Implementar formulário de cadastro com validação completa
- [x] Adicionar validação de email
- [x] Adicionar validação de celular (DDI+DDD)
- [x] Adicionar validação de senha (mínimo 8 caracteres com letras e números)
- [x] Implementar sistema de login com email e senha
- [x] Criar middleware de proteção de rotas
- [x] Adicionar aceite obrigatório de Termos de Uso e Política de Privacidade

## Integração com Google Sheets
- [x] Configurar autenticação com Google Sheets API
- [x] Implementar função para enviar dados de cadastro para planilha
- [x] Criar tratamento de erro quando integração falhar
- [x] Testar envio de dados para planilha 'Cadastros - WhereToSubmit'

## Upload de Arquivos
- [x] Implementar upload de arquivo (PDF/DOCX, máximo 10MB)
- [x] Validar tipo e tamanho do arquivo
- [x] Armazenar arquivo no S3
- [x] Vincular arquivo ao usuário no banco de dados
- [x] Mostrar mensagem de sucesso após upload

## Interface do Usuário
- [x] Criar página inicial minimalista com descrição do serviço
- [x] Adicionar botões de Cadastrar, Login e Enviar artigo na home
- [x] Criar área privada do usuário
- [x] Mostrar status de envio de artigo (com data ou "Nenhum artigo enviado ainda")
- [x] Implementar design responsivo
- [x] Adicionar mensagens de feedback inteligentes

## Páginas Institucionais
- [x] Criar página de Termos de Uso
- [x] Criar página de Política de Privacidade
- [x] Adicionar links no rodapé

## Testes
- [x] Testar cadastro completo de usuário
- [x] Testar validações de formulário
- [x] Testar login e logout
- [x] Testar upload de arquivo
- [x] Testar integração com Google Sheets
- [x] Testar responsividade em diferentes dispositivos

## Confirmação por Email
- [x] Adicionar campo de token de verificação na tabela de usuários
- [x] Implementar geração de token único para verificação
- [x] Criar função para enviar email de confirmação
- [x] Criar rota/página de confirmação de email
- [x] Atualizar fluxo de cadastro para enviar email
- [x] Bloquear login de usuários não verificados
- [x] Testar envio e confirmação de email

## Bugs Reportados
- [x] Simplificar fluxo: remover confirmação por email e apenas enviar notificação de boas-vindas

## Recuperação de Senha
- [x] Adicionar campos de token de reset no banco de dados
- [x] Instalar e configurar biblioteca Resend
- [x] Implementar função de envio de email de recuperação
- [x] Criar procedimento tRPC para solicitar reset de senha
- [x] Criar procedimento tRPC para redefinir senha com token
- [x] Criar página "Esqueci minha senha"
- [x] Criar página de redefinição de senha
- [x] Adicionar link "Esqueci minha senha" no formulário de login
- [x] Testar fluxo completo de recuperação de senha

## Análise de Artigos com IA
- [x] Adicionar campos de análise na tabela de artigos (título, resumo, palavras-chave, área de pesquisa)
- [x] Criar tabela de recomendações de revistas
- [x] Instalar biblioteca para extração de texto de PDFs
- [x] Implementar função de extração de texto de PDF
- [x] Criar prompts para análise de artigos com OpenAI
- [x] Implementar função de análise de artigo com IA
- [x] Implementar geração de recomendações de revistas
- [x] Criar procedimento tRPC para análise de artigo
- [x] Atualizar dashboard para mostrar análise e recomendações
- [x] Adicionar botão "Analisar Artigo" no dashboard
- [x] Criar visualização de recomendações de revistas
- [x] Testar análise completa de artigo

## Notificações por Email Automáticas
- [x] Criar template de email de análise concluída
- [x] Implementar envio de email após análise bem-sucedida
- [x] Incluir resumo das recomendações no email
- [x] Adicionar link direto para dashboard no email
- [x] Testar envio de email de notificação

## Histórico de Artigos
- [x] Atualizar queries para buscar todos os artigos do usuário
- [x] Criar procedimento tRPC para listar todos os artigos
- [x] Criar página de histórico de artigos
- [x] Adicionar navegação para página de histórico
- [x] Implementar visualização de lista de artigos
- [x] Adicionar filtros e ordenação
- [x] Permitir visualizar análise de artigos anteriores
- [x] Testar histórico completo

## Exportação de Relatório em PDF
- [x] Instalar biblioteca de geração de PDF
- [x] Criar template de relatório profissional
- [x] Implementar geração de PDF com análise completa
- [x] Incluir recomendações formatadas no PDF
- [x] Adicionar botão de exportação no dashboard
- [x] Implementar download do PDF
- [x] Testar geração e download de PDF

## Bugs Reportados
- [x] Corrigir redirecionamento após login - usuário não consegue acessar dashboard

## Melhorias Solicitadas
- [x] Reconfigurar validação de celular para aceitar apenas formato +$$$$$$$$$$$$$ (sem espaços ou caracteres especiais)
- [x] Adicionar mensagem de erro clara para formato de celular

## Melhorias de UX - Campo de Celular
- [x] Adicionar placeholder "+5511999999999" no campo de celular
- [x] Implementar máscara que adiciona "+" automaticamente
- [x] Adicionar validação de comprimento mínimo (10 dígitos)
- [x] Criar tooltip/dica visual com exemplo do país do usuário
- [x] Implementar detecção automática de país pelo navegador

## Melhorias de UX - Formul\u00e1rio de Cadastro
- [ ] Implementar## Melhorias de UX - Formulário de Cadastro
- [x] Implementar validação de email em tempo real (verifica se já existe)
- [x] Criar procedimento tRPC para verificar disponibilidade de email
- [x] Adicionar debounce na validação de email
- [x] Criar indicador visual de força da senha com barra de progresso
- [x] Implementar cálculo de força da senha (fraca/média/forte)
- [x] Adicionar dicas específicas do que falta na senha
- [x] Implementar botão mostrar/ocultar senha com ícone de olho
- [x] Adicionar botão em ambos os campos de senha (senha e confirmação)\u00e7\u00e3o)

## Limpeza de Dados
- [x] Limpar todos os registros de usuários do banco de dados
- [x] Limpar todos os registros de artigos do banco de dados
- [x] Limpar todas as recomendações de revistas do banco de dados

## Melhorias Solicitadas
- [x] Adicionar crédito "feito pelo Dr. Aureo do Carmo Filho" abaixo do título
- [x] Corrigir título SEO (30-60 caracteres)
- [x] Adicionar meta descrição (50-160 caracteres)
- [x] Adicionar palavras-chave para SEO

## Bugs Reportados
- [x] Corrigir problema de redirecionamento após login - usuário fica na página inicial
- [x] Integrar com conta ChatGPT do usuário (chave de API da OpenAI)

## Novos Bugs Reportados
- [x] Corrigir erro "Falha ao analisar artigo" - análise de artigos não está funcionando

## Melhorias de UX - Barra de Progresso
- [x] Criar componente ProgressBar com etapas visuais
- [x] Implementar estados: Upload → Extração → Análise IA → Recomendações
- [x] Adicionar animações e feedback visual
- [x] Integrar barra de progresso no Dashboard
- [x] Testar fluxo completo de upload com progresso

## Bug Crítico - Extração de PDF
- [x] Corrigir problema de extração de texto de PDF - análise não está sendo executada

## Novas Funcionalidades - Validação e Preview
- [x] Implementar validação de tamanho máximo de arquivo (10MB)
- [x] Adicionar validação de tipo MIME (PDF e DOCX)
- [x] Criar componente de preview de PDF inline
- [x] Integrar preview no Dashboard
- [x] Adicionar feedback visual de validação no upload

## Novas Funcionalidades - DOCX, Comparação e Favoritos
- [x] Instalar biblioteca mammoth para extração de DOCX
- [x] Implementar função extractTextFromDOCX
- [x] Atualizar procedimento de análise para suportar DOCX
- [x] Criar tabela de favoritos no schema
- [x] Criar procedimentos tRPC para gerenciar favoritos
- [x] Implementar componente de tabela comparativa de revistas
- [x] Adicionar filtros por impact factor, acesso aberto e taxa de aceitação
- [x] Integrar botão de favoritar nas recomendações
- [x] Criar página ou seção de revistas favoritas
- [x] Testar extração de DOCX com arquivo real
- [x] Testar sistema de favoritos completo

## Novas Funcionalidades - Notificações, Exportação e Histórico
- [x] Criar template de email para análise concluída
- [x] Integrar envio de email no procedimento de análise
- [x] Incluir link direto e top 3 recomendações no email
- [x] Implementar função de exportação para Excel
- [x] Implementar função de exportação para CSV
- [x] Criar interface de seleção de campos para exportação
- [x] Criar página de histórico de análises
- [x] Adicionar filtros por status e data no histórico
- [x] Implementar busca por título no histórico
- [x] Testar notificação por email completa
- [x] Testar exportação Excel/CSV com dados reais
- [x] Testar navegação e filtros do histórico

## Novas Funcionalidades - Estatísticas e ORCID
- [x] Criar procedimento para obter estatísticas do usuário
- [x] Calcular métricas: total de artigos, revistas recomendadas, áreas frequentes
- [x] Implementar componente de cards de estatísticas
- [x] Adicionar gráfico de artigos por área de pesquisa
- [x] Adicionar gráfico de análises ao longo do tempo
- [x] Integrar estatísticas no Dashboard
- [x] Pesquisar API e OAuth do ORCID
- [x] Criar procedimento de autenticação ORCID
- [x] Adicionar campo orcidId na tabela users
- [x] Implementar importação de perfil ORCID
- [x] Criar componente de vinculação ORCID no Dashboard
- [x] Testar fluxo completo de vinculação ORCID
- [x] Testar importação de dados do perfil ORCID

## Bug Crítico Reportado
- [x] Corrigir erro persistente na análise de artigos - continua falhando

## Nova Funcionalidade - Deletar Artigo
- [x] Criar procedimento tRPC para deletar artigo
- [x] Adicionar botão "Deletar Artigo" no Dashboard
- [x] Implementar confirmação antes de deletar
- [x] Atualizar interface após deletar para mostrar upload novamente

## Tarefas Urgentes
- [x] Remover funcionalidade ORCID completamente do sistema
- [x] Corrigir problema persistente de análise de PDF que não está funcionando

## Novas Funcionalidades - Feedback e Perfil
- [x] Adicionar toasts de progresso durante análise (Extraindo → Analisando → Gerando)
- [x] Melhorar feedback visual em cada etapa da análise
- [x] Criar procedimento backend para atualizar perfil do usuário
- [x] Implementar página de perfil com formulário de edição
- [x] Adicionar validação de dados no formulário de perfil
- [x] Mostrar resumo de atividade na página de perfil

## Bug Reportado
- [x] Corrigir problema ao deletar PDF - interface não atualiza automaticamente, precisa relogar

## Bug Crítico - Análise Falhando
- [x] Investigar e corrigir erro "Falha ao analisar artigo" que persiste - Solução: extrair texto durante upload

## Bug Crítico URGENTE - Extração Falhando
- [x] Corrigir extração de texto durante upload - usando child_process com pdftotext
- [x] Corrigir schema JSON da OpenAI para modo strict (todos os campos obrigatórios)
- [ ] Corrigir visualização de PDF criando endpoint que serve arquivos via URL assinada

## Novas Funcionalidades Solicitadas
- [x] Permitir enviar múltiplos artigos (backend já suporta com getAll)
- [x] Aumentar recomendações de 5 para 10-20 revistas
- [x] Adicionar campo: tempo médio entre envio e publicação
- [x] Adicionar campo: Qualis (classificação brasileira)
- [x] Adicionar campo: índice de rejeição de artigos
- [x] Adicionar campo: preço para publicar em reais (conversão automática USD→BRL)
- [x] Implementar API de cotação de câmbio para converter preços
- [ ] Atualizar interface para mostrar todos os artigos do usuário
- [ ] Atualizar tabela de recomendações com novos campos

## Bug Reportado - Upload DOCX
- [x] Corrigir erro "Data too long for column 'extractedText'" ao enviar DOCX grande
- [x] Aumentar limite do campo extractedText no banco de dados para LONGTEXT

## Melhorias Solicitadas - Tabela de Recomendações
- [x] Adicionar coluna Qualis na tabela de recomendações
- [x] Aumentar quantidade de recomendações para 25-50 revistas (atualmente 10-20)
- [x] Atualizar prompt da IA para gerar mais recomendações

## Melhorias Solicitadas - Interface e Exportações
- [x] Adicionar "por Dr. Aureo do Carmo Filho" abaixo do título WhereToSubmit no cabeçalho
- [x] Implementar botão para analisar novo artigo (permitir múltiplos artigos)
- [x] Atualizar exportação PDF com novos campos (Qualis, tempo, taxa, preço)
- [x] Atualizar exportação Excel com novos campos
- [x] Atualizar exportação CSV com novos campos

## Correções e Melhorias - Taxas de Rejeição e Ordenação
- [x] Atualizar prompt da IA para gerar taxas de rejeição realistas (70-95% para alto impacto, 30-70% para médio/baixo)
- [x] Adicionar ordenação por Qualis na tabela de recomendações
- [x] Adicionar ordenação por Taxa de Rejeição na tabela
- [x] Adicionar ordenação por Tempo de Publicação na tabela

## Bug - Botão Analisar Novo Artigo
- [x] Corrigir botão "Analisar Novo Artigo" que não abre formulário de upload após confirmação
- [x] Implementar estado para controlar exibição do artigo atual vs formulário de upload

## Bug - Campos Faltando no PDF
- [x] Verificar se campos Qualis, Taxa de Rejeição, Tempo de Publicação e Preço aparecem no PDF
- [x] Código do PDF já está correto - precisa apenas de nova análise com prompt atualizado

## Melhoria - Recomendações por Nível Acadêmico
- [x] Ajustar prompt da IA para considerar nível acadêmico ao recomendar revistas
- [x] Graduação: incluir mais B3, B4, C (mais acessíveis)
- [x] Mestrado: foco em B1, B2, B3 com algumas A3, A4
- [x] Doutorado: priorizar A1, A2, A3 com algumas B1
- [x] Pós-Doutorado: foco em A1, A2 (alto impacto)

## Mudança - Excluir Revistas Qualis C
- [x] Remover revistas Qualis C das recomendações para todos os níveis acadêmicos
- [x] Atualizar prompt da IA para nunca sugerir revistas classificadas como C

## Bug - Erro ao Analisar PDF de 8MB
- [x] Investigar logs para identificar causa do erro
- [x] Adicionar truncamento inteligente de texto (limite 50.000 caracteres)
- [x] Melhorar mensagens de erro para serem mais específicas
- [x] Adicionar logs detalhados para debug

## Melhorias de SEO
- [x] Atualizar título da página para 30-60 caracteres (59 caracteres)
- [x] Adicionar meta description otimizada (155 caracteres)
- [x] Adicionar meta keywords com termos relevantes (Qualis, fator impacto, IA)
- [x] Adicionar Open Graph tags (og:title, og:description, og:image, og:url)
- [x] Adicionar Twitter Card tags (summary_large_image)

## Bug - Erro ao Analisar PDF de 1,55MB
- [x] Verificar logs detalhados do erro
- [x] Identificar causa raiz (duplo truncamento: 8k na função analyzeArticleWithAI)
- [x] Aumentar limite de 8.000 para 30.000 caracteres na análise
- [x] Remover botão "Visualizar PDF" que não funciona

## Bug - Layout Mobile
- [x] Adicionar espaçamento entre título e botões login/cadastro no mobile (gap-4)
- [x] Centralizar botões login/cadastro na versão mobile (flex-col no mobile, flex-row no desktop)

## Bug - Erro na Extração de Texto PDF 534KB
- [x] Adicionar logs detalhados em cada etapa da extração
- [x] Melhorar tratamento de erros com mensagens específicas
- [x] Verificar existência do arquivo de saída antes de ler
- [x] Descoberta: Erro específico de PDFs (DOCX funciona)
- [x] Descoberta: Upload funciona, erro ocorre na análise
- [x] Descoberta: Nenhum log aparece no servidor (timeout no frontend)
- [x] Adicionar log no início do procedimento de análise
- [x] Aumentar timeout do tRPC de padrão para 5 minutos

## Nova Funcionalidade - Análise por Texto Colado
- [x] Atualizar schema do banco para tornar campos de arquivo opcionais
- [x] Adicionar campo submissionType (file | text) no schema
- [x] Criar interface com tabs: "Upload de Arquivo" vs "Colar Texto"
- [x] Adicionar textarea para título, abstract e palavras-chave
- [x] Implementar procedimento submitText que aceita texto direto
- [x] Corrigir erros de TypeScript com campos opcionais
- [ ] Testar fluxo completo de análise por texto

## Bug Crítico - Erro em 2 Segundos ao Analisar PDF
- [ ] Erro acontece em 2 segundos (muito rápido para ser timeout)
- [ ] Nenhum log aparece no servidor (request não chega)
- [ ] Nenhum erro no console do browser
- [ ] Adicionar logs detalhados no frontend (onError da mutation)
- [ ] Verificar se erro está sendo capturado silenciosamente

## Bug Crítico - Erro 500 Antes do Procedimento
- [ ] Adicionar logs no middleware do tRPC para capturar erro
- [ ] Verificar context.ts para ver se há erro na autenticação
- [ ] Verificar validação do input (articleId)
- [ ] Identificar por que procedimento não é executado
- [ ] Descoberta: Erro 500 (Internal Server Error) do servidor
- [ ] Descoberta: Nenhum log aparece mesmo com console.log no início do procedimento

## Bug Crítico FINAL - Erro 500 ao Analisar Arquivos
- [x] Corrigir verificação de fileKey e mimeType que podem ser null
- [x] Adicionar verificações robustas antes de chamar storageGet (typeof === 'string')
- [x] Adicionar logs detalhados para debug
- [ ] Testar análise de PDF e DOCX após correção

## Simplificação - Remover Upload de Arquivos
- [x] Remover tabs do componente ArticleUpload
- [x] Manter apenas textarea para entrada de texto
- [x] Simplificar interface com Card limpo e intuitivo
- [x] Atualizar textos da interface (Home) para refletir mudança

## Atualização de Texto - Seção "Como Funciona"
- [x] Atualizar texto de "Faça o upload do seu artigo..." para "Cole o texto do seu artigo (título, abstract, palavras-chave)"

## Integração Automática com Google Sheets - Artigos
- [x] Criar função sendArticleToGoogleSheets para enviar artigos automaticamente
- [x] Adicionar integração no procedimento submitText
- [x] Configurar criação automática da aba "Artigos Enviados" na planilha existente
- [x] Criar procedimento tRPC para sincronizar artigos existentes (one-time sync)
- [x] Testar sincronização - 8 artigos enviados com sucesso ao Google Sheets

## Nova Aba Google Sheets - Recomendações de Revistas
- [x] Consultar estrutura de dados das recomendações no banco
- [x] Criar função sendRecommendationsToGoogleSheets
- [x] Integrar envio automático ao salvar recomendações
- [x] Criar aba "Recomendações de Revistas" no Google Sheets
- [x] Integração automática funcional - novas recomendações serão enviadas automaticamente

## Exportação de Recomendações em PDF
- [x] Criar endpoint tRPC para gerar PDF de recomendações
- [x] Implementar layout do PDF com dados do artigo e revistas
- [x] Adicionar botão "Exportar PDF" na página de resultados
- [x] Funcionalidade completa e operacional

## Histórico de Submissões
- [x] Criar tabela submission_history no schema
- [x] Adicionar campos: recommendationId, status, submissionDate, responseDate, notes
- [x] Criar procedimentos tRPC: updateStatus, getForRecommendation, getAll, delete
- [x] Adicionar UI para marcar status nas recomendações (SubmissionStatusSelect)
- [x] Integrar seleção de status na tabela de recomendações
- [x] Sistema completo e funcional com 8 status diferentes

## Recriar Planilha Google Sheets
- [x] Criar nova planilha "Cadastros - WhereToSubmit" no Google Drive
- [x] Atualizar secret GOOGLE_SHEETS_SPREADSHEET_ID com novo ID
- [x] Sincronizar artigos existentes para a nova planilha (19 artigos)
- [x] Sincronizar recomendações existentes para a nova planilha (468 recomendações)
- [x] Planilha totalmente funcional e sincronizada

## Integração Automática - Cadastro de Usuários ao Google Sheets
- [x] Verificar onde usuários são cadastrados no sistema
- [x] Função sendToGoogleSheets já existe e está integrada
- [x] Envio automático já implementado no processo de cadastro
- [x] Sincronizar usuários existentes para a planilha (31 usuários)
- [x] Sistema funcional - novos cadastros serão enviados automaticamente

## BUG: Novos Usuários Não Aparecem na Planilha
- [x] Verificar logs do servidor para erros de Google Sheets
- [x] Identificar problema: código usava ID antigo da planilha
- [x] Atualizar SPREADSHEET_ID hardcoded em 3 arquivos (googleSheets.ts, googleSheetsArticles.ts, googleSheetsRecommendations.ts)
- [x] Sincronizar usuário faltante (brunofarnetano@yahoo.com.br)
- [x] Bug resolvido - novos cadastros funcionarão automaticamente

## BUG: Artigos e Recomendações Não Aparecem na Planilha
- [x] Verificar últimos artigos e recomendações no banco de dados
- [x] Sincronizar 27 artigos para a planilha (incluindo 3 novos de 21/02)
- [x] Sincronizar 673 recomendações para a planilha
- [x] Planilha totalmente atualizada com todos os dados
