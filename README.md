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
SSL_KEYFILE=/app/certs/key.pem
SSL_CERTFILE=/app/certs/cert.pem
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
 
### 4. Generate SSL Certificates (HTTPS)
 
The certificates are not versioned. Each developer must generate them locally.
 
Run the following command from the root of the project:
 
```shell
mkdir -p sae_backend/certs
openssl req -x509 -newkey rsa:4096 \
  -keyout sae_backend/certs/key.pem \
  -out sae_backend/certs/cert.pem \
  -days 365 -nodes \
  -subj "/CN=localhost"
```
 
This generates two files:
- `sae_backend/certs/key.pem` → private key
- `sae_backend/certs/cert.pem` → self-signed certificate
 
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
 
## Service Access
 
| Service | URL |
|---|---|
| Frontend (Vue) | https://localhost:8080 |
| Backend (API) | https://localhost:8000 |
| API Documentation | https://localhost:8000/docs |
| Frontend Documentation | http://localhost:5173/ |