import { Body, Controller, Post } from '@nestjs/common';
import { SeedService } from './seed.service';
import { SeedOrgService } from './seed-org.service';

@Controller('seed')
export class SeedController {
  constructor(
    private readonly seed: SeedService,
    private readonly seedOrg: SeedOrgService,
  ) {}

  @Post('user')
  seedUser(@Body() body: { email: string; password: string }) {
    return this.seed.createUser(body.email, body.password);
  }
  @Post('org')
  seedOrgForUser(@Body() body: { userId: string }) {
    return this.seedOrg.seedOwner(body.userId);
  }
}
