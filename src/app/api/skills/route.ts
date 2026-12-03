import { NextRequest, NextResponse } from 'next/server';
import { SkillService } from '@/src/services/skill.service';
import { getAuthContext, forbidden, unauthorized } from '@/src/lib/auth';
import * as logger from '@/src/utils/logger';

const skillService = new SkillService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const id = searchParams.get('id');

    if (id) {
      const skill = await skillService.getById(Number(id));
      if (!skill) {
        return NextResponse.json(
          { message: 'Skill not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(skill);
    }

    const skills = await skillService.getAll();
    return NextResponse.json(skills);
  } catch (error) {
    logger.logError('Error fetching skills:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }
    if (auth.role !== 'admin') {
      return forbidden();
    }

    const body = await request.json();
    const skill = await skillService.create(body);
    return NextResponse.json(skill, { status: 201 });
  } catch (error) {
    logger.logError('Error creating skill:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
