import { PrismaClient } from '@prisma/client';
import { buildInitialData } from '../src/db/seedData.js';

const prisma = new PrismaClient();

async function main() {
  const data = await buildInitialData();

  for (const user of data.users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        name: user.name,
        avatarUrl: user.avatarUrl,
        age: user.age,
        city: user.city,
        neighborhood: user.neighborhood,
        bio: user.bio,
        interests: user.interests,
        preferredActivities: user.preferredActivities,
        socialPreference: user.socialPreference,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        phoneLast4: user.phoneLast4,
        role: user.role,
        profileVisibility: user.profileVisibility,
        showOnlineStatus: user.showOnlineStatus,
        locationPrivacy: user.locationPrivacy,
        onboardingCompleted: user.onboardingCompleted,
      },
    });
  }

  for (const com of data.communities) {
    await prisma.community.upsert({
      where: { slug: com.slug },
      update: {},
      create: {
        id: com.id,
        name: com.name,
        slug: com.slug,
        category: com.category,
        description: com.description,
        coverImage: com.coverImage,
        city: com.city,
        isPublic: com.isPublic,
        creatorId: com.creatorId,
      },
    });
  }

  for (const evt of data.events) {
    await prisma.event.upsert({
      where: { slug: evt.slug },
      update: {},
      create: {
        id: evt.id,
        title: evt.title,
        slug: evt.slug,
        description: evt.description,
        category: evt.category,
        coverImage: evt.coverImage,
        venueName: evt.venueName,
        neighborhood: evt.neighborhood,
        city: evt.city,
        latitude: evt.latitude,
        longitude: evt.longitude,
        startTime: new Date(evt.startTime),
        endTime: evt.endTime ? new Date(evt.endTime) : null,
        maxParticipants: evt.maxParticipants,
        isPaid: evt.isPaid,
        priceInr: evt.priceInr,
        visibility: evt.visibility,
        status: evt.status,
        hostId: evt.hostId,
        communityId: evt.communityId,
      },
    });
  }

  console.log('Seeded PostgreSQL database via Prisma successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
