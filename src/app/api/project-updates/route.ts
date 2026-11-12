import { NextRequest, NextResponse } from 'next/server';
import { ProjectUpdateService } from '../../../services/project-update.service';
import * as logger from '../../../utils/logger';

const projectUpdateService = new ProjectUpdateService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json(
        { message: 'projectId query parameter is required' },
        { status: 400 }
      );
    }

    const updates = await projectUpdateService.getByProject(Number(projectId));
    return NextResponse.json(updates);
  } catch (error) {
    logger.logError('Error fetching project updates:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const update = await projectUpdateService.create(body);
    return NextResponse.json(update, { status: 201 });
  } catch (error) {
    logger.logError('Error creating project update:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
