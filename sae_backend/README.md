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
mysql -u [username] -p sae < /path/to/sae_dump.sql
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

