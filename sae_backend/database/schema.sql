/*M!999999\- enable the sandbox mode */
-- MariaDB dump 10.19  Distrib 10.11.13-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: sae
-- ------------------------------------------------------
-- Server version	10.11.13-MariaDB-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- ============================================================
-- Ordre de création :
--   1. Tables indépendantes (pas de FK)
--   2. User
--   3. Tables qui dépendent de User (TeacherProfile, AlumniProfile)
--   4. StudentProfile
--   5. Tables qui dépendent de StudentProfile / TeacherProfile
--   6. ProfessionalExperience (dépend de AlumniProfile)
-- ============================================================

-- ------------------------------------------------------------
-- Table : Annotation
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Annotation`;
CREATE TABLE `Annotation`
(
    `id`      int(11)      NOT NULL AUTO_INCREMENT,
    `content` varchar(255) NOT NULL,
    `date`    date         NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Annotation` WRITE;
/*!40000 ALTER TABLE `Annotation` DISABLE KEYS */;
/*!40000 ALTER TABLE `Annotation` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Campaign
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Campaign`;
CREATE TABLE `Campaign`
(
    `id`            int(11)      NOT NULL AUTO_INCREMENT,
    `campaign_name` varchar(255) NOT NULL,
    `start_date`    date         NOT NULL,
    `end_date`      date         NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Campaign` WRITE;
/*!40000 ALTER TABLE `Campaign` DISABLE KEYS */;
/*!40000 ALTER TABLE `Campaign` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Company
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Company`;
CREATE TABLE `Company`
(
    `id`           int(11)      NOT NULL AUTO_INCREMENT,
    `company_name` varchar(255) NOT NULL,
    `sector`       varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Company` WRITE;
/*!40000 ALTER TABLE `Company` DISABLE KEYS */;
/*!40000 ALTER TABLE `Company` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Horde
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Horde`;
CREATE TABLE `Horde`
(
    `id`            int(11)      NOT NULL AUTO_INCREMENT,
    `horde_name`    varchar(255) NOT NULL,
    `cohort_course` varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Horde` WRITE;
/*!40000 ALTER TABLE `Horde` DISABLE KEYS */;
/*!40000 ALTER TABLE `Horde` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Question
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Question`;
CREATE TABLE `Question`
(
    `id`               int(11)      NOT NULL AUTO_INCREMENT,
    `question_type`    varchar(255) NOT NULL,
    `question_content` varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Question` WRITE;
/*!40000 ALTER TABLE `Question` DISABLE KEYS */;
/*!40000 ALTER TABLE `Question` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Student  (legacy – conservée pour compatibilité)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Student`;
CREATE TABLE `Student`
(
    `id`             int(11)      NOT NULL AUTO_INCREMENT,
    `student_number` varchar(255) NOT NULL,
    `last_name`      varchar(255) NOT NULL,
    `first_name`     varchar(255) NOT NULL,
    `email`          varchar(255) NOT NULL,
    `password`       varchar(255) NOT NULL,
    `group`          varchar(255) NOT NULL,
    `roles`          longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL
                         CHECK (json_valid(`roles`)),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Student` WRITE;
/*!40000 ALTER TABLE `Student` DISABLE KEYS */;
/*!40000 ALTER TABLE `Student` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Subject
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Subject`;
CREATE TABLE `Subject`
(
    `id`           int(11)      NOT NULL AUTO_INCREMENT,
    `subject_name` varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Subject` WRITE;
/*!40000 ALTER TABLE `Subject` DISABLE KEYS */;
/*!40000 ALTER TABLE `Subject` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Grade  (dépend de Subject)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Grade`;
CREATE TABLE `Grade`
(
    `id`         int(11)      NOT NULL AUTO_INCREMENT,
    `subject_id` int(11)      NOT NULL,
    `value`      varchar(255) NOT NULL,
    `date`       date         NOT NULL,
    PRIMARY KEY (`id`),
    KEY `subject_id` (`subject_id`),
    CONSTRAINT `Grade_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `Subject` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Grade` WRITE;
/*!40000 ALTER TABLE `Grade` DISABLE KEYS */;
/*!40000 ALTER TABLE `Grade` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : UE
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `UE`;
CREATE TABLE `UE`
(
    `id`      int(11)      NOT NULL AUTO_INCREMENT,
    `ue_name` varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `UE` WRITE;
/*!40000 ALTER TABLE `UE` DISABLE KEYS */;
/*!40000 ALTER TABLE `UE` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Tickets
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Tickets`;
CREATE TABLE `Tickets`
(
    `id`          INT          AUTO_INCREMENT PRIMARY KEY,
    `objet`       VARCHAR(255) NOT NULL,
    `demandeur`   VARCHAR(255) NOT NULL,
    `status`      VARCHAR(50)  DEFAULT 'En attente',
    `priorite`    VARCHAR(50)  DEFAULT 'Normale',
    `assigne`     VARCHAR(255) DEFAULT 'Non assigné',
    `description` TEXT,
    `created_at`  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Tickets` WRITE;
/*!40000 ALTER TABLE `Tickets` DISABLE KEYS */;
/*!40000 ALTER TABLE `Tickets` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- Table : Education
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Education`;
CREATE TABLE `Education`
(
    `id`           INT(11)      NOT NULL AUTO_INCREMENT,
    `user_id`      INT(11)      NOT NULL,
    `etablissement` VARCHAR(255) NOT NULL,
    `type`         VARCHAR(50)  NOT NULL,
    `adresse`      VARCHAR(255),
    `diplome`      VARCHAR(255),
    `option_label` VARCHAR(255),
    `mention`      VARCHAR(100),
    `annee`        INT(4),
    PRIMARY KEY (`id`),
    KEY `idx_education_user` (`user_id`),
    CONSTRAINT `fk_education_user`
        FOREIGN KEY (`user_id`) REFERENCES `User` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ============================================================
-- Tables avec dépendances – ordre strict requis
-- ============================================================

-- ------------------------------------------------------------
-- 1. User  (aucune FK entrante à ce stade)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `User`;
CREATE TABLE `User`
(
    `id`         int(11)      NOT NULL AUTO_INCREMENT,
    `last_name`  varchar(255) NOT NULL,
    `first_name` varchar(255) NOT NULL,
    `email`      varchar(255) NOT NULL,
    `password`   varchar(255) NOT NULL,
    `birth_date` DATE,
    `roles`      longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL
                     CHECK (json_valid(`roles`)),
    PRIMARY KEY (`id`),
    UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `User` WRITE;
/*!40000 ALTER TABLE `User` DISABLE KEYS */;
/*!40000 ALTER TABLE `User` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- 2. TeacherProfile  (FK → User)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `TeacherProfile`;
CREATE TABLE `TeacherProfile`
(
    `id`         INT(11)      NOT NULL AUTO_INCREMENT,
    `user_id`    INT(11)      NOT NULL,
    `firstname`  VARCHAR(255),
    `lastname`   VARCHAR(255),
    `email`      VARCHAR(255),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_user_teacher` (`user_id`),
    CONSTRAINT `fk_teacher_user`
        FOREIGN KEY (`user_id`) REFERENCES `User` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `TeacherProfile` WRITE;
/*!40000 ALTER TABLE `TeacherProfile` DISABLE KEYS */;
/*!40000 ALTER TABLE `TeacherProfile` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- 3. AlumniProfile  (FK → User)
--    Requis par ProfessionalExperience et seed_alumni_experiences()
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `AlumniProfile`;
CREATE TABLE `AlumniProfile`
(
    `id`         INT(11)  NOT NULL AUTO_INCREMENT,
    `user_id`    INT(11)  NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_user_alumni` (`user_id`),
    CONSTRAINT `fk_alumni_user`
        FOREIGN KEY (`user_id`) REFERENCES `User` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `AlumniProfile` WRITE;
/*!40000 ALTER TABLE `AlumniProfile` DISABLE KEYS */;
/*!40000 ALTER TABLE `AlumniProfile` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- 4. StudentProfile  (source de vérité étudiants)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `StudentProfile`;
CREATE TABLE `StudentProfile`
(
    `id`                    INT(11)      NOT NULL AUTO_INCREMENT,
    `email`                 VARCHAR(255) NOT NULL UNIQUE,
    `first_name`            VARCHAR(255) NOT NULL,
    `last_name`             VARCHAR(255) NOT NULL,
    `first_name_normalized` VARCHAR(255) NOT NULL,
    `last_name_normalized`  VARCHAR(255) NOT NULL,
    `created_at`            DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at`            DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_email` (`email`),
    KEY `idx_name_normalized` (`last_name_normalized`, `first_name_normalized`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `StudentProfile` WRITE;
/*!40000 ALTER TABLE `StudentProfile` DISABLE KEYS */;
/*!40000 ALTER TABLE `StudentProfile` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- 5. StudentGrade  (FK → StudentProfile)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `StudentGrade`;
CREATE TABLE `StudentGrade`
(
    `id`                  INT(11)      NOT NULL AUTO_INCREMENT,
    `student_email`       VARCHAR(255),
    `student_last_name`   VARCHAR(255) NOT NULL,
    `student_first_name`  VARCHAR(255) NOT NULL,
    `code`                VARCHAR(100) NOT NULL,
    `label`               VARCHAR(255) NOT NULL,
    `ue_code`             VARCHAR(50)  DEFAULT NULL,
    `ue_label`            VARCHAR(255) DEFAULT NULL,
    `parent_subject_code` VARCHAR(100) DEFAULT NULL,
    `value`               DOUBLE       DEFAULT NULL,
    `school_year`         VARCHAR(20)  DEFAULT '2025-2026',
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_grade` (`student_email`, `code`, `school_year`),
    KEY `idx_student_email` (`student_email`),
    CONSTRAINT `fk_grade_student`
        FOREIGN KEY (`student_email`) REFERENCES `StudentProfile` (`email`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `StudentGrade` WRITE;
/*!40000 ALTER TABLE `StudentGrade` DISABLE KEYS */;
/*!40000 ALTER TABLE `StudentGrade` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- 6. StudentInternship  (FK → StudentProfile)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `StudentInternship`;
CREATE TABLE `StudentInternship`
(
    `id`                   INT          AUTO_INCREMENT PRIMARY KEY,
    `student_email`        VARCHAR(255),
    `external_student_id`  VARCHAR(255),
    `student_last_name`    VARCHAR(255),
    `student_first_name`   VARCHAR(255),
    `status`               VARCHAR(255),
    `company_name`         VARCHAR(255),
    `tutors`               TEXT,
    `start_date`           VARCHAR(50),
    `end_date`             VARCHAR(50),
    `education_level_id`   VARCHAR(50),
    `raw_payload_json`     LONGTEXT,
    `fetched_at`           DATETIME     NOT NULL,
    KEY `idx_student_email` (`student_email`),
    KEY `idx_education_level` (`education_level_id`),
    CONSTRAINT `fk_internship_student`
        FOREIGN KEY (`student_email`) REFERENCES `StudentProfile` (`email`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `StudentInternship` WRITE;
/*!40000 ALTER TABLE `StudentInternship` DISABLE KEYS */;
/*!40000 ALTER TABLE `StudentInternship` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- 7. Project  (FK → StudentProfile, TeacherProfile)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Project`;
CREATE TABLE `Project`
(
    `id`                 INT(11)      NOT NULL AUTO_INCREMENT,
    `student_email`      VARCHAR(255),
    `student_last_name`  VARCHAR(255),
    `student_first_name` VARCHAR(255),
    `description`        TEXT,
    `progression`        VARCHAR(255),
    `note`               FLOAT,
    `tutor_id`           INT(11),
    `deliverables`       TEXT,
    `school_year`        VARCHAR(20),
    PRIMARY KEY (`id`),
    KEY `idx_student_email` (`student_email`),
    CONSTRAINT `fk_project_student`
        FOREIGN KEY (`student_email`) REFERENCES `StudentProfile` (`email`) ON DELETE SET NULL,
    CONSTRAINT `fk_project_teacher`
        FOREIGN KEY (`tutor_id`) REFERENCES `TeacherProfile` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Project` WRITE;
/*!40000 ALTER TABLE `Project` DISABLE KEYS */;
/*!40000 ALTER TABLE `Project` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- 8. Teacher  (table de liaison enseignant ↔ étudiant/module)
--    UNIQUE sur (mail_teacher, student_last_name, student_first_name, code_skill)
--    car le même enseignant peut intervenir auprès de plusieurs étudiants.
--    L'ancienne UNIQUE KEY unique_teacher_email(mail_teacher) est supprimée.
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `Teacher`;
CREATE TABLE `Teacher`
(
    `id`                 INT          AUTO_INCREMENT PRIMARY KEY,
    `firstname_teacher`  VARCHAR(255),
    `name_teacher`       VARCHAR(255) NOT NULL,
    `mail_teacher`       VARCHAR(255),
    `name_module`        VARCHAR(255),
    `type`               VARCHAR(255),
    `name_skill`         VARCHAR(255),
    `code_skill`         VARCHAR(255),
    `name_groupe`        VARCHAR(50),
    `student_first_name` VARCHAR(255),
    `student_last_name`  VARCHAR(255),
    `mail_student`       VARCHAR(255),
    `school_year`        VARCHAR(20),
    UNIQUE KEY `unique_teacher_student_skill`
        (`mail_teacher`, `student_last_name`, `student_first_name`, `code_skill`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `Teacher` WRITE;
/*!40000 ALTER TABLE `Teacher` DISABLE KEYS */;
/*!40000 ALTER TABLE `Teacher` ENABLE KEYS */;
UNLOCK TABLES;

