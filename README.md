# SAE Curs'Up

Welcome to the Curs'Up project. This application uses Vue.js for the user interface and FastAPI for the backend logic, all orchestrated via Docker.

## Installation and Setup

### 1. Prerequisites
Docker installed on your system.

### 2. Clone the Project

```shell
git clone https://forge.univ-lyon1.fr/p2301778/sae_anne_3.git
cd sae_anne_3
```

Note: A connection to the Lyon 1 Forge is required to clone this repository.


### 3. Environment Variables (.env)

#### Root .env:

Create a .env file at the root of the project (in the same directory as your docker-compose.yml). This defines the credentials MariaDB will use during initialization.

```shell
# MariaDB Instance Configuration
MARIADB_ROOT_PASSWORD=root_password
MARIADB_DATABASE=sae
MARIADB_USER=user_sae
MARIADB_PASSWORD=user_password
```

#### Backend .env:

Create a second .env file in the sae_backend/app/core/database/ directory. This file allows SQLAlchemy to locate the database within the Docker network.

```
# Connection Credentials (must match the root .env)
MARIADB_USER=user_sae
MARIADB_PASSWORD=user_password
MARIADB_DATABASE=sae

# Docker Network Configuration
DB_HOST=db
DB_PORT=3306
```

### 4. Launch with Docker

```shell
docker compose up --build
```

If there is a problem, execute the following command:

```shell
docker compose down -v
```

### 5. Generate Frontend Documentation

```shell
cd sae_frontend
npm install -D vitepress
npm run docs:generate
npm run docs:dev
```

### Service Access

Frontend (Vue): http://localhost:8080

Backend (API): http://localhost:8000

API Documentation: http://localhost:8000/docs

Frontend Documentation: http://localhost:5173/