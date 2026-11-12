import { NextRequest, NextResponse } from 'next/server';
import { ApplicationService } from '../../../services/application.service';
import * as logger from '../../../utils/logger';
const applicationService = new ApplicationService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const vacancyId = searchParams.get('vacancyId');
    const id = searchParams.get('id');

    if (vacancyId) {
      const applications = await applicationService.getByVacancy(Number(vacancyId));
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

    return NextResponse.json({ message: 'Provide vacancyId or id query parameter' }, { status: 400 });
  } catch (error) {
    logger.logError('Error fetching applications:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const application = await applicationService.create(body);
    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    logger.logError('Error creating application:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
