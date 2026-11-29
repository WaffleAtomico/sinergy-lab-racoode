import { NextRequest, NextResponse } from 'next/server';
import { ProjectUpdateService } from '../../../services/project-update.service';
import { isValidPositiveNumber } from '../../../utils/validation';
import {
  internalServerError,
  invalidIdResponse,
} from '../../../utils/http';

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
    return internalServerError('Error fetching project updates:', error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get('id'));
    if (!isValidPositiveNumber(id)) {
      return invalidIdResponse();
    }

    const deleted = await projectUpdateService.delete(id);
    if (!deleted) {
      return NextResponse.json(
        { message: 'Project update not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: 'Project update deleted' });
  } catch (error) {
    return internalServerError('Error deleting project update:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const update = await projectUpdateService.create(body);
    return NextResponse.json(update, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating project update:', error);
  }
}
