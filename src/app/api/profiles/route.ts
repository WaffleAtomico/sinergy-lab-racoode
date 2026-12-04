import { NextRequest, NextResponse } from 'next/server';
import { ProfileService } from '../../../services/profile.service';
import type { Profile } from '../../../repositories/profile.repository';
import {
  getAuthContext,
  getAuthenticatedUser,
  forbidden,
  unauthorized,
} from '../../../lib/auth';
import { isInstitutionalEmail, isValidUuid } from '../../../utils/validation';
import {
  internalServerError,
  invalidBodyResponse,
  invalidIdResponse,
  readUpdateBody,
} from '../../../utils/http';

const profileService = new ProfileService();

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return unauthorized();
    }

    const { searchParams } = request.nextUrl;
    const id = searchParams.get('id');

    if (id) {
      if (auth.role !== 'admin' && id !== auth.userId) {
        return forbidden();
      }

      const profile = await profileService.getById(id);
      if (!profile) {
        return NextResponse.json(
          { message: 'Profile not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(profile);
    }

    if (auth.role !== 'admin') {
      return forbidden();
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
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return unauthorized();
    }

    if (!isInstitutionalEmail(authUser.email)) {
      return NextResponse.json(
        { message: 'Only @iteso.mx email addresses are allowed' },
        { status: 403 }
      );
    }

    const existing = await profileService.getById(authUser.userId);
    const body = await request.json();
    const targetId = body.id || authUser.userId;

    if (targetId !== authUser.userId && existing?.role !== 'admin') {
      return forbidden();
    }

    if (existing?.role !== 'admin') {
      body.role = 'student';
    }
    body.id = targetId;

    const profile = await profileService.create(body);
    return NextResponse.json(profile, { status: 201 });
  } catch (error) {
    return internalServerError('Error creating profile:', error);
  }
}