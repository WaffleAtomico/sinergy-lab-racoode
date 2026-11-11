import { NextRequest, NextResponse } from 'next/server';
import { VacancyService } from '../../../services/vacancy.service';
import * as logger from '../../../utils/logger';
const vacancyService = new VacancyService();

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
    logger.logError('Error fetching vacancies:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const vacancy = await vacancyService.create(body);
    return NextResponse.json(vacancy, { status: 201 });
  } catch (error) {
    logger.logError('Error creating vacancy:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
