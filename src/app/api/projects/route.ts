import { NextRequest, NextResponse } from 'next/server';
import { ProjectService } from '../../../services/project.service';
import * as logger from '../../../utils/logger';

const projectService = new ProjectService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const projects = await projectService.getAll(limit, offset);
    return NextResponse.json(projects);
  } catch (error) {
    logger.logError('Error fetching projects:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Basic validation since Zod is not installed
    if (!body.title || !body.description || !body.objective) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const project = await projectService.create(body);
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    logger.logError('Error creating project:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
