
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { JwtModule, JwtService } from '@nestjs/jwt';
import request from 'supertest';

import { SmartRescueController } from '../src/smart-rescue/smart-rescue.controller';
import { SmartRescueService } from '../src/smart-rescue/smart-rescue.service';
import { JwtAuthGuard, RolesGuard } from '../src/common/auth';
import { Role } from '@prisma/client';

describe('Smart Rescue API (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  const mockSmartRescueService = {
    getRecommendations: jest.fn(),
  };

  const donorUser = {
    sub: 'donor-user-1',
    email: 'donor@foodbridge.local',
    role: Role.DONOR,
    fullName: 'Test Donor',
  };

  const adminUser = {
    sub: 'admin-user-1',
    email: 'admin@foodbridge.local',
    role: Role.ADMIN,
    fullName: 'Test Admin',
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'smart-rescue-e2e-test-secret',
          signOptions: { expiresIn: '1h' },
        }),
      ],
      controllers: [SmartRescueController],
      providers: [
        JwtAuthGuard,
        RolesGuard,
        {
          provide: SmartRescueService,
          useValue: mockSmartRescueService,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');

    jwtService = moduleRef.get<JwtService>(JwtService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();

    mockSmartRescueService.getRecommendations.mockResolvedValue({
      donation: {
        id: 'donation-1',
        title: 'Fresh Rice Bags',
        category: 'GRAINS',
        availableQuantity: 100,
        unit: 'kg',
        city: 'Awka',
        state: 'Anambra',
        collectionDeadline: new Date(
          Date.now() + 24 * 60 * 60 * 1000,
        ),
      },
      totalEligibleOrganizations: 1,
      recommendations: [
        {
          organization: {
            id: 'ngo-1',
            name: 'Community Care Initiative',
            type: 'NGO',
            city: 'Awka',
            state: 'Anambra',
            verificationStatus: 'VERIFIED',
          },
          score: 100,
          categoryScore: 40,
          capacityScore: 30,
          locationScore: 30,
          urgency: 'HIGH',
          reasons: [
            'Preferred food category',
            'Same city and state',
          ],
        },
      ],
    });
  });

  it('allows an authenticated donor to get recommendations', async () => {
    const token = await jwtService.signAsync(donorUser);

    const response = await request(app.getHttpServer())
      .get(
        '/api/v1/smart-rescue/donations/donation-1/recommendations',
      )
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.totalEligibleOrganizations).toBe(1);

    expect(
      response.body.recommendations[0].organization.name,
    ).toBe('Community Care Initiative');

    expect(
      mockSmartRescueService.getRecommendations,
    ).toHaveBeenCalledWith(
      'donation-1',
      donorUser.sub,
      Role.DONOR,
    );
  });

  it('allows an authenticated admin to get recommendations', async () => {
    const token = await jwtService.signAsync(adminUser);

    await request(app.getHttpServer())
      .get(
        '/api/v1/smart-rescue/donations/donation-1/recommendations',
      )
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(
      mockSmartRescueService.getRecommendations,
    ).toHaveBeenCalledWith(
      'donation-1',
      adminUser.sub,
      Role.ADMIN,
    );
  });

  it('rejects requests without an authentication token', async () => {
    await request(app.getHttpServer())
      .get(
        '/api/v1/smart-rescue/donations/donation-1/recommendations',
      )
      .expect(401);

    expect(
      mockSmartRescueService.getRecommendations,
    ).not.toHaveBeenCalled();
  });

  it('rejects an authenticated NGO account', async () => {
    const ngoToken = await jwtService.signAsync({
      ...donorUser,
      role: Role.NGO,
    });

    await request(app.getHttpServer())
      .get(
        '/api/v1/smart-rescue/donations/donation-1/recommendations',
      )
      .set('Authorization', `Bearer ${ngoToken}`)
      .expect(403);

    expect(
      mockSmartRescueService.getRecommendations,
    ).not.toHaveBeenCalled();
  });
});
