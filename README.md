# SolidaritéLive - Documentation du Projet

## 1. Présentation
**SolidaritéLive** est une application web humanitaire permettant de connecter des donateurs et des bénévoles.
*   **Objectif** : Faciliter les dons (matériels/financiers) et l'organisation d'événements solidaires.
*   **Utilisateurs** :
    *   **Membres (User)** : Peuvent faire des dons, s'inscrire aux événements, et contacter l'association.
    *   **Administrateurs (Admin)** : Gèrent les événements, voient la liste complète des dons et gèrent la messagerie.

---

## 2. Technologies Utilisées

### Partie Serveur (Backend)
*   **Langage** : C# (Platforme .NET 10.0).
*   **Framework** : ASP.NET Core Web API.
*   **Base de Données** : MongoDB (NoSQL) pour une structure de données flexible.
*   **Sécurité** : JWT (JSON Web Tokens) pour l'authentification sécurisée.

### Partie Client (Frontend)
*   **Structure** : HTML5.
*   **Style** : Bootstrap 5 (Framework CSS) + CSS Personnalisé (`style.css`).
*   **Logique** : JavaScript Vanilla (Sans framework React/Vue) fonctionnant en mode **SKA (Single Page Application)**. La page ne se recharge jamais entièrement.

---

## 3. Structure des Fichiers

Voici à quoi sert chaque dossier de votre projet :

### 📂 Racine du Projet (.NET)
*   **`Program.cs`** : Le point d'entrée. C'est ici que l'application démarre, configure la connexion à MongoDB et active la sécurité JWT.
*   **`appsettings.json`** : Contient les configurations sensibles (Lien vers la base de données, Clé secrète pour les tokens).
*   **`SolidariteLife.csproj`** : Fichier système listant les "packages" installés (comme le driver MongoDB).

### 📂 Controllers (Les Chefs d'Orchestre)
C'est ici que se trouvent les "Routes" de l'API (les liens URL).
*   **`AuthController.cs`** : Gère l'inscription (`/register`) et la connexion (`/login`).
*   **`DonsController.cs`** : Permet de créer, lire, modifier et supprimer les dons.
*   **`EventsController.cs`** : Gère la création et l'inscription aux événements.
*   **`MessagesController.cs`** : Gère l'envoi de messages de contact et les réponses des admins.

### 📂 Models (Les Données)
Définit la forme des objets dans la base de données.
*   **`User.cs`** : Nom, email, mot de passe, rôle.
*   **`Don.cs`** : Titre, montant, catégorie.
*   **`Event.cs`** : Date, lieu, participants.
*   **`Message.cs`** : Sujet, contenu, réponse.

### 📂 wwwroot (Le Site Web)
C'est tout ce que l'utilisateur voit.
*   **`index.html`** : La **seule** page du site. Elle contient toutes les "vues" (Accueil, Login, Profil) cachées ou affichées dynamiquement.
*   **`css/style.css`** : Les couleurs (Vert nature), les cartes, et la mise en page.
*   **`js/app.js`** : Le cerveau du site. Il :
    *   Appelle l'API (fetch).
    *   Gère la navigation (showPage).
    *   Vérifie si vous êtes connecté.
    *   Remplit le profil et les tableaux.

---

## 4. Fonctionnalités Clés

1.  **Authentification** : Inscription et Login sécurisés. Le profil change selon le rôle (Admin vs User).
2.  **CRUD (Create, Read, Update, Delete)** :
    *   Gestion complète des **Dons**.
    *   Gestion complète des **Événements** (avec inscription/désinscription).
3.  **Messagerie** :
    *   Formulaire de contact pour les utilisateurs.
    *   Boîte de réception pour l'Admin avec possibilité de répondre (et blocage d'auto-réponse).
    *   Historique des messages envoyés visible dans le profil utilisateur.
4.  **Navigation Fluide** : Redirection intelligente après une action (on reste sur la même page après une modification).

---

## 5. Comment lancer le projet

1.  Assurez-vous que **MongoDB** est lancé (`mongod`).
2.  Ouvrez un terminal dans le dossier du projet.
3.  Lancez la commande : `dotnet run`.
4.  Ouvrez votre navigateur sur : `http://localhost:5000`.
5.  **Documentation API (Swagger)** : `http://localhost:5000/swagger/index.html`

> [!TIP]
> Pour le développement, utilisez `dotnet watch run` pour voir vos modifications en temps réel (Hot Reload).
