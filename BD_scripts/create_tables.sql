CREATE TABLE "careers"(
    "id" bigserial NOT NULL,
    "name" VARCHAR(150) NOT NULL
);
ALTER TABLE
    "careers" ADD PRIMARY KEY("id");
ALTER TABLE
    "careers" ADD CONSTRAINT "careers_name_unique" UNIQUE("name");

CREATE TABLE "profiles"(
    "id" UUID NOT NULL,
    "full_name" VARCHAR(150) NOT NULL,
    "career_id" BIGINT NOT NULL,
    "semester" SMALLINT NOT NULL,
    "expected_graduation_date" DATE NULL,
    "role" VARCHAR(255) CHECK ("role" IN('student', 'admin')) NOT NULL DEFAULT 'student',
    "profile_photo_storage_path" TEXT NULL,
    "cv_storage_path" TEXT NULL,
    "show_project_history" BOOLEAN NOT NULL DEFAULT TRUE,
    "created_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE
    "profiles" ADD PRIMARY KEY("id");

CREATE TABLE "skills"(
    "id" bigserial NOT NULL,
    "name" VARCHAR(100) NOT NULL
);
ALTER TABLE
    "skills" ADD PRIMARY KEY("id");
ALTER TABLE
    "skills" ADD CONSTRAINT "skills_name_unique" UNIQUE("name");

-- CORREGIDO: Llave primaria compuesta
CREATE TABLE "profile_skills"(
    "profile_id" UUID NOT NULL,
    "skill_id" BIGINT NOT NULL,
    PRIMARY KEY ("profile_id", "skill_id")
);

CREATE TABLE "projects"(
    "id" bigserial NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "description" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "estimated_duration_months" SMALLINT NOT NULL,
    "created_by" UUID NOT NULL,
    "moderation_status" VARCHAR(255) CHECK ("moderation_status" IN('pending', 'approved', 'rejected')) NOT NULL DEFAULT 'pending',
    "project_status" VARCHAR(255) CHECK ("project_status" IN('recruiting', 'in_progress', 'completed')) NULL,
    "reviewed_by" UUID NULL,
    "reviewed_at" TIMESTAMP(0) WITH TIME ZONE NULL,
    "rejection_reason" TEXT NULL,
    "created_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE
    "projects" ADD PRIMARY KEY("id");

CREATE TABLE "topics"(
    "id" bigserial NOT NULL,
    "name" VARCHAR(100) NOT NULL
);
ALTER TABLE
    "topics" ADD PRIMARY KEY("id");
ALTER TABLE
    "topics" ADD CONSTRAINT "topics_name_unique" UNIQUE("name");

-- CORREGIDO: Llave primaria compuesta
CREATE TABLE "project_topics"(
    "project_id" BIGINT NOT NULL,
    "topic_id" BIGINT NOT NULL,
    PRIMARY KEY ("project_id", "topic_id")
);

CREATE TABLE "vacancies"(
    "id" bigserial NOT NULL,
    "project_id" BIGINT NOT NULL,
    "career_id" BIGINT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "positions_total" SMALLINT NOT NULL,
    "hours_per_week" DECIMAL(4, 1) NOT NULL,
    "collaboration_type" VARCHAR(255) CHECK ("collaboration_type" IN('volunteer', 'paid')) NOT NULL,
    "is_urgent" BOOLEAN NOT NULL,
    "status" VARCHAR(255) CHECK ("status" IN('open', 'closed')) NOT NULL DEFAULT 'open',
    "created_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE
    "vacancies" ADD PRIMARY KEY("id");

-- CORREGIDO: Llave primaria compuesta
CREATE TABLE "vacancy_skills"(
    "vacancy_id" BIGINT NOT NULL,
    "skill_id" BIGINT NOT NULL,
    PRIMARY KEY ("vacancy_id", "skill_id")
);

CREATE TABLE "applications"(
    "id" bigserial NOT NULL,
    "vacancy_id" BIGINT NOT NULL,
    "applicant_id" UUID NOT NULL,
    "status" VARCHAR(255) CHECK ("status" IN('pending', 'accepted', 'rejected', 'withdrawn')) NOT NULL DEFAULT 'pending',
    "message" TEXT NULL,
    "reviewed_by" UUID NULL,
    "applied_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_at" TIMESTAMP(0) WITH TIME ZONE NULL
);
ALTER TABLE
    "applications" ADD CONSTRAINT "applications_vacancy_id_applicant_id_unique" UNIQUE("vacancy_id", "applicant_id");
ALTER TABLE
    "applications" ADD PRIMARY KEY("id");

-- CORREGIDO: Llave primaria compuesta
CREATE TABLE "project_members"(
    "project_id" BIGINT NOT NULL,
    "profile_id" UUID NOT NULL,
    "joined_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "left_at" TIMESTAMP(0) WITH TIME ZONE NULL,
    PRIMARY KEY ("project_id", "profile_id")
);

CREATE TABLE "project_updates"(
    "id" bigserial NOT NULL,
    "project_id" BIGINT NOT NULL,
    "created_by" UUID NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "content" TEXT NOT NULL,
    "update_type" VARCHAR(255) CHECK ("update_type" IN('progress', 'final_result')) NOT NULL DEFAULT 'progress',
    "created_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE
    "project_updates" ADD PRIMARY KEY("id");

CREATE TABLE "update_media"(
    "id" bigserial NOT NULL,
    "project_update_id" BIGINT NOT NULL,
    "storage_path" TEXT NOT NULL,
    "media_type" VARCHAR(255) CHECK ("media_type" IN('image', 'video')) NOT NULL,
    "caption" TEXT NULL,
    "alt_text" TEXT NULL,
    "created_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE
    "update_media" ADD PRIMARY KEY("id");
ALTER TABLE
    "update_media" ADD CONSTRAINT "update_media_storage_path_unique" UNIQUE("storage_path");

CREATE TABLE "notifications"(
    "id" bigserial NOT NULL,
    "recipient_id" UUID NOT NULL,
    "notification_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "message" TEXT NOT NULL,
    "read_at" TIMESTAMP(0) WITH TIME ZONE NULL,
    "created_at" TIMESTAMP(0) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE
    "notifications" ADD PRIMARY KEY("id");

-- Foreign Keys
ALTER TABLE "vacancies" ADD CONSTRAINT "vacancies_project_id_foreign" FOREIGN KEY("project_id") REFERENCES "projects"("id");
ALTER TABLE "update_media" ADD CONSTRAINT "update_media_project_update_id_foreign" FOREIGN KEY("project_update_id") REFERENCES "project_updates"("id");
ALTER TABLE "profile_skills" ADD CONSTRAINT "profile_skills_profile_id_foreign" FOREIGN KEY("profile_id") REFERENCES "profiles"("id");
ALTER TABLE "profile_skills" ADD CONSTRAINT "profile_skills_skill_id_foreign" FOREIGN KEY("skill_id") REFERENCES "skills"("id");
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_foreign" FOREIGN KEY("recipient_id") REFERENCES "profiles"("id");
ALTER TABLE "project_topics" ADD CONSTRAINT "project_topics_project_id_foreign" FOREIGN KEY("project_id") REFERENCES "projects"("id");
ALTER TABLE "project_updates" ADD CONSTRAINT "project_updates_project_id_foreign" FOREIGN KEY("project_id") REFERENCES "projects"("id");
ALTER TABLE "vacancies" ADD CONSTRAINT "vacancies_career_id_foreign" FOREIGN KEY("career_id") REFERENCES "careers"("id");
ALTER TABLE "vacancy_skills" ADD CONSTRAINT "vacancy_skills_skill_id_foreign" FOREIGN KEY("skill_id") REFERENCES "skills"("id");
ALTER TABLE "projects" ADD CONSTRAINT "projects_created_by_foreign" FOREIGN KEY("created_by") REFERENCES "profiles"("id");
ALTER TABLE "project_topics" ADD CONSTRAINT "project_topics_topic_id_foreign" FOREIGN KEY("topic_id") REFERENCES "topics"("id");
ALTER TABLE "projects" ADD CONSTRAINT "projects_reviewed_by_foreign" FOREIGN KEY("reviewed_by") REFERENCES "profiles"("id");
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_project_id_foreign" FOREIGN KEY("project_id") REFERENCES "projects"("id");
ALTER TABLE "project_updates" ADD CONSTRAINT "project_updates_created_by_foreign" FOREIGN KEY("created_by") REFERENCES "profiles"("id");
ALTER TABLE "vacancy_skills" ADD CONSTRAINT "vacancy_skills_vacancy_id_foreign" FOREIGN KEY("vacancy_id") REFERENCES "vacancies"("id");
ALTER TABLE "applications" ADD CONSTRAINT "applications_applicant_id_foreign" FOREIGN KEY("applicant_id") REFERENCES "profiles"("id");
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_career_id_foreign" FOREIGN KEY("career_id") REFERENCES "careers"("id");
ALTER TABLE "applications" ADD CONSTRAINT "applications_vacancy_id_foreign" FOREIGN KEY("vacancy_id") REFERENCES "vacancies"("id");
ALTER TABLE "applications" ADD CONSTRAINT "applications_reviewed_by_foreign" FOREIGN KEY("reviewed_by") REFERENCES "profiles"("id");
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_profile_id_foreign" FOREIGN KEY("profile_id") REFERENCES "profiles"("id");