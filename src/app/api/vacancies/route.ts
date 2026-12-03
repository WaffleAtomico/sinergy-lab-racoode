import { NextRequest, NextResponse } from 'next/server';
import { VacancyService } from '../../../services/vacancy.service';
import type { Vacancy } from '../../../repositories/vacancy.repository';
import { ProjectService } from '../../../services/project.service';
import { getAuthContext, forbidden, unauthorized } from '../../../lib/auth';
import { isValidPositiveNumber } from '../../../utils/validation';
import {
  internalServerError,
  invalidBodyResponse,
  invalidIdResponse,
  readUpdateBody,
} from '../../../utils/http';
const vacancyService = new VacancyService();
const projectService = new ProjectService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const projectId = searchParams.get('projectId');
    const id = searchParams.get('id');

    if (projectId) {
      const vacancies = await vacancyService.getByProject(Number(projectId));
      return NextResponse.json(vacancies);
    }

    if (id) {
      const vacancy = await vacancyService.getById(Number(id));
      if (!vacancy) {
        return NextResponse.json(
          { message: 'Vacancy not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(vacancy);
    }

    return NextResponse.json({ message: 'Provide projectId or id query parameter' }, { status: 400 });
  } catch (error) {
    return internalServerError('Error fetching vacancies:', error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get('id'));
    if (!isValidPositiveNumber(id)) {
      return invalidIdResponse();
    }

    const data = await readUpdateBody<Vacancy>(request, ['created_at', 'updated_at']);
    if (!data) {
      return invalidBodyResponse();
    }

    const vacancy = await vacancyService.update(id, data);
    if (!vacancy) {
      return NextResponse.json(
        { message: 'Vacancy not found' },
        { status: 404 }
      );
    }
    return NextResponse.json(vacancy);
  } catch (error) {
    return internalServerError('Error updating vacancy:', error);
  }
}


export async function DELETE(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get('id'));
    if (!isValidPositiveNumber(id)) {
      return invalidIdResponse();
    }

    const deleted = await vacancyService.delete(id);

    if (deleted === 'conflict') {
      return NextResponse.json(
        { message: 'Cannot delete vacancy with related records' },
        { status: 409 }
      );
    }

    if (!deleted) {
      return NextResponse.json(
        { message: 'Vacancy not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Vacancy deleted' });
  } catch (error) {
    return internalServerError('Error deleting vacancy:', error);
  }
}


export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }

    const body = await request.json();

    const projectId = Number(body.projectId ?? body.project_id);
    const project = await projectService.getById(projectId);
    if (!project) {
      return NextResponse.json({ message: 'Project not found' }, { status: 404 });
    }
    if (auth.role !== 'admin' && project.created_by !== auth.userId) {
      return forbidden();
    }

    const vacancy = await vacancyService.create(body);
    return NextResponse.json(vacancy, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating vacancy:', error);
  }
}
