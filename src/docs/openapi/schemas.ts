// Reusable OpenAPI components. Response fields use the DB names (snake_case).
// POST bodies go through the service mappers (camelCase); PATCH bodies go
// straight to the repository (snake_case), so they get their own schemas.
const uuid = { type: 'string', format: 'uuid' } as const;
const dateTime = { type: 'string', format: 'date-time' } as const;

const projectProperties = {
  title: { type: 'string', maxLength: 180 },
  description: { type: 'string' },
  objective: { type: 'string' },
  estimated_duration_months: { type: 'integer' },
  project_status: { type: 'string', enum: ['recruiting', 'in_progress', 'completed'] },
  moderation_status: {
    type: 'string',
    enum: ['pending', 'approved', 'rejected'],
    description: 'Solo administradores.',
  },
  reviewed_by: { ...uuid, description: 'Solo administradores.' },
  reviewed_at: { ...dateTime, description: 'Solo administradores.' },
  rejection_reason: { type: 'string', description: 'Solo administradores.' },
};

const profileInputProperties = {
  id: { ...uuid, description: 'Por defecto el usuario autenticado. Solo administradores pueden usar otro id.' },
  fullName: { type: 'string', maxLength: 150 },
  careerId: { type: 'integer', format: 'int64' },
  semester: { type: 'integer' },
  expectedGraduationDate: { type: 'string', format: 'date' },
  role: { type: 'string', enum: ['student', 'admin'], description: 'Solo administradores.' },
  profilePhotoStoragePath: { type: 'string' },
  cvStoragePath: { type: 'string' },
  showProjectHistory: { type: 'boolean' },
};

const profileChangeProperties = {
  full_name: { type: 'string', maxLength: 150 },
  career_id: { type: 'integer', format: 'int64' },
  semester: { type: 'integer' },
  expected_graduation_date: { type: 'string', format: 'date' },
  profile_photo_storage_path: { type: 'string' },
  cv_storage_path: { type: 'string' },
  show_project_history: { type: 'boolean' },
};

const vacancyInputProperties = {
  projectId: { type: 'integer', format: 'int64' },
  careerId: { type: 'integer', format: 'int64' },
  title: { type: 'string', maxLength: 150 },
  description: { type: 'string' },
  positionsTotal: { type: 'integer' },
  hoursPerWeek: { type: 'number', format: 'float' },
  collaborationType: { type: 'string', enum: ['volunteer', 'paid'] },
  isUrgent: { type: 'boolean' },
  status: { type: 'string', enum: ['open', 'closed'] },
};

const vacancyChangeProperties = {
  project_id: { type: 'integer', format: 'int64' },
  career_id: { type: 'integer', format: 'int64' },
  title: { type: 'string', maxLength: 150 },
  description: { type: 'string' },
  positions_total: { type: 'integer' },
  hours_per_week: { type: 'number', format: 'float' },
  collaboration_type: { type: 'string', enum: ['volunteer', 'paid'] },
  is_urgent: { type: 'boolean' },
  status: { type: 'string', enum: ['open', 'closed'] },
};

const applicationInputProperties = {
  vacancyId: { type: 'integer', format: 'int64' },
  applicantId: { ...uuid, description: 'Se ignora: siempre es el usuario autenticado.' },
  status: { type: 'string', enum: ['pending', 'accepted', 'rejected', 'withdrawn'] },
  message: { type: 'string' },
};

const applicationChangeProperties = {
  vacancy_id: { type: 'integer', format: 'int64' },
  applicant_id: uuid,
  status: { type: 'string', enum: ['pending', 'accepted', 'rejected', 'withdrawn'] },
  message: { type: 'string' },
  reviewed_by: uuid,
  reviewed_at: dateTime,
};

const notificationInputProperties = {
  recipientId: { ...uuid, description: 'Se ignora para no administradores: siempre el usuario autenticado.' },
  notificationType: { type: 'string', maxLength: 50 },
  title: { type: 'string', maxLength: 180 },
  message: { type: 'string' },
};

const projectUpdateInputProperties = {
  projectId: { type: 'integer', format: 'int64' },
  title: { type: 'string', maxLength: 180 },
  content: { type: 'string' },
  updateType: { type: 'string', enum: ['progress', 'final_result'] },
};

const optional = (description: string) => ({
  type: 'object',
  description: `Cualquier subconjunto de los campos; todos son opcionales. ${description}`,
});

