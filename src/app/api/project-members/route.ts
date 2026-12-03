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
    const profileId =
      searchParams.get('profile_id') ||
      searchParams.get('profileId') ||
      searchParams.get('user_id');

    if (projectId) {
      const members = await projectMemberService.getByProject(Number(projectId));
      return NextResponse.json(members);
    }

    if (profileId) {
      if (!isValidUuid(profileId)) {
        return invalidIdResponse('Valid profileId query parameter is required');
      }
      const projects = await projectMemberService.getByProfile(profileId);
      return NextResponse.json(projects);
    }

    return NextResponse.json(
      { message: 'projectId or profile_id query parameter is required' },
      { status: 400 }
    );
  } catch (error) {
    return internalServerError('Error fetching project members:', error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const projectId = Number(searchParams.get('projectId'));
    const profileId = searchParams.get('profileId');

    if (!isValidPositiveNumber(projectId) || !profileId || !isValidUuid(profileId)) {
      return invalidIdResponse(
        'Valid projectId and profileId query parameters are required'
      );
    }

    const member = await projectMemberService.removeMember(projectId, profileId);
    if (!member) {
      return NextResponse.json(
        { message: 'Project member not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: 'Project member removed' });
  } catch (error) {
    return internalServerError('Error removing project member:', error);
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

    const member = await projectMemberService.addMember(Number(projectId), profileId);
    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return internalServerError('Error adding project member:', error);
  }
}