import { NextRequest, NextResponse } from 'next/server';
import { ProjectService } from '../../../../services/project.service';
import { getAuthContext, forbidden, unauthorized } from '../../../../lib/auth';
import * as logger from '../../../../utils/logger';

const projectService = new ProjectService();

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }

    const { id } = await params;
    const projectId = Number(id);
    if (!Number.isInteger(projectId)) {
      return NextResponse.json({ message: 'Invalid project id' }, { status: 400 });
    }

    const project = await projectService.getById(projectId);
    if (!project) {
      return NextResponse.json({ message: 'Project not found' }, { status: 404 });
    }

    const isAdmin = auth.role === 'admin';
    const isOwner = project.created_by === auth.userId;
    if (!isAdmin && !isOwner) {
      return forbidden();
    }

    const body = await request.json();

    if (isAdmin) {
      if (body.moderationStatus) {
        body.reviewedBy = auth.userId;
        body.reviewedAt = new Date();
      }
    } else {
      // Students can edit their own project, but never moderate it.
      delete body.moderationStatus;
      delete body.reviewedBy;
      delete body.reviewedAt;
      delete body.rejectionReason;
    }

    const updated = await projectService.update(projectId, body);
    return NextResponse.json(updated);
  } catch (error) {
    logger.logError('Error updating project:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }

    if (auth.role !== 'admin') {
      return forbidden();
    }

    const { id } = await params;
    const projectId = Number(id);
    if (!Number.isInteger(projectId)) {
      return NextResponse.json({ message: 'Invalid project id' }, { status: 400 });
    }

    const deleted = await projectService.delete(projectId);
    if (!deleted) {
      return NextResponse.json({ message: 'Project not found' }, { status: 404 });
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    logger.logError('Error deleting project:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