export const schemas = {
  Message: {
    type: 'object',
    properties: { message: { type: 'string' } },
    required: ['message'],
  },
  Project: {
    type: 'object',
    properties: {
      id: { type: 'integer', format: 'int64' },
      title: { type: 'string', maxLength: 180 },
      description: { type: 'string' },
      objective: { type: 'string' },
      estimated_duration_months: { type: 'integer' },
      created_by: uuid,
      moderation_status: { type: 'string', enum: ['pending', 'approved', 'rejected'] },
      project_status: { type: 'string', enum: ['recruiting', 'in_progress', 'completed'], nullable: true },
      reviewed_by: { ...uuid, nullable: true },
      reviewed_at: { ...dateTime, nullable: true },
      rejection_reason: { type: 'string', nullable: true },
      created_at: dateTime,
      updated_at: dateTime,
    },
    required: [
      'id',
      'title',
      'description',
      'objective',
      'estimated_duration_months',
      'created_by',
      'moderation_status',
      'created_at',
      'updated_at',
    ],
  },
  ProjectInput: {
    type: 'object',
    properties: projectProperties,
    required: ['title', 'description', 'objective', 'estimated_duration_months'],
  },
  ProjectChanges: { ...optional('created_by, created_at y updated_at no se pueden cambiar.'), properties: projectProperties },
  Profile: {
    type: 'object',
    properties: {
      id: uuid,
      full_name: { type: 'string', maxLength: 150 },
      career_id: { type: 'integer', format: 'int64' },
      semester: { type: 'integer' },
      expected_graduation_date: { type: 'string', format: 'date', nullable: true },
      role: { type: 'string', enum: ['student', 'admin'] },
      profile_photo_storage_path: { type: 'string', nullable: true },
      cv_storage_path: { type: 'string', nullable: true },
      show_project_history: { type: 'boolean' },
      created_at: dateTime,
      updated_at: dateTime,
    },
    required: ['id', 'full_name', 'career_id', 'semester', 'role', 'show_project_history'],
  },
  ProfileInput: {
    type: 'object',
    properties: profileInputProperties,
    required: ['fullName', 'careerId', 'semester'],
  },
  ProfileChanges: { ...optional('role, created_at y updated_at no se pueden cambiar.'), properties: profileChangeProperties },
  Vacancy: {
    type: 'object',
    properties: {
      id: { type: 'integer', format: 'int64' },
      project_id: { type: 'integer', format: 'int64' },
      career_id: { type: 'integer', format: 'int64', nullable: true },
      title: { type: 'string', maxLength: 150 },
      description: { type: 'string' },
      positions_total: { type: 'integer' },
      hours_per_week: { type: 'number', format: 'float' },
      collaboration_type: { type: 'string', enum: ['volunteer', 'paid'] },
      is_urgent: { type: 'boolean' },
      status: { type: 'string', enum: ['open', 'closed'] },
      created_at: dateTime,
      updated_at: dateTime,
    },
  },
  VacancyInput: {
    type: 'object',
    properties: vacancyInputProperties,
    required: [
      'projectId',
      'title',
      'description',
      'positionsTotal',
      'hoursPerWeek',
      'collaborationType',
      'isUrgent',
    ],
  },
  VacancyChanges: { ...optional('created_at y updated_at no se pueden cambiar.'), properties: vacancyChangeProperties },
  Application: {
    type: 'object',
    properties: {
      id: { type: 'integer', format: 'int64' },
      vacancy_id: { type: 'integer', format: 'int64' },
      applicant_id: uuid,
      status: { type: 'string', enum: ['pending', 'accepted', 'rejected', 'withdrawn'] },
      message: { type: 'string', nullable: true },
      reviewed_by: { ...uuid, nullable: true },
      applied_at: dateTime,
      reviewed_at: { ...dateTime, nullable: true },
    },
  },
  ApplicationInput: {
    type: 'object',
    properties: applicationInputProperties,
    required: ['vacancyId'],
  },
  ApplicationChanges: { ...optional('applied_at no se puede cambiar.'), properties: applicationChangeProperties },
  ProjectMember: {
    type: 'object',
    properties: {
      project_id: { type: 'integer', format: 'int64' },
      profile_id: uuid,
      joined_at: dateTime,
      left_at: { ...dateTime, nullable: true },
    },
  },
  ProjectMemberInput: {
    type: 'object',
    properties: {
      projectId: { type: 'integer', format: 'int64' },
      profileId: uuid,
    },
    required: ['projectId', 'profileId'],
  },
  ProjectUpdate: {
    type: 'object',
    properties: {
      id: { type: 'integer', format: 'int64' },
      project_id: { type: 'integer', format: 'int64' },
      created_by: uuid,
      title: { type: 'string', maxLength: 180 },
      content: { type: 'string' },
      update_type: { type: 'string', enum: ['progress', 'final_result'] },
      created_at: dateTime,
    },
  },
  ProjectUpdateInput: {
    type: 'object',
    properties: projectUpdateInputProperties,
    required: ['projectId', 'title', 'content', 'updateType'],
  },
  Notification: {
    type: 'object',
    properties: {
      id: { type: 'integer', format: 'int64' },
      recipient_id: uuid,
      notification_type: { type: 'string', maxLength: 50 },
      title: { type: 'string', maxLength: 180 },
      message: { type: 'string' },
      read_at: { ...dateTime, nullable: true },
      created_at: dateTime,
    },
  },
  NotificationInput: {
    type: 'object',
    properties: notificationInputProperties,
    required: ['notificationType', 'title', 'message'],
  },
  Career: {
    type: 'object',
    properties: { id: { type: 'integer', format: 'int64' }, name: { type: 'string', maxLength: 150 } },
  },
  CareerInput: {
    type: 'object',
    properties: { name: { type: 'string', maxLength: 150 } },
    required: ['name'],
  },
  Skill: {
    type: 'object',
    properties: { id: { type: 'integer', format: 'int64' }, name: { type: 'string', maxLength: 100 } },
  },
  SkillInput: {
    type: 'object',
    properties: { name: { type: 'string', maxLength: 100 } },
    required: ['name'],
  },
  Topic: {
    type: 'object',
    properties: { id: { type: 'integer', format: 'int64' }, name: { type: 'string', maxLength: 100 } },
  },
  TopicInput: {
    type: 'object',
    properties: { name: { type: 'string', maxLength: 100 } },
    required: ['name'],
  },
  AuthMe: {
    type: 'object',
    properties: {
      user: {
        type: 'object',
        properties: {
          id: uuid,
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['student', 'admin'] },
        },
      },
      profile: { $ref: '#/components/schemas/Profile' },
    },
  },
} as const;

const errorResponse = (description: string) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Message' } } },
});

export const responses = {
  BadRequest: errorResponse('Solicitud inválida (parámetros o cuerpo).'),
  Unauthorized: errorResponse('Falta la sesión de Supabase o es inválida.'),
  Forbidden: errorResponse('El usuario no tiene permiso para la operación.'),
  NotFound: errorResponse('El recurso no existe.'),
  InternalServerError: errorResponse('Error interno del servidor.'),
} as const;
