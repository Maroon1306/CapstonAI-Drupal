import { Test, TestingModule } from '@nestjs/testing';
import { TokenHistoryService } from './token-history.service';

describe('TokenHistoryService', () => {
  let service: TokenHistoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TokenHistoryService],
    }).compile();

    service = module.get<TokenHistoryService>(TokenHistoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
