import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createUser, getUserByEmail, getLatestArticle, getAllArticles, createArticle, deleteArticle, setPasswordResetToken, getUserByResetToken, resetUserPassword, updateArticleAnalysis, updateArticleStatus, saveJournalRecommendations, getJournalRecommendations, getArticleById, addFavoriteJournal, removeFavoriteJournal, getFavoriteJournals, isFavoriteJournal, getUserStatistics, updateUserProfile } from "./db";
import { sendToGoogleSheets, formatGender, formatAcademicLevel } from "./googleSheets";
import { sendArticleToGoogleSheets } from "./googleSheetsArticles";
import { sendRecommendationToGoogleSheets } from "./googleSheetsRecommendations";
import { generateRecommendationsPDF } from "./pdfGenerator";
import { storagePut, storageGet } from "./storage";
import { nanoid } from "nanoid";
import { sendWelcomeEmail, notifyUserRegistration, sendPasswordResetEmail, sendPasswordResetConfirmationEmail, sendAnalysisCompleteEmail } from "./email";

import { extractTextFromArticle, analyzeArticleWithAI, generateJournalRecommendations } from "./articleAnalysis";
import { TRPCError } from "@trpc/server";
import { execSync } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { convertUSDtoBRL } from "./currencyConverter";

// Password hashing utilities
async function hashPassword(password: string): Promise<string> {
  // Simple hash for demo - in production use bcrypt or similar
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    register: publicProcedure
      .input(
        z.object({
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
          termsAccepted: z.boolean().refine(val => val === true, "Você deve aceitar os Termos de Uso e Política de Privacidade"),
        })
      )
      .mutation(async ({ input }) => {
        // Check if user already exists
        const existingUser = await getUserByEmail(input.email);
        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Este email já está cadastrado",
          });
        }

        // Hash password
        const hashedPassword = await hashPassword(input.password);

        // Create user with unique openId
        const openId = `local_${nanoid()}`;
        await createUser({
          openId,
          name: input.fullName,
          fullName: input.fullName,
          email: input.email,
          gender: input.gender,
          birthDate: input.birthDate,
          phone: input.phone,
          profession: input.profession,
          institution: input.institution,
          academicLevel: input.academicLevel,
          password: hashedPassword,
          termsAccepted: new Date(),
          loginMethod: "local",
          emailVerified: new Date(), // Auto-verify since we're not using email confirmation
        });

        // Send to Google Sheets
        const sheetSuccess = await sendToGoogleSheets({
          fullName: input.fullName,
          gender: formatGender(input.gender),
          email: input.email,
          birthDate: input.birthDate,
          phone: input.phone,
          profession: input.profession,
          institution: input.institution,
          academicLevel: formatAcademicLevel(input.academicLevel),
          registrationDate: new Date().toISOString().split('T')[0],
          verificationStatus: "Email",
        });

        if (!sheetSuccess) {
          console.warn("[Registration] Failed to send data to Google Sheets");
        }

        // Notify user about successful registration
        await notifyUserRegistration(input.email, input.fullName);

        return {
          success: true,
          message: "✅ Cadastro realizado com sucesso! Você já pode fazer login.",
        };
      }),
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email("Email inválido"),
          password: z.string().min(1, "Senha é obrigatória"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const user = await getUserByEmail(input.email);
        
        if (!user || !user.password) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Email ou senha incorretos",
          });
        }

        const isValid = await verifyPassword(input.password, user.password);
        if (!isValid) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Email ou senha incorretos",
          });
        }

        // Email verification removed - users can login immediately after registration

        // Create session JWT token
        const { sdk } = await import("./_core/sdk");
        const sessionToken = await sdk.createSessionToken(`custom-${user.id}`, {
          name: user.fullName || user.name || "",
          expiresInMs: 365 * 24 * 60 * 60 * 1000, // 1 year
        });

        // Set session cookie
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, { 
          ...cookieOptions, 
          maxAge: 365 * 24 * 60 * 60 * 1000 // 1 year in milliseconds
        });

        return {
          success: true,
          user: {
            id: user.id,
            email: user.email,
            name: user.fullName || user.name,
          },
        };
      }),
    requestPasswordReset: publicProcedure
      .input(
        z.object({
          email: z.string().email("Email inválido"),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserByEmail(input.email);
        
        // Always return success even if user doesn't exist (security best practice)
        if (!user) {
          return {
            success: true,
            message: "Se o email existir em nossa base, você receberá um link de recuperação.",
          };
        }

        // Generate reset token
        const resetToken = nanoid(32);
        const resetTokenExpiry = new Date();
        resetTokenExpiry.setHours(resetTokenExpiry.getHours() + 1); // 1 hour

        // Save token to database
        await setPasswordResetToken(input.email, resetToken, resetTokenExpiry);

        // Send reset email
        const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
        const host = process.env.VITE_APP_URL || 'localhost:3000';
        const baseUrl = `${protocol}://${host}`;
        
        const emailSent = await sendPasswordResetEmail(
          input.email,
          user.fullName || user.name || 'Usuário',
          resetToken,
          baseUrl
        );

        if (!emailSent) {
          console.warn("[Password Reset] Failed to send reset email");
        }

        return {
          success: true,
          message: "Se o email existir em nossa base, você receberá um link de recuperação.",
        };
      }),
    resetPassword: publicProcedure
      .input(
        z.object({
          token: z.string(),
          newPassword: z.string()
            .min(8, "Use no mínimo 8 caracteres com letras e números")
            .regex(/[a-zA-Z]/, "Senha deve conter letras")
            .regex(/[0-9]/, "Senha deve conter números"),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserByResetToken(input.token);
        
        if (!user) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Token de recuperação inválido ou expirado.",
          });
        }

        // Check if token is expired
        if (user.resetPasswordTokenExpiry && new Date() > user.resetPasswordTokenExpiry) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Token de recuperação expirado. Solicite um novo link.",
          });
        }

        // Hash new password
        const hashedPassword = await hashPassword(input.newPassword);

        // Update password and clear reset token
        await resetUserPassword(user.id, hashedPassword);

        // Send confirmation email
        if (user.email && user.fullName) {
          await sendPasswordResetConfirmationEmail(user.email, user.fullName);
        }

        return {
          success: true,
          message: "✅ Senha redefinida com sucesso! Você já pode fazer login.",
        };
      }),
    checkEmailAvailability: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .query(async ({ input }) => {
        const existingUser = await getUserByEmail(input.email);
        return {
          available: !existingUser,
          message: existingUser ? "Este email já está em uso" : "Email disponível",
        };
      }),
    updateProfile: protectedProcedure
      .input(z.object({
        fullName: z.string().min(3).optional(),
        email: z.string().email().optional(),
        profession: z.string().min(2).optional(),
        institution: z.string().min(2).optional(),
        phone: z.string().regex(/^\+\d+$/).min(11).optional(),
        gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
        academicLevel: z.enum(["graduation", "lato_sensu", "professional_masters", "academic_masters", "professional_doctorate", "academic_doctorate", "postdoctorate"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),
  }),



  articles: router({
    upload: protectedProcedure
      .input(
        z.object({
          fileName: z.string(),
          fileData: z.string(), // base64 encoded file
          mimeType: z.string(),
          fileSize: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Validate file size (10MB max)
        const maxSize = 10 * 1024 * 1024; // 10MB in bytes
        if (input.fileSize > maxSize) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Apenas PDF ou DOCX de até 10MB são aceitos.",
          });
        }

        // Validate file type
        const allowedTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
        if (!allowedTypes.includes(input.mimeType)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Apenas PDF ou DOCX de até 10MB são aceitos.",
          });
        }

        // Convert base64 to buffer
        const buffer = Buffer.from(input.fileData, 'base64');

        // Generate unique file key
        const fileExtension = input.mimeType === "application/pdf" ? "pdf" : "docx";
        const fileKey = `articles/${ctx.user.id}/${nanoid()}.${fileExtension}`;

        try {
          console.log("[Article Upload] Starting upload for user", ctx.user.id);
          
          // Upload to S3
          console.log("[Article Upload] Uploading to S3:", fileKey);
          const { url } = await storagePut(fileKey, buffer, input.mimeType);
          console.log("[Article Upload] S3 upload successful:", url);

          // Extract text immediately from buffer using pdftotext
          console.log("[Article Upload] Extracting text from file...");
          let extractedText: string | null = null;
          try {
            // Save buffer to temp file
            const tempPath = `/tmp/${nanoid()}.${fileExtension}`;
            writeFileSync(tempPath, buffer);
            
            // Extract text using pdftotext or mammoth
            if (input.mimeType === 'application/pdf') {
              const textOutput = execSync(`pdftotext "${tempPath}" - 2>/dev/null`, { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 });
              extractedText = textOutput.trim();
            } else if (input.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
              const mammoth = await import('mammoth');
              const result = await mammoth.extractRawText({ path: tempPath });
              extractedText = result.value;
            }
            
            console.log("[Article Upload] Text extracted:", extractedText?.length || 0, "characters");
            
            // Clean up temp file
            unlinkSync(tempPath);
          } catch (extractError) {
            console.error("[Article Upload] Failed to extract text:", extractError);
            // Continue without extracted text - will try again during analysis
          }

          // Save to database
          console.log("[Article Upload] Saving to database...");
          await createArticle({
            userId: ctx.user.id,
            fileName: input.fileName,
            fileKey,
            fileUrl: url,
            fileSize: input.fileSize,
            mimeType: input.mimeType,
            extractedText,
          });
          console.log("[Article Upload] Database save successful");

          return {
            success: true,
            message: "✅ Arquivo recebido com sucesso. Clique em 'Analisar artigo' para continuar.",
            url,
          };
        } catch (error) {
          console.error("[Article Upload] Error:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao fazer upload do artigo. Tente novamente.",
          });
        }
      }),
    
    submitText: protectedProcedure
      .input(
        z.object({
          text: z.string().min(100, "O texto deve ter pelo menos 100 caracteres"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          console.log("[Article Text Submit] Starting text submission for user", ctx.user.id);
          console.log("[Article Text Submit] Text length:", input.text.length, "characters");

          // Save to database without file
          await createArticle({
            userId: ctx.user.id,
            fileName: null,
            fileKey: null,
            fileUrl: null,
            fileSize: null,
            mimeType: null,
            extractedText: input.text,
            submissionType: "text",
          });
          console.log("[Article Text Submit] Database save successful");

          // Get the article we just created to send to Google Sheets
          const article = await getLatestArticle(ctx.user.id);
          if (article) {
            // Send to Google Sheets asynchronously (don't wait for it)
            sendArticleToGoogleSheets({
              id: article.id,
              userId: article.userId,
              title: article.title,
              academicLevel: (ctx.user.academicLevel as string) || 'undergraduate',
              submissionType: (article.submissionType as string) || 'text',
              analysisStatus: (article.analysisStatus as string) || 'pending',
              uploadedAt: article.uploadedAt,
              extractedText: article.extractedText,
            }).catch(error => {
              console.error("[Article Text Submit] Failed to send to Google Sheets:", error);
            });
          }

          return {
            success: true,
            message: "✅ Texto recebido com sucesso. Clique em 'Analisar artigo' para continuar.",
          };
        } catch (error) {
          console.error("[Article Text Submit] Error:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao enviar texto. Tente novamente.",
          });
        }
      }),
    
    getLatest: protectedProcedure.query(async ({ ctx }) => {
      const article = await getLatestArticle(ctx.user.id);
      return article;
    }),
    getAll: protectedProcedure.query(async ({ ctx }) => {
      const articles = await getAllArticles(ctx.user.id);
      return articles;
    }),
    analyze: protectedProcedure
      .input(
        z.object({
          articleId: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        console.log('[Article Analysis] Procedure called with articleId:', input.articleId);
        console.log('[Article Analysis] User:', ctx.user.id, ctx.user.email);
        
        // Get article
        const article = await getArticleById(input.articleId);
        
        if (!article) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Artigo não encontrado.",
          });
        }

        // Check if user owns the article
        if (article.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para analisar este artigo.",
          });
        }

        // Check if already analyzed
        if (article.analyzed) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Este artigo já foi analisado.",
          });
        }

        console.log("[Article Analysis] Starting analysis for article:", input.articleId);
        console.log("[Article Analysis] Article details:", {
          id: article.id,
          fileName: article.fileName,
          mimeType: article.mimeType,
          hasExtractedText: !!article.extractedText,
          extractedTextLength: article.extractedText?.length || 0
        });

        try {
          let text: string;
          
          // Check if text was already extracted during upload
          if (article.extractedText && article.extractedText.length > 100) {
            console.log("[Article Analysis] Using pre-extracted text:", article.extractedText.length, "characters");
            text = article.extractedText;
          } else if (article.fileKey && article.mimeType && typeof article.fileKey === 'string' && typeof article.mimeType === 'string') {
            // Need to extract text from file now
            console.log("[Article Analysis] No pre-extracted text, extracting from file now...");
            console.log("[Article Analysis] FileKey:", article.fileKey, "MimeType:", article.mimeType);
            await updateArticleStatus(input.articleId, 'extracting');
            
            // Get signed URL for file access
            console.log("[Article Analysis] Getting signed URL for:", article.fileKey);
            const { url: signedUrl } = await storageGet(article.fileKey);
            console.log("[Article Analysis] Signed URL obtained:", signedUrl);
            
            // Extract text from article (PDF or DOCX)
            text = await extractTextFromArticle(signedUrl, article.mimeType);
            
            if (!text || text.length < 100) {
              throw new TRPCError({
                code: "BAD_REQUEST",
                message: "N\u00e3o foi poss\u00edvel extrair texto do arquivo. O arquivo pode estar vazio, corrompido ou protegido.",
              });
            }
          } else {
            // No text and no file - this shouldn't happen
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Artigo sem conte\u00fado. Por favor, envie novamente.",
            });
          }

          // Truncate text if too long (to avoid token limits)
          const MAX_CHARS = 50000; // ~12,500 tokens (safe limit for analysis)
          if (text.length > MAX_CHARS) {
            console.log(`[Article Analysis] Text too long (${text.length} chars), truncating to ${MAX_CHARS}`);
            text = text.substring(0, MAX_CHARS) + '\n\n[... texto truncado para análise ...]';
          }
          
          // Update status: analyzing
          await updateArticleStatus(input.articleId, 'analyzing');
          
          // Analyze with AI
          const analysis = await analyzeArticleWithAI(text);

          // Save analysis to database
          await updateArticleAnalysis(input.articleId, {
            title: analysis.title,
            abstract: analysis.abstract,
            keywords: analysis.keywords.join(', '),
            researchArea: analysis.researchArea,
            methodology: analysis.methodology,
            academicLevel: analysis.academicLevel,
          });

          // Update status: generating recommendations
          await updateArticleStatus(input.articleId, 'generating_recommendations');
          
          // Generate journal recommendations
          const recommendations = await generateJournalRecommendations(analysis);

          // Save recommendations to database with currency conversion
          const recsToSave = await Promise.all(recommendations.map(async rec => {
            const publicationFeeBRL = rec.publicationFeeUSD ? await convertUSDtoBRL(rec.publicationFeeUSD) : null;
            
            return {
              articleId: input.articleId,
              journalName: rec.journalName,
              issn: rec.issn || null,
              publisher: rec.publisher || null,
              impactFactor: rec.impactFactor ? String(rec.impactFactor) : null,
              scope: rec.scope || null,
              submissionUrl: rec.submissionUrl || null,
              matchScore: rec.matchScore,
              reasoning: rec.reasoning,
              publicationTime: rec.publicationTime || null,
              qualis: rec.qualis || null,
              rejectionRate: rec.rejectionRate || null,
              publicationFeeUSD: rec.publicationFeeUSD ? String(rec.publicationFeeUSD) : null,
              publicationFeeBRL: publicationFeeBRL,
            };
          }));
          await saveJournalRecommendations(input.articleId, recsToSave);

          // Send recommendations to Google Sheets asynchronously
          const articleForSheets = await getArticleById(input.articleId);
          if (articleForSheets) {
            // Get saved recommendations with IDs from database
            const savedRecommendations = await getJournalRecommendations(input.articleId);
            
            // Send each recommendation to Google Sheets
            savedRecommendations.forEach(rec => {
              sendRecommendationToGoogleSheets({
                id: rec.id,
                articleId: rec.articleId,
                articleTitle: articleForSheets.title || undefined,
                journalName: rec.journalName,
                qualis: rec.qualis || null,
                impactFactor: rec.impactFactor || null,
                rejectionRate: rec.rejectionRate || null,
                publicationTime: rec.publicationTime || null,
                matchScore: rec.matchScore || null,
                publicationFeeUSD: rec.publicationFeeUSD || null,
                publicationFeeBRL: rec.publicationFeeBRL || null,
                reasoning: rec.reasoning || null,
                submissionUrl: rec.submissionUrl || null,
              }).catch(error => {
                console.error('[Article Analysis] Failed to send recommendation to Google Sheets:', error);
              });
            });
          }

          // Send email notification
          if (ctx.user.email) {
            const dashboardUrl = `${process.env.VITE_FRONTEND_FORGE_API_URL || 'http://localhost:3000'}/dashboard`;
            await sendAnalysisCompleteEmail({
              to: ctx.user.email,
              userName: ctx.user.name || 'Pesquisador',
              articleTitle: analysis.title,
              researchArea: analysis.researchArea,
              recommendationsCount: recommendations.length,
              dashboardUrl,
            });
          }

          // Update status: complete
          await updateArticleStatus(input.articleId, 'complete');
          
          return {
            success: true,
            message: "✅ Análise concluída! Veja as recomendações de revistas abaixo.",
            analysis,
            recommendations,
          };
        } catch (error) {
          console.error('[Article Analysis] ===== ERROR CAUGHT =====');
          console.error('[Article Analysis] Error object:', error);
          console.error('[Article Analysis] Error type:', typeof error);
          console.error('[Article Analysis] Error constructor:', error?.constructor?.name);
          
          // Provide more specific error messages
          let errorMessage = "Falha ao analisar artigo. Tente novamente.";
          if (error instanceof Error) {
            console.error('[Article Analysis] Error details:', error.message, error.stack);
            if (error.message.includes('token') || error.message.includes('length')) {
              errorMessage = "Arquivo muito grande. Tente um PDF menor ou com menos páginas.";
            } else if (error.message.includes('timeout')) {
              errorMessage = "Análise demorou muito tempo. Tente novamente ou use um arquivo menor.";
            } else if (error.message.includes('extract')) {
              errorMessage = "Não foi possível extrair texto do PDF. Verifique se o arquivo não está corrompido.";
            }
          }
          
          // Update status: error
          await updateArticleStatus(
            input.articleId, 
            'error',
            error instanceof Error ? error.message : 'Erro desconhecido'
          );
          
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: errorMessage,
          });
        }
      }),
    getRecommendations: protectedProcedure
      .input(
        z.object({
          articleId: z.number(),
        })
      )
      .query(async ({ input, ctx }) => {
        // Get article
        const article = await getArticleById(input.articleId);
        
        if (!article) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Artigo não encontrado.",
          });
        }

        // Check if user owns the article
        if (article.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para ver as recomendações deste artigo.",
          });
        }

        // Get recommendations
        const recommendations = await getJournalRecommendations(input.articleId);

        return {
          article,
          recommendations,
        };
      }),
    exportPDF: protectedProcedure
      .input(
        z.object({
          articleId: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Get article
        const article = await getArticleById(input.articleId);
        
        if (!article) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Artigo não encontrado.",
          });
        }

        // Check if user owns the article
        if (article.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para exportar este artigo.",
          });
        }

        // Get recommendations
        const recommendations = await getJournalRecommendations(input.articleId);
        
        if (recommendations.length === 0) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Este artigo ainda não possui recomendações. Analise o artigo primeiro.",
          });
        }

        // Generate PDF
        const pdfBuffer = await generateRecommendationsPDF(
          {
            title: article.title,
            abstract: article.abstract,
            keywords: article.keywords,
            researchArea: article.researchArea,
            academicLevel: article.academicLevel,
          },
          recommendations
        );

        // Convert buffer to base64 for transmission
        const pdfBase64 = pdfBuffer.toString('base64');

        return {
          success: true,
          pdfData: pdfBase64,
          fileName: `recomendacoes-${article.title?.substring(0, 30) || 'artigo'}.pdf`,
        };
      }),
    delete: protectedProcedure
      .input(
        z.object({
          articleId: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await deleteArticle(input.articleId, ctx.user.id);
        
        return {
          success: true,
          message: "✅ Artigo deletado com sucesso.",
        };
      }),
    getSignedUrl: protectedProcedure
      .input(
        z.object({
          articleId: z.number(),
        })
      )
      .query(async ({ input, ctx }) => {
        // Get article
        const article = await getArticleById(input.articleId);
        
        if (!article) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Artigo não encontrado.",
          });
        }

        // Check if user owns the article
        if (article.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Você não tem permissão para acessar este artigo.",
          });
        }

        // Get signed URL
        if (!article.fileKey) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Artigo não possui arquivo associado.",
          });
        }
        const { url } = await storageGet(article.fileKey);
        
        return {
          url,
          fileName: article.fileName,
          mimeType: article.mimeType,
        };
      }),
  }),
  
  favorites: router({
    /**
     * Add journal to favorites
     */
    add: protectedProcedure
      .input(z.object({
        recommendationId: z.number(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const success = await addFavoriteJournal(ctx.user.id, input.recommendationId, input.notes);
        
        if (!success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao adicionar favorito.",
          });
        }
        
        return { message: "⭐ Revista adicionada aos favoritos!" };
      }),
    
    /**
     * Remove journal from favorites
     */
    remove: protectedProcedure
      .input(z.object({
        recommendationId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const success = await removeFavoriteJournal(ctx.user.id, input.recommendationId);
        
        if (!success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao remover favorito.",
          });
        }
        
        return { message: "Favorito removido." };
      }),
    
    /**
     * Get user's favorite journals
     */
    list: protectedProcedure
      .query(async ({ ctx }) => {
        const favorites = await getFavoriteJournals(ctx.user.id);
        return favorites;
      }),
    
    /**
     * Check if journal is favorited
     */
    check: protectedProcedure
      .input(z.object({
        recommendationId: z.number(),
      }))
      .query(async ({ ctx, input }) => {
        const isFavorite = await isFavoriteJournal(ctx.user.id, input.recommendationId);
        return { isFavorite };
      }),
  }),
  
  stats: router({
    /**
     * Get user statistics
     */
    get: protectedProcedure
      .query(async ({ ctx }) => {
        const stats = await getUserStatistics(ctx.user.id);
        
        if (!stats) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao obter estatísticas.",
          });
        }
        
        return stats;
      }),
  }),
  
  submissionHistory: router({
    /**
     * Update submission status for a recommendation
     */
    updateStatus: protectedProcedure
      .input(
        z.object({
          recommendationId: z.number(),
          status: z.enum([
            "not_submitted",
            "preparing",
            "submitted",
            "under_review",
            "revision_requested",
            "accepted",
            "rejected",
            "withdrawn",
          ]),
          submissionDate: z.string().optional(),
          responseDate: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { upsertSubmissionHistory } = await import('./submissionHistory');
        
        const result = await upsertSubmissionHistory(
          ctx.user.id,
          input.recommendationId,
          input.status,
          input.submissionDate,
          input.responseDate,
          input.notes
        );
        
        if (!result) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao atualizar status de submissão.",
          });
        }
        
        return {
          success: true,
          message: "✅ Status atualizado com sucesso!",
        };
      }),
    
    /**
     * Get submission history for a specific recommendation
     */
    getForRecommendation: protectedProcedure
      .input(
        z.object({
          recommendationId: z.number(),
        })
      )
      .query(async ({ input, ctx }) => {
        const { getSubmissionHistoryForRecommendation } = await import('./submissionHistory');
        
        const history = await getSubmissionHistoryForRecommendation(
          ctx.user.id,
          input.recommendationId
        );
        
        return history;
      }),
    
    /**
     * Get all submission history for current user
     */
    getAll: protectedProcedure
      .query(async ({ ctx }) => {
        const { getAllSubmissionHistory } = await import('./submissionHistory');
        
        const history = await getAllSubmissionHistory(ctx.user.id);
        
        return history;
      }),
    
    /**
     * Delete submission history
     */
    delete: protectedProcedure
      .input(
        z.object({
          recommendationId: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { deleteSubmissionHistory } = await import('./submissionHistory');
        
        const success = await deleteSubmissionHistory(
          ctx.user.id,
          input.recommendationId
        );
        
        if (!success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao deletar histórico.",
          });
        }
        
        return {
          success: true,
          message: "✅ Histórico deletado com sucesso!",
        };
      }),
  }),
  
  admin: router({
    /**
     * Sync all existing articles to Google Sheets (one-time operation)
     * This creates the "Artigos Enviados" sheet and populates it with existing data
     */
    syncArticlesToSheets: protectedProcedure
      .mutation(async ({ ctx }) => {
        try {
          // Get all articles from database (admin sees all user's articles)
          const allArticles = await getAllArticles(ctx.user.id);
          
          if (allArticles.length === 0) {
            return {
              success: true,
              message: "Nenhum artigo para sincronizar.",
              syncedCount: 0,
            };
          }

          // Import sync function
          const { syncAllArticlesToGoogleSheets } = await import('./googleSheetsArticles');
          
          // Transform articles to match expected format
          const articlesData = allArticles.map(article => ({
            id: article.id,
            userId: article.userId,
            title: article.title,
            academicLevel: 'undergraduate', // Default since we don't have user data here
            submissionType: (article.submissionType as string) || 'text',
            analysisStatus: (article.analysisStatus as string) || 'pending',
            uploadedAt: article.uploadedAt,
            extractedText: article.extractedText,
          }));
          
          // Sync all articles
          const syncedCount = await syncAllArticlesToGoogleSheets(articlesData);
          
          return {
            success: true,
            message: `✅ ${syncedCount} de ${allArticles.length} artigos sincronizados com sucesso!`,
            syncedCount,
            totalArticles: allArticles.length,
          };
        } catch (error) {
          console.error('[Admin] Failed to sync articles to Google Sheets:', error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao sincronizar artigos. Verifique os logs para mais detalhes.",
          });
        }
      }),
  }),
  

});

export type AppRouter = typeof appRouter;
