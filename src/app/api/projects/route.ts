import { NextRequest, NextResponse } from 'next/server';
import { ProjectService } from '../../../services/project.service';
import type { NewProject } from '../../../models/projects';
import { getAuthContext, unauthorized } from '../../../lib/auth';
import { isValidPositiveNumber } from '../../../utils/validation';
import {
  internalServerError,
  invalidBodyResponse,
  invalidIdResponse,
  readUpdateBody,
} from '../../../utils/http';

const projectService = new ProjectService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const projects = await projectService.getAll(limit, offset);
    return NextResponse.json(projects);
  } catch (error) {
    return internalServerError('Error fetching projects:', error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get('id'));
    if (!isValidPositiveNumber(id)) {
      return invalidIdResponse();
    }

    const data = await readUpdateBody<NewProject>(request, [
      'created_by',
      'created_at',
      'updated_at',
    ]);
    if (!data) {
      return invalidBodyResponse();
    }

    const project = await projectService.update(id, data);
    if (!project) {
      return NextResponse.json(
        { message: 'Project not found' },
        { status: 404 }
      );
    }
    return NextResponse.json(project);
  } catch (error) {
    return internalServerError('Error updating project:', error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = Number(request.nextUrl.searchParams.get('id'));
    if (!isValidPositiveNumber(id)) {
      return invalidIdResponse();
    }

    const deleted = await projectService.delete(id);
    if (!deleted) {
      return NextResponse.json(
        { message: 'Project not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: 'Project deleted' });
  } catch (error) {
    return internalServerError('Error deleting project:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }

    const body = await request.json();

    // Basic validation since Zod is not installed
    if (!body.title || !body.description || !body.objective) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Ownership and moderation fields always come from the verified session.
    body.createdBy = auth.userId;
    if (auth.role !== 'admin') {
      delete body.moderationStatus;
      delete body.reviewedBy;
      delete body.reviewedAt;
      delete body.rejectionReason;
    }

    const project = await projectService.create(body);
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating project:', error);
  }
}
