import { NextRequest, NextResponse } from 'next/server';
import { ApplicationService } from '../../../services/application.service';
import type { Application } from '../../../repositories/application.repository';
import { isValidPositiveNumber } from '../../../utils/validation';
import {
  internalServerError,
  invalidBodyResponse,
  invalidIdResponse,
  readUpdateBody,
} from '../../../utils/http';
const applicationService = new ApplicationService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const vacancyId = searchParams.get('vacancyId');
    const id = searchParams.get('id');
    const applicantId = searchParams.get('applicant_id') || searchParams.get('applicantId');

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

    return NextResponse.json({ message: 'Provide vacancyId or id query parameter' }, { status: 400 });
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
    return NextResponse.json(application);
  } catch (error) {
    return internalServerError('Error updating application:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const application = await applicationService.create(body);
    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating application:', error);
  }
}
