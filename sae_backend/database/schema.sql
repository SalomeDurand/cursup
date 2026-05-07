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

--
-- Table structure for table `Annotation`
--

DROP TABLE IF EXISTS `Annotation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Annotation`
(
    `id`      int(11) NOT NULL AUTO_INCREMENT,
    `content` varchar(255) NOT NULL,
    `date`    date         NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Annotation`
--

LOCK
TABLES `Annotation` WRITE;
/*!40000 ALTER TABLE `Annotation` DISABLE KEYS */;
/*!40000 ALTER TABLE `Annotation` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Campaign`
--

DROP TABLE IF EXISTS `Campaign`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Campaign`
(
    `id`            int(11) NOT NULL AUTO_INCREMENT,
    `campaign_name` varchar(255) NOT NULL,
    `start_date`    date         NOT NULL,
    `end_date`      date         NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Campaign`
--

LOCK
TABLES `Campaign` WRITE;
/*!40000 ALTER TABLE `Campaign` DISABLE KEYS */;
/*!40000 ALTER TABLE `Campaign` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Company`
--

DROP TABLE IF EXISTS `Company`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Company`
(
    `id`           int(11) NOT NULL AUTO_INCREMENT,
    `company_name` varchar(255) NOT NULL,
    `sector`       varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Company`
--

LOCK
TABLES `Company` WRITE;
/*!40000 ALTER TABLE `Company` DISABLE KEYS */;
/*!40000 ALTER TABLE `Company` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Grade`
--

DROP TABLE IF EXISTS `Grade`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Grade`
(
    `id`         int(11) NOT NULL AUTO_INCREMENT,
    `subject_id` int(11) NOT NULL,
    `value`      varchar(255) NOT NULL,
    `date`       date         NOT NULL,
    PRIMARY KEY (`id`),
    KEY          `subject_id` (`subject_id`),
    CONSTRAINT `Grade_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `Subject` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Grade`
--

LOCK
TABLES `Grade` WRITE;
/*!40000 ALTER TABLE `Grade` DISABLE KEYS */;
/*!40000 ALTER TABLE `Grade` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Horde`
--

DROP TABLE IF EXISTS `Horde`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Horde`
(
    `id`            int(11) NOT NULL AUTO_INCREMENT,
    `horde_name`    varchar(255) NOT NULL,
    `cohort_course` varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Horde`
--

LOCK
TABLES `Horde` WRITE;
/*!40000 ALTER TABLE `Horde` DISABLE KEYS */;
/*!40000 ALTER TABLE `Horde` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `ProfessionalExperience`
--

DROP TABLE IF EXISTS `ProfessionalExperience`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ProfessionalExperience`
(
    `id`           int(11) NOT NULL AUTO_INCREMENT,
    `company_name` varchar(255) NOT NULL,
    `job_title`    varchar(255) NOT NULL,
    `start_date`   date         NOT NULL,
    `end_date`     date,
    `description`  text,
    `skills_details`  text,
    `improvement`  text,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ProfessionalExperience`
--

LOCK
TABLES `ProfessionalExperience` WRITE;
/*!40000 ALTER TABLE `ProfessionalExperience` DISABLE KEYS */;
/*!40000 ALTER TABLE `ProfessionalExperience` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Project`
--

DROP TABLE IF EXISTS `Project`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Project`
(
    `id`                  INT(11) NOT NULL AUTO_INCREMENT,
    `student_email`       VARCHAR(255),
    `student_last_name`   VARCHAR(255),
    `student_first_name`  VARCHAR(255),
    `description`         TEXT,
    `progression`         VARCHAR(255),
    `note`                FLOAT,
    `tutor_id`            INT(11),
    `deliverables`        TEXT,
    `school_year`         VARCHAR(20),

    PRIMARY KEY (`id`),

    KEY `idx_student_email` (`student_email`),

    CONSTRAINT `fk_project_student`
        FOREIGN KEY (`student_email`)
        REFERENCES `StudentProfile`(`email`)
        ON DELETE SET NULL,

    CONSTRAINT `fk_project_teacher`
        FOREIGN KEY (`tutor_id`)
        REFERENCES `TeacherProfile`(`id`)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Project`
--

LOCK
TABLES `Project` WRITE;
/*!40000 ALTER TABLE `Project` DISABLE KEYS */;
/*!40000 ALTER TABLE `Project` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `StudentInternship`
--

DROP TABLE IF EXISTS `StudentInternship`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `StudentInternship` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_email` VARCHAR(255),
    `external_student_id` VARCHAR(255),
    `student_last_name` VARCHAR(255),
    `student_first_name` VARCHAR(255),
    `status` VARCHAR(255),
    `company_name` VARCHAR(255),
    `tutors` TEXT,
    `start_date` VARCHAR(50),
    `end_date` VARCHAR(50),
    `education_level_id` VARCHAR(50),
    `raw_payload_json` LONGTEXT,
    `fetched_at` DATETIME NOT NULL,
    KEY `idx_student_email` (`student_email`),
    KEY `idx_education_level` (`education_level_id`),
    FOREIGN KEY (`student_email`) REFERENCES `StudentProfile`(`email`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `StudentInternship`
--

LOCK
TABLES `StudentInternship` WRITE;
/*!40000 ALTER TABLE `StudentInternship` DISABLE KEYS */;
/*!40000 ALTER TABLE `StudentInternship` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Question`
--

DROP TABLE IF EXISTS `Question`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Question`
(
    `id`               int(11) NOT NULL AUTO_INCREMENT,
    `question_type`    varchar(255) NOT NULL,
    `question_content` varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Question`
--

LOCK
TABLES `Question` WRITE;
/*!40000 ALTER TABLE `Question` DISABLE KEYS */;
/*!40000 ALTER TABLE `Question` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Student`
--

DROP TABLE IF EXISTS `Student`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Student`
(
    `id`             int(11) NOT NULL AUTO_INCREMENT,
    `student_number` varchar(255) NOT NULL,
    `last_name`      varchar(255) NOT NULL,
    `first_name`     varchar(255) NOT NULL,
    `email`          varchar(255) NOT NULL,
    `password`       varchar(255) NOT NULL,
    `group`          varchar(255) NOT NULL,
    `roles`          longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`roles`)),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Student`
--

LOCK
TABLES `Student` WRITE;
/*!40000 ALTER TABLE `Student` DISABLE KEYS */;
/*!40000 ALTER TABLE `Student` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Subject`
--

DROP TABLE IF EXISTS `Subject`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Subject`
(
    `id`           int(11) NOT NULL AUTO_INCREMENT,
    `subject_name` varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Subject`
--

LOCK
TABLES `Subject` WRITE;
/*!40000 ALTER TABLE `Subject` DISABLE KEYS */;
/*!40000 ALTER TABLE `Subject` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `User`
--

DROP TABLE IF EXISTS `TeacherProfile`;

CREATE TABLE `TeacherProfile` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,

    `user_id` INT(11) NOT NULL,

    `firstname` VARCHAR(255),
    `lastname` VARCHAR(255),
    `email` VARCHAR(255),

    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id`),

    UNIQUE KEY `unique_user_teacher` (`user_id`),

    CONSTRAINT `fk_teacher_user`
        FOREIGN KEY (`user_id`) REFERENCES `User`(`id`)
        ON DELETE CASCADE
);

--
-- Table structure for table `Teacher`
--

DROP TABLE IF EXISTS `Teacher`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Teacher` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `firstname_teacher` VARCHAR(255),
    `name_teacher` VARCHAR(255) NOT NULL,
    `mail_teacher` VARCHAR(255),
    `name_module` VARCHAR(255),
    `type` VARCHAR(255),
    `name_skill` VARCHAR(255),
    `code_skill` VARCHAR(255),
    `name_groupe` VARCHAR(50),
    `student_first_name` VARCHAR(255),
    `student_last_name` VARCHAR(255),
    `mail_student` VARCHAR(255),
    `school_year` VARCHAR(20),
    UNIQUE KEY `unique_teacher_email` (`mail_teacher`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Teacher`
--

LOCK
TABLES `Teacher` WRITE;
/*!40000 ALTER TABLE `Teacher` DISABLE KEYS */;
/*!40000 ALTER TABLE `Teacher` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `UE`
--

DROP TABLE IF EXISTS `UE`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `UE`
(
    `id`      int(11) NOT NULL AUTO_INCREMENT,
    `ue_name` varchar(255) NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `UE`
--

LOCK
TABLES `UE` WRITE;
/*!40000 ALTER TABLE `UE` DISABLE KEYS */;
/*!40000 ALTER TABLE `UE` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `Tickets`
--
DROP TABLE IF EXISTS `Tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE Tickets (
                         id INT AUTO_INCREMENT PRIMARY KEY,
                         objet VARCHAR(255) NOT NULL,
                         demandeur VARCHAR(255) NOT NULL,
                         status VARCHAR(50) DEFAULT 'En attente',
                         priorite VARCHAR(50) DEFAULT 'Normale',
                         assigne VARCHAR(255) DEFAULT 'Non assigné',
                         description TEXT,
                         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
--
-- Dumping data for table `Tickets`
--

LOCK
TABLES `Tickets` WRITE;
/*!40000 ALTER TABLE `Tickets` DISABLE KEYS */;
/*!40000 ALTER TABLE `Tickets` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `User`
--

DROP TABLE IF EXISTS `User`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `User`
(
    `id`         int(11) NOT NULL AUTO_INCREMENT,
    `last_name`  varchar(255) NOT NULL,
    `first_name` varchar(255) NOT NULL,
    `email`      varchar(255) NOT NULL,
    `password`   varchar(255) NOT NULL,
    `birth_date` DATE,
    `roles`      longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`roles`)),
    PRIMARY KEY (`id`),
    UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `User`
--

LOCK
TABLES `User` WRITE;
/*!40000 ALTER TABLE `User` DISABLE KEYS */;
/*!40000 ALTER TABLE `User` ENABLE KEYS */;
UNLOCK
TABLES;

--
-- Table structure for table `StudentProfile`
-- Central registry of all students with normalized names for fuzzy matching
--

DROP TABLE IF EXISTS `StudentProfile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `StudentProfile` (
    `id` INT(11) NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `first_name` VARCHAR(255) NOT NULL,
    `last_name` VARCHAR(255) NOT NULL,
    `first_name_normalized` VARCHAR(255) NOT NULL,
    `last_name_normalized` VARCHAR(255) NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_email` (`email`),
    KEY `idx_name_normalized` (`last_name_normalized`, `first_name_normalized`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `StudentGrade`
--

DROP TABLE IF EXISTS `StudentGrade`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `StudentGrade` (
    `id`                  INT(11) NOT NULL AUTO_INCREMENT,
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
    FOREIGN KEY (`student_email`) REFERENCES `StudentProfile`(`email`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
