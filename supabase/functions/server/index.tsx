import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Middleware
app.use("*", cors());
app.use("*", logger(console.log));

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
);

// Créer le compte administrateur par défaut au démarrage
const createDefaultAdmin = async () => {
  try {
    const adminEmail = "admin@learnsmart.com";
    const adminPassword = "admin123";
    
    // Vérifier si l'admin existe déjà
    const adminProfile = await kv.get("admin:default");
    if (adminProfile) {
      console.log("Compte administrateur par défaut existe déjà");
      return;
    }

    // Créer l'utilisateur admin dans Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      user_metadata: { 
        nom: "Admin", 
        prenom: "LearnSmart", 
        role: "admin" 
      },
      email_confirm: true
    });

    if (error) {
      console.log("Erreur création admin (probablement existe déjà):", error.message);
      // L'admin existe probablement déjà, essayons de récupérer son ID
      const { data: existingUsers } = await supabase.auth.admin.listUsers();
      const existingAdmin = existingUsers.users.find(u => u.email === adminEmail);
      
      if (existingAdmin) {
        // Créer/mettre à jour le profil admin dans KV store
        await kv.set(`user:${existingAdmin.id}`, {
          id: existingAdmin.id,
          email: adminEmail,
          nom: "Admin",
          prenom: "LearnSmart",
          role: "admin",
          createdAt: existingAdmin.created_at,
          stats: {
            totalCards: 0,
            cardsReviewed: 0,
            streakDays: 0,
            totalStudyTime: 0
          }
        });
        await kv.set("admin:default", existingAdmin.id);
        console.log("Profil administrateur par défaut créé/mis à jour avec succès");
      }
      return;
    }

    // Créer le profil admin dans KV store
    const userId = data.user.id;
    await kv.set(`user:${userId}`, {
      id: userId,
      email: adminEmail,
      nom: "Admin",
      prenom: "LearnSmart",
      role: "admin",
      createdAt: new Date().toISOString(),
      stats: {
        totalCards: 0,
        cardsReviewed: 0,
        streakDays: 0,
        totalStudyTime: 0
      }
    });

    // Marquer comme créé
    await kv.set("admin:default", userId);
    console.log("Compte administrateur par défaut créé avec succès");
    
  } catch (error) {
    console.log("Erreur lors de la création de l'admin par défaut:", error);
  }
};

// Initialiser l'admin au démarrage
createDefaultAdmin();

// Auth middleware pour les routes protégées
const requireAuth = async (c: any, next: any) => {
  const accessToken = c.req.header("Authorization")?.split(" ")[1];
  console.log("Middleware auth - Token reçu:", accessToken?.substring(0, 20) + "...");
  
  if (!accessToken || accessToken === Deno.env.get("SUPABASE_ANON_KEY")) {
    console.log("Token manquant ou token anonyme");
    return c.json({ error: "Accès non autorisé" }, 401);
  }

  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    console.log("Erreur validation token:", error?.message || "Utilisateur introuvable");
    return c.json({ error: "Token invalide", details: error?.message }, 401);
  }

  console.log("Utilisateur authentifié:", user.id, user.email);
  c.set("user", user);
  await next();
};

// Routes d'authentification

