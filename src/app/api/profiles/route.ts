import { NextRequest, NextResponse } from 'next/server';
import { ProfileService } from '../../../services/profile.service';
import * as logger from '../../../utils/logger';
const profileService = new ProfileService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const id = searchParams.get('id');

    if (id) {
      const profile = await profileService.getById(id);
      if (!profile) {
        return NextResponse.json(
          { message: 'Profile not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(profile);
    }

    const profiles = await profileService.getAll();
    return NextResponse.json(profiles);
  } catch (error) {
    logger.logError('Error fetching profiles:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profile = await profileService.create(body);
    return NextResponse.json(profile, { status: 201 });
  } catch (error) {
    logger.logError('Error creating profile:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
