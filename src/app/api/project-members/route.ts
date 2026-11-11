import { NextRequest, NextResponse } from 'next/server';
import { ProjectMemberService } from '../../../services/project-member.service';
import * as logger from '../../../utils/logger';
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

    const members = await projectMemberService.getByProject(Number(projectId));
    return NextResponse.json(members);
  } catch (error) {
    logger.logError('Error fetching project members:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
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

    const member = await projectMemberService.addMember(Number(projectId), profileId);
    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    logger.logError('Error adding project member:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
