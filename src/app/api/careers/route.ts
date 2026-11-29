import { NextRequest, NextResponse } from 'next/server';
import { CareerService } from '../../../services/career.service';
import { getAuthContext, forbidden, unauthorized } from '../../../lib/auth';
import * as logger from '../../../utils/logger';
const careerService = new CareerService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const id = searchParams.get('id');

    if (id) {
      const career = await careerService.getById(Number(id));
      if (!career) {
        return NextResponse.json(
          { message: 'Career not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(career);
    }

    const careers = await careerService.getAll();
    return NextResponse.json(careers);
  } catch (error) {
    logger.logError('Error fetching careers:', error);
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
    const career = await careerService.create(body);
    return NextResponse.json(career, { status: 201 });
  } catch (error) {
    logger.logError('Error creating career:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
