# Fastapi

## JWT

https://medium.com/@ancilartech/bulletproof-jwt-authentication-in-fastapi-a-complete-guide-2c5602a38b4f

Le processus de test pas à pas
Étape A : Authentification (Génération du jeton)
Va sur /docs.

Bouton Authorize

Saisis les identifiants d'un de tes utilisateurs fictifs :

Username : student@example.com

Password : secret

Clique sur Execute.

Tu vas recevoir un JSON contenant l'access_token. Copie la valeur de ce jeton (sans les guillemets).

Étape B : Autorisation globale
Remonte tout en haut de la page /docs et clique sur le bouton Authorize (si ce n'est pas déjà fait).

Colle le jeton dans le champ Value.

Clique sur Authorize puis sur Close. Le cadenas doit maintenant être "fermé".

Étape C : Test des permissions (RBAC)
Maintenant, essaie d'accéder à une route protégée par un RoleChecker.

Test de succès : Si tu es connecté en tant que admin@example.com et que tu appelles une route @router.get(...,
dependencies=[Depends(RoleChecker(["admin"]))]), tu recevras un code 200 OK.

Test d'échec : Si tu es toujours connecté en tant que student@example.com et que tu essaies d'appeler cette même route "
admin", FastAPI te renverra instantanément :

JSON

{
"detail": "Vous n'avez pas les permissions suffisantes"
}
(Code d'erreur 403 Forbidden).


# Routing vue + fast api

Faire avec axios
https://testdriven.io/blog/developing-a-single-page-app-with-fastapi-and-vuejs/

mettre baseUrl et tout info sensible dans le .env
# Database

## Install database

### Window

#### 1. Download

1. Go to the official download page for **MariaDB Server**.
2. Download the installation file (`.msi`) corresponding to the desired stable version.

### 2. Running the Installer

Run the downloaded `.msi` file and follow the instructions.

### 3. Service Management

Once the installation is complete, MariaDB is started. To manage the service (Start/Stop), use PowerShell:

```bash
# Démarrer le service MariaDB
net start MariaDB 

# Arrêter le service MariaDB
net stop MariaDB
```

### Linux

Install mariadb:

```bash
sudo apt install mariadb-server mariadb-client
sudo mariadb-secure-installation
```

Start service:

```bash
sudo systemctl start mariadb
```

### Macos

Install mariadb:

```bash
brew install mariadb
```

Start service:

```bash
brew services start mariadb
```

## Install sae database

Launch mariadb:

```bash
sudo mysql -u root
```

Create sae database:

```mariadb
CREATE DATABASE sae;
EXIT;
```

Get data:

```mariadb
mysql
-u [username] -p sae < /path/to/sae_dump.sql
```

### Optional if local database

Creates a new user and sets their password

```mariadb
CREATE USER '[username]'@'localhost' IDENTIFIED BY '[password]';
```

Grants all rights to the database to this new user

```mariadb
GRANT ALL PRIVILEGES ON [sae].* TO '[username]'@'localhost';
```

Applies privilege changes:

```mariadb
FLUSH PRIVILEGES;
```

Exit MariaDB:

```mariadb
EXIT;
```