// Route pour créer/réinitialiser le compte admin
app.post("/make-server-a068ca19/admin/create", async (c) => {
  try {
    const adminEmail = "admin@learnsmart.com";
    const adminPassword = "admin123";
    
    // Supprimer l'ancien admin s'il existe
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingAdmin = existingUsers?.users?.find(u => u.email === adminEmail);
    
    if (existingAdmin) {
      // Supprimer l'ancien utilisateur
      await supabase.auth.admin.deleteUser(existingAdmin.id);
      await kv.del(`user:${existingAdmin.id}`);
      await kv.del("admin:default");
    }

    // Créer le nouveau compte admin
    const { data, error } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      user_metadata: { 
        nom: "Admin", 
        prenom: "LearnSmart", 
        role: "admin" 
      },
      email_confirm: true
    });

    if (error) {
      console.log("Erreur création admin:", error);
      return c.json({ error: error.message }, 400);
    }

    // Créer le profil admin dans KV store
    const userId = data.user.id;
    await kv.set(`user:${userId}`, {
      id: userId,
      email: adminEmail,
      nom: "Admin",
      prenom: "LearnSmart",
      role: "admin",
      createdAt: new Date().toISOString(),
      stats: {
        totalCards: 0,
        cardsReviewed: 0,
        streakDays: 0,
        totalStudyTime: 0
      }
    });

    await kv.set("admin:default", userId);

    return c.json({ 
      message: "Compte administrateur cré�� avec succès",
      admin: { email: adminEmail, password: adminPassword }
    });
    
  } catch (error) {
    console.log("Erreur création admin:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Inscription
app.post("/make-server-a068ca19/auth/signup", async (c) => {
  try {
    const { email, password, nom, prenom, role = "etudiant" } = await c.req.json();

    if (!email || !password || !nom || !prenom) {
      return c.json({ error: "Tous les champs sont requis" }, 400);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { nom, prenom, role },
      email_confirm: true // Auto-confirmation car serveur email non configuré
    });

    if (error) {
      console.log("Erreur inscription:", error);
      return c.json({ error: error.message }, 400);
    }

    // Créer le profil utilisateur dans KV store
    const userId = data.user.id;
    await kv.set(`user:${userId}`, {
      id: userId,
      email,
      nom,
      prenom,
      role,
      createdAt: new Date().toISOString(),
      stats: {
        totalCards: 0,
        cardsReviewed: 0,
        streakDays: 0,
        totalStudyTime: 0
      }
    });

    return c.json({ user: data.user, message: "Inscription réussie" });
  } catch (error) {
    console.log("Erreur serveur inscription:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Routes Flashcards

// Créer une flashcard
app.post("/make-server-a068ca19/flashcards", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const { question, reponse, categorie, tags = [] } = await c.req.json();

    if (!question || !reponse) {
      return c.json({ error: "Question et réponse sont requises" }, 400);
    }

    const cardId = crypto.randomUUID();
    const flashcard = {
      id: cardId,
      userId: user.id,
      question,
      reponse,
      categorie: categorie || "Général",
      tags,
      createdAt: new Date().toISOString(),
      lastReviewed: null,
      nextReview: new Date().toISOString(),
      difficulty: 0,
      interval: 1,
      repetitions: 0,
      easeFactor: 2.5
    };

    await kv.set(`flashcard:${cardId}`, flashcard);
    await kv.set(`user_flashcard:${user.id}:${cardId}`, cardId);

    // Mettre à jour les stats utilisateur
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile) {
      userProfile.stats.totalCards++;
      await kv.set(`user:${user.id}`, userProfile);
    }

    return c.json({ flashcard, message: "Flashcard créée avec succès" });
  } catch (error) {
    console.log("Erreur création flashcard:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Obtenir les flashcards de l'utilisateur
app.get("/make-server-a068ca19/flashcards", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const cardIds = await kv.getByPrefix(`user_flashcard:${user.id}:`);
    
    const flashcards = [];
    for (const cardId of cardIds) {
      const card = await kv.get(`flashcard:${cardId}`);
      if (card) flashcards.push(card);
    }

    return c.json({ flashcards });
  } catch (error) {
    console.log("Erreur récupération flashcards:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Obtenir les flashcards à réviser
app.get("/make-server-a068ca19/flashcards/due", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const cardIds = await kv.getByPrefix(`user_flashcard:${user.id}:`);
    
    const dueCards = [];
    const now = new Date();
    
    for (const cardId of cardIds) {
      const card = await kv.get(`flashcard:${cardId}`);
      if (card && new Date(card.nextReview) <= now) {
        dueCards.push(card);
      }
    }

    return c.json({ flashcards: dueCards });
  } catch (error) {
    console.log("Erreur récupération flashcards dues:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Réviser une flashcard (algorithme de répétition espacée)
app.post("/make-server-a068ca19/flashcards/:id/review", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const cardId = c.req.param("id");
    const { quality } = await c.req.json(); // 0-5 (0=blackout, 5=perfect)

    const card = await kv.get(`flashcard:${cardId}`);
    if (!card || card.userId !== user.id) {
      return c.json({ error: "Flashcard non trouvée" }, 404);
    }

    // Algorithme SM-2 (SuperMemo 2)
    let { easeFactor, interval, repetitions } = card;
    
    if (quality >= 3) {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions++;
    } else {
      repetitions = 0;
      interval = 1;
    }

    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    const now = new Date();
    const nextReview = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

    const updatedCard = {
      ...card,
      lastReviewed: now.toISOString(),
      nextReview: nextReview.toISOString(),
      difficulty: quality,
      interval,
      repetitions,
      easeFactor
    };

    await kv.set(`flashcard:${cardId}`, updatedCard);

    // Mettre à jour les stats utilisateur
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile) {
      userProfile.stats.cardsReviewed++;
      await kv.set(`user:${user.id}`, userProfile);
    }

    return c.json({ flashcard: updatedCard, message: "Révision enregistrée" });
  } catch (error) {
    console.log("Erreur révision flashcard:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Supprimer une flashcard
app.delete("/make-server-a068ca19/flashcards/:id", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const cardId = c.req.param("id");

    const card = await kv.get(`flashcard:${cardId}`);
    if (!card || card.userId !== user.id) {
      return c.json({ error: "Flashcard non trouvée" }, 404);
    }

    await kv.del(`flashcard:${cardId}`);
    await kv.del(`user_flashcard:${user.id}:${cardId}`);

    return c.json({ message: "Flashcard supprimée avec succès" });
  } catch (error) {
    console.log("Erreur suppression flashcard:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Routes Sessions Pomodoro

// Créer une session Pomodoro
app.post("/make-server-a068ca19/pomodoro/sessions", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const { type = "work", duration = 25, subject } = await c.req.json();

    const sessionId = crypto.randomUUID();
    const session = {
      id: sessionId,
      userId: user.id,
      type, // "work", "short_break", "long_break"
      duration, // en minutes
      subject,
      startTime: new Date().toISOString(),
      completed: false,
      actualDuration: 0
    };

    await kv.set(`pomodoro:${sessionId}`, session);
    await kv.set(`user_pomodoro:${user.id}:${sessionId}`, sessionId);

    return c.json({ session, message: "Session Pomodoro créée" });
  } catch (error) {
    console.log("Erreur création session Pomodoro:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Terminer une session Pomodoro
app.patch("/make-server-a068ca19/pomodoro/sessions/:id/complete", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const sessionId = c.req.param("id");
    const { actualDuration } = await c.req.json();

    const session = await kv.get(`pomodoro:${sessionId}`);
    if (!session || session.userId !== user.id) {
      return c.json({ error: "Session non trouvée" }, 404);
    }

    const updatedSession = {
      ...session,
      completed: true,
      actualDuration,
      endTime: new Date().toISOString()
    };

    await kv.set(`pomodoro:${sessionId}`, updatedSession);

    // Mettre à jour les stats utilisateur
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile && session.type === "work") {
      userProfile.stats.totalStudyTime += actualDuration;
      await kv.set(`user:${user.id}`, userProfile);
    }

    return c.json({ session: updatedSession, message: "Session terminée" });
  } catch (error) {
    console.log("Erreur fin session Pomodoro:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Obtenir les sessions Pomodoro de l'utilisateur
app.get("/make-server-a068ca19/pomodoro/sessions", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const sessionIds = await kv.getByPrefix(`user_pomodoro:${user.id}:`);
    
    const sessions = [];
    for (const sessionId of sessionIds) {
      const session = await kv.get(`pomodoro:${sessionId}`);
      if (session) sessions.push(session);
    }

    // Trier par date de création (plus récent en premier)
    sessions.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

    return c.json({ sessions });
  } catch (error) {
    console.log("Erreur récupération sessions Pomodoro:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Routes Export/Import

// Exporter les flashcards en CSV
app.get("/make-server-a068ca19/flashcards/export", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const cardIds = await kv.getByPrefix(`user_flashcard:${user.id}:`);
    
    const flashcards = [];
    for (const cardId of cardIds) {
      const card = await kv.get(`flashcard:${cardId}`);
      if (card) flashcards.push(card);
    }

    // Créer le contenu CSV
    const csvHeader = "Question,Reponse,Categorie,Tags,CreatedAt,LastReviewed,Difficulty,Repetitions\n";
    const csvRows = flashcards.map(card => {
      const tags = card.tags.join(';');
      const lastReviewed = card.lastReviewed || '';
      return `"${card.question.replace(/"/g, '""')}","${card.reponse.replace(/"/g, '""')}","${card.categorie}","${tags}","${card.createdAt}","${lastReviewed}","${card.difficulty}","${card.repetitions}"`;
    }).join('\n');

    const csvContent = csvHeader + csvRows;

    return c.body(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="flashcards_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });
  } catch (error) {
    console.log("Erreur export CSV:", error);
    return c.json({ error: "Erreur lors de l'export" }, 500);
  }
});

// Importer les flashcards depuis un CSV
app.post("/make-server-a068ca19/flashcards/import", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const { csvData } = await c.req.json();

    if (!csvData) {
      return c.json({ error: "Données CSV requises" }, 400);
    }

    const lines = csvData.split('\n').filter((line: string) => line.trim());
    if (lines.length < 2) {
      return c.json({ error: "Fichier CSV invalide" }, 400);
    }

    // Ignorer l'en-tête
    const dataLines = lines.slice(1);
    const importedCards = [];
    const errors = [];

    for (let i = 0; i < dataLines.length; i++) {
      try {
        const line = dataLines[i];
        // Parser CSV simple (peut être amélioré pour gérer les cas complexes)
        const matches = line.match(/("([^"]|"")*"|[^,]*)/g);
        
        if (!matches || matches.length < 4) {
          errors.push(`Ligne ${i + 2}: Format invalide`);
          continue;
        }

        const [question, reponse, categorie, tags] = matches.map((field: string) => 
          field.replace(/^"(.*)"$/, '$1').replace(/""/g, '"')
        );

        if (!question.trim() || !reponse.trim()) {
          errors.push(`Ligne ${i + 2}: Question et réponse requises`);
          continue;
        }

        const cardId = crypto.randomUUID();
        const flashcard = {
          id: cardId,
          userId: user.id,
          question: question.trim(),
          reponse: reponse.trim(),
          categorie: categorie.trim() || "Importé",
          tags: tags ? tags.split(';').map((tag: string) => tag.trim()).filter((tag: string) => tag) : [],
          createdAt: new Date().toISOString(),
          lastReviewed: null,
          nextReview: new Date().toISOString(),
          difficulty: 0,
          interval: 1,
          repetitions: 0,
          easeFactor: 2.5
        };

        await kv.set(`flashcard:${cardId}`, flashcard);
        await kv.set(`user_flashcard:${user.id}:${cardId}`, cardId);
        importedCards.push(flashcard);

      } catch (error) {
        errors.push(`Ligne ${i + 2}: Erreur de traitement`);
      }
    }

    // Mettre à jour les stats utilisateur
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile) {
      userProfile.stats.totalCards += importedCards.length;
      await kv.set(`user:${user.id}`, userProfile);
    }

    return c.json({ 
      imported: importedCards.length,
      errors: errors.length,
      details: errors,
      message: `${importedCards.length} flashcard(s) importée(s) avec succès`
    });

  } catch (error) {
    console.log("Erreur import CSV:", error);
    return c.json({ error: "Erreur lors de l'import" }, 500);
  }
});

// Routes Profil et Statistiques

// Obtenir le profil utilisateur
app.get("/make-server-a068ca19/profile", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    console.log("Récupération profil pour utilisateur:", user.id);
    
    const profile = await kv.get(`user:${user.id}`);
    
    if (!profile) {
      console.log("Profil non trouvé pour l'utilisateur:", user.id);
      return c.json({ error: "Profil non trouvé" }, 404);
    }

    console.log("Profil trouvé et retourné:", profile.email, profile.role);
    return c.json({ profile });
  } catch (error) {
    console.log("Erreur récupération profil:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Mettre à jour le profil utilisateur
app.patch("/make-server-a068ca19/profile", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const updates = await c.req.json();
    
    const profile = await kv.get(`user:${user.id}`);
    if (!profile) {
      return c.json({ error: "Profil non trouvé" }, 404);
    }

    const updatedProfile = { ...profile, ...updates };
    await kv.set(`user:${user.id}`, updatedProfile);

    return c.json({ profile: updatedProfile, message: "Profil mis à jour" });
  } catch (error) {
    console.log("Erreur mise à jour profil:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Routes Administration (pour les admins)

// Obtenir tous les utilisateurs (admin uniquement)
app.get("/make-server-a068ca19/admin/users", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const adminProfile = await kv.get(`user:${user.id}`);
    
    if (!adminProfile || adminProfile.role !== "admin") {
      return c.json({ error: "Accès non autorisé - Admin requis" }, 403);
    }

    const userProfiles = await kv.getByPrefix("user:");
    return c.json({ users: userProfiles });
  } catch (error) {
    console.log("Erreur récupération utilisateurs admin:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Obtenir les statistiques globales (admin uniquement)
app.get("/make-server-a068ca19/admin/stats", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const adminProfile = await kv.get(`user:${user.id}`);
    
    if (!adminProfile || adminProfile.role !== "admin") {
      return c.json({ error: "Accès non autorisé - Admin requis" }, 403);
    }

    const users = await kv.getByPrefix("user:");
    const flashcards = await kv.getByPrefix("flashcard:");
    const sessions = await kv.getByPrefix("pomodoro:");

    const stats = {
      totalUsers: users.length,
      totalFlashcards: flashcards.length,
      totalPomodoroSessions: sessions.length,
      activeUsers: users.filter(u => {
        const lastActivity = new Date(u.stats?.lastActivity || u.createdAt);
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return lastActivity > sevenDaysAgo;
      }).length
    };

    return c.json({ stats });
  } catch (error) {
    console.log("Erreur récupération stats admin:", error);
    return c.json({ error: "Erreur serveur interne" }, 500);
  }
});

// Route de santé
app.get("/make-server-a068ca19/health", (c) => {
  return c.json({ status: "OK", timestamp: new Date().toISOString() });
});

Deno.serve(app.fetch);