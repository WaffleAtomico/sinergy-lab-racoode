import { NextRequest, NextResponse } from 'next/server';
import { ProjectMemberService } from '../../../services/project-member.service';
import { isValidPositiveNumber, isValidUuid } from '../../../utils/validation';
import {
  internalServerError,
  invalidIdResponse,
} from '../../../utils/http';

const projectMemberService = new ProjectMemberService();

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

    const members = await projectMemberService.getByProject(
      Number(projectId)
    );

    return NextResponse.json(members);
  } catch (error) {
    return internalServerError(
      'Error fetching project members:',
      error
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const projectId = Number(searchParams.get('projectId'));
    const profileId = searchParams.get('profileId');

    if (
      !isValidPositiveNumber(projectId) ||
      !profileId ||
      !isValidUuid(profileId)
    ) {
      return invalidIdResponse(
        'Valid projectId and profileId query parameters are required'
      );
    }

    const member = await projectMemberService.removeMember(
      projectId,
      profileId
    );

    if (!member) {
      return NextResponse.json(
        { message: 'Project member not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Project member removed',
    });
  } catch (error) {
    return internalServerError(
      'Error removing project member:',
      error
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, profileId } = body;

    if (!projectId || !profileId) {
      return NextResponse.json(
        { message: 'projectId and profileId are required' },
        { status: 400 }
      );
    }

    const existingMember =
      await projectMemberService.getByProjectAndProfile(
        Number(projectId),
        profileId
      );

    if (existingMember) {
      return NextResponse.json(
        { message: 'User is already a member of this project' },
        { status: 409 }
      );
    }

    const member = await projectMemberService.addMember(
      Number(projectId),
      profileId
    );

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return internalServerError(
      'Error adding project member:',
      error
    );
  }
}