# SAE Curs'Up
 
Welcome to the Curs'Up project. This application uses Vue.js for the user interface and FastAPI for the backend logic, all orchestrated via Docker.
 
## Installation and Setup
 
### 1. Prerequisites
 
- Docker installed on your system
- OpenSSL installed on your system
  - macOS: `brew install openssl`
  - Linux (Debian/Ubuntu): `sudo apt install openssl`
  - Windows: use WSL or download from https://slproweb.com/products/Win32OpenSSL.html
 
### 2. Clone the Project
 
```shell
git clone https://forge.univ-lyon1.fr/p2301778/sae_anne_3.git
cd sae_anne_3
```
 
> Note: A connection to the Lyon 1 Forge is required to clone this repository.
 
### 3. Environment Variables (.env)
 
#### Root .env
 
Create a `.env` file at the root of the project (in the same directory as your `docker-compose.yml`). This defines the credentials MariaDB will use during initialization.
 
```shell
# MariaDB Instance Configuration
MARIADB_ROOT_PASSWORD=root_password
MARIADB_DATABASE=sae
MARIADB_USER=user_sae
MARIADB_PASSWORD=user_password
 
# SSL Certificates (generated in step 4)
SSL_KEYFILE=/certs/localhost.key
SSL_CERTFILE=/certs/localhost.crt
```
 
#### Backend .env
 
Create a second `.env` file in the `sae_backend/app/core/database/` directory. This file allows SQLAlchemy to locate the database within the Docker network.
 
```shell
# Connection Credentials (must match the root .env)
MARIADB_USER=user_sae
MARIADB_PASSWORD=user_password
MARIADB_DATABASE=sae
 
# Docker Network Configuration
DB_HOST=db
DB_PORT=3306
```

#### .env dans le /config 

```aiignore
GITLAB_APPLICATION_ID="1b6a3315c958b891da35988d07145d7e1f48d4f48237e45ce3b842109105233d"

GITLAB_SECRET=gloas-d4f0a6029f133f7a76987de917aceb11de5c847855c9491d8c02fc07d7a3373b
API_URL=https://localhost:8000
JWT_SECRET="e500d8a542c845bbb237ad96852f6ad0"
FRONTEND_URL=https://localhost:8080
JWT_EXPIRES_IN=7d
```


#### .env dans le /auth/gitlab

```
GITLAB_APPLICATION_ID="1b6a3315c958b891da35988d07145d7e1f48d4f48237e45ce3b842109105233d"
GITLAB_SECRET="gloas-915f3edd45ea2adb95169142c2d8d0fd4132156a152927e06a15c510087981d0"
API_URL=https://localhost:8000
JWT_SECRET="e500d8a542c845bbb237ad96852f6ad0"
JWT_EXPIRES_IN=7d
```

### 4. Generate SSL Certificates (HTTPS)
 
The certificates are not versioned. Each developer must generate them locally.
 
Run the following command from the root of the project:
 
```shell
mkdir -p certs
openssl req -x509 -newkey rsa:4096 \
  -keyout certs/localhost.key \
  -out certs/localhost.crt \
  -days 365 -nodes \
  -subj "/CN=localhost"
```
 
This generates two files:
- `certs/localhost.key` → private key
- `certs/localhost.crt` → self-signed certificate
 
#### Accept the certificate in your browser
 
Since the certificate is self-signed, your browser will show a security warning on first launch:
 
- **Chrome / Edge**: click "Advanced" then "Continue to localhost"
- **Firefox**: click "Accept the Risk and Continue"
 
### 5. Launch with Docker
 
```shell
docker compose up --build
```
 
If there is a problem, execute the following command:
 
```shell
docker compose down -v
```
 
### 6. Generate Frontend Documentation
 
```shell
cd sae_frontend
npm install -D vitepress
npm run docs:generate
npm run docs:dev
```

### 7. Login

List of roles:

Student :
 - student@example.com (student) / secret
 - alice.dupont@etu.iut.fr / secret
 - bob.martin@etu.iut.fr / secret
 - clara.bernard@etu.iut.fr / secret

Teacher:
 - j.leclerc@iut.fr / secret
 - s.rousseau@iut.fr / secret
 - t.moreau@iut.fr / secret
 - t.moreau@iut.fr / secret
 - j.leclerc@iut.fr / secret
 - teacher@example.com (teacher) / secret

 Alumni:
 - marie.dupont@alumni.iut.fr (alumni) / secret
 - alumni@example.com (alumni) / secret

Admin:
 - admin@example.com (admin) / secret

Head Teacher:
 - headteacher@example.com (headteacher) / secret

Director:
 - director@example.com (director) / secret

Secretariat: 
 - secretariat@example.com (secretariat) / secret

Others :
 - teacher.headteacher@example.com (teacher, headteacher) / secret
 - director.teacher@example.com (director, teacher) / secret
 - headteacher.director@example.com (headteacher, director) / secret
 - super.staff@example.com (teacher, headteacher, director, secretariat) / secret

## Service Access
 
| Service | URL |
|---|---|
| Frontend (Vue) | https://localhost:8080 |
| Backend (API) | https://localhost:8000 |
| API Documentation | https://localhost:8000/docs |
| Frontend Documentation | http://localhost:5173/ |