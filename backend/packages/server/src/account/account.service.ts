import { Injectable } from '@nestjs/common';
import { CreateAccountDto } from './dto/create-account.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Account } from 'src/_typeorm/entities';
import { Repository } from 'typeorm';

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Account) private accountRepo: Repository<Account>,
  ) {}

  create(data: CreateAccountDto) {
    return this.accountRepo.save(this.accountRepo.create(data));
  }

  async getAccountById(id: string) {
    return this.accountRepo.findOne({ where: { id } });
  }

  async getAccountByPluginId(pluginId: string) {
    return this.accountRepo.findOne({
      where: { customerId: pluginId },
    });
  }
}
