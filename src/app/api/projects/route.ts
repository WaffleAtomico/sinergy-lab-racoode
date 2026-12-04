import { NextRequest, NextResponse } from 'next/server';
import { ProjectService } from '../../../services/project.service';
import { NotificationService } from '../../../services/notification.service';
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
const notificationService = new NotificationService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const limit = Number.parseInt(searchParams.get('limit') || '100', 10);
    const offset = Number.parseInt(searchParams.get('offset') || '0', 10);
    const createdBy =
      searchParams.get('created_by') || searchParams.get('createdBy');

    if (id) {
      const project = await projectService.getById(Number(id));
      if (!project) {
        return NextResponse.json(
          { message: 'Project not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(project);
    }

    const projects = await projectService.getAll(limit, offset);

    if (createdBy) {
      return NextResponse.json(
        projects.filter((p) => p.created_by === createdBy)
      );
    }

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

    if (!body.title || !body.description || !body.objective) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Ownership and moderation fields always come from the verified session.
    body.createdBy = auth.userId;
    body.created_by = auth.userId;
    if (auth.role !== 'admin') {
      delete body.moderationStatus;
      delete body.reviewedBy;
      delete body.reviewedAt;
      delete body.rejectionReason;
    }

    const project = await projectService.create(body);

    const creatorId = body.created_by || auth.userId;
    if (creatorId) {
      try {
        await notificationService.create({
          recipientId: creatorId,
          notificationType: 'Proyecto',
          title: 'Propuesta de proyecto enviada',
          message: `Tu proyecto "${body.title}" fue registrado con estado pendiente y está en revisión.`,
        });
      } catch (notifError) {
        console.error('Error creando notificación de proyecto:', notifError);
      }
    }

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating project:', error);
  }
}