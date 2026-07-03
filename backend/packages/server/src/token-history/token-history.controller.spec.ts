import { Test, TestingModule } from '@nestjs/testing';
import { TokenHistoryController } from './token-history.controller';
import { TokenHistoryService } from './token-history.service';

describe('TokenHistoryController', () => {
  let controller: TokenHistoryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TokenHistoryController],
      providers: [TokenHistoryService],
    }).compile();

    controller = module.get<TokenHistoryController>(TokenHistoryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