-- ------------------------------------------------------------
-- 9. ProfessionalExperience  (FK → AlumniProfile)
--    Colonne alumni_profile_id ajoutée ; la table est désormais
--    liée à un profil alumni précis plutôt qu'insérée en standalone.
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `ProfessionalExperience`;
CREATE TABLE `ProfessionalExperience`
(
    `id`                INT(11)      NOT NULL AUTO_INCREMENT,
    `alumni_profile_id` INT(11)      NOT NULL,
    `company_name`      VARCHAR(255) NOT NULL,
    `job_title`         VARCHAR(255) NOT NULL,
    `start_date`        DATE         NOT NULL,
    `end_date`          DATE,
    `description`       TEXT,
    `skills_details`    TEXT,
    `improvement`       TEXT,
    PRIMARY KEY (`id`),
    KEY `idx_alumni_profile` (`alumni_profile_id`),
    CONSTRAINT `fk_experience_alumni`
        FOREIGN KEY (`alumni_profile_id`) REFERENCES `AlumniProfile` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

LOCK TABLES `ProfessionalExperience` WRITE;
/*!40000 ALTER TABLE `ProfessionalExperience` DISABLE KEYS */;
/*!40000 ALTER TABLE `ProfessionalExperience` ENABLE KEYS */;
UNLOCK TABLES;

/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;