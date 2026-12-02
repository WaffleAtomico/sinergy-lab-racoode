import { NextRequest, NextResponse } from 'next/server';
import { ProfileService } from '../../../services/profile.service';
import type { Profile } from '../../../repositories/profile.repository';
import { isValidUuid } from '../../../utils/validation';
import {
  internalServerError,
  invalidBodyResponse,
  invalidIdResponse,
  readUpdateBody,
} from '../../../utils/http';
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
    return internalServerError('Error fetching profiles:', error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id || !isValidUuid(id)) {
      return invalidIdResponse();
    }

    const data = await readUpdateBody<Profile>(request, [
      'role',
      'created_at',
      'updated_at',
    ]);
    if (!data) {
      return invalidBodyResponse();
    }

    const profile = await profileService.update(id, data);
    if (!profile) {
      return NextResponse.json(
        { message: 'Profile not found' },
        { status: 404 }
      );
    }
    return NextResponse.json(profile);
  } catch (error) {
    return internalServerError('Error updating profile:', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profile = await profileService.create(body);
    return NextResponse.json(profile, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating profile:', error);
  }
}
