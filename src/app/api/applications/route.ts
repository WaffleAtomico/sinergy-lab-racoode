import { NextRequest, NextResponse } from 'next/server';
import { ApplicationService } from '../../../services/application.service';
import { NotificationService } from '../../../services/notification.service';
import type { Application } from '../../../repositories/application.repository';
import { getAuthContext, unauthorized } from '../../../lib/auth';
import { db } from '../../../lib/supabase';
import { isValidPositiveNumber } from '../../../utils/validation';
import {
  internalServerError,
  invalidBodyResponse,
  invalidIdResponse,
  readUpdateBody,
} from '../../../utils/http';

const applicationService = new ApplicationService();
const notificationService = new NotificationService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const vacancyId = searchParams.get('vacancyId');
    const applicantId =
      searchParams.get('applicant_id') || searchParams.get('applicantId');
    const id = searchParams.get('id');

    if (vacancyId) {
      const applications = await applicationService.getByVacancy(Number(vacancyId));
      return NextResponse.json(applications);
    }

    if (applicantId) {
      const applications = await applicationService.getByApplicant(applicantId);
      return NextResponse.json(applications);
    }

    if (id) {
      const application = await applicationService.getById(Number(id));
      if (!application) {
        return NextResponse.json(
          { message: 'Application not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(application);
    }

    return NextResponse.json(
      { message: 'Provide vacancyId, applicant_id, or id query parameter' },
      { status: 400 }
    );
  } catch (error) {
    return internalServerError('Error fetching applications:', error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get('id'));
    if (!isValidPositiveNumber(id)) {
      return invalidIdResponse();
    }

    const data = await readUpdateBody<Application>(request, ['applied_at']);
    if (!data) {
      return invalidBodyResponse();
    }

    const application = await applicationService.update(id, data);
    if (!application) {
      return NextResponse.json(
        { message: 'Application not found' },
        { status: 404 }
      );
    }

    // Notificar al postulante si su solicitud fue aceptada o rechazada
    if (
      (data.status === 'accepted' || data.status === 'rejected') &&
      application.applicant_id
    ) {
      try {
        await notificationService.create({
          recipientId: application.applicant_id,
          notificationType: 'Postulación',
          title:
            data.status === 'accepted'
              ? '¡Tu postulación fue aceptada!'
              : 'Actualización en tu postulación',
          message:
            data.status === 'accepted'
              ? 'El líder del proyecto aceptó tu solicitud. Revisa tus proyectos activos.'
              : 'El líder del proyecto ha revisado tu solicitud.',
        });
      } catch (notifError) {
        console.error('No se pudo crear la notificación de estado:', notifError);
      }
    }

    return NextResponse.json(application);
  } catch (error) {
    return internalServerError('Error updating application:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }

    const body = await request.json();
    const vacancyId = Number(body.vacancyId ?? body.vacancy_id);

    const normalizedBody = {
      ...body,
      vacancyId,
      applicantId: auth.userId,
      message: body.message ?? body.motivation ?? '',
    };

    const application = await applicationService.create(normalizedBody);

    // Buscar el proyecto de la vacante para notificar a su líder
    try {
      if (vacancyId) {
        const { data: vacancy } = await db
          .from('vacancies')
          .select('title, project_id')
          .eq('id', vacancyId)
          .maybeSingle();

        if (vacancy?.project_id) {
          const { data: project } = await db
            .from('projects')
            .select('title, created_by')
            .eq('id', vacancy.project_id)
            .maybeSingle();

          const ownerId = project?.created_by;
          if (ownerId && ownerId !== application.applicant_id) {
            await notificationService.create({
              recipientId: ownerId,
              notificationType: 'Postulación',
              title: `Nueva postulación en ${project?.title || 'tu proyecto'}`,
              message: `Un estudiante se postuló a la vacante "${vacancy.title || 'disponible'}".`,
            });
          }
        }
      }
    } catch (notifError) {
      console.error('No se pudo crear la notificación de nueva postulación:', notifError);
    }

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating application:', error);
  }
}