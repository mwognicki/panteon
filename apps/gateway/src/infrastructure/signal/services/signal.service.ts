import { EntityManager } from "@mikro-orm/postgresql";
import { Inject, Injectable } from "@nestjs/common";
import type { ConfigType } from "@nestjs/config";
import { UsersService } from "@panteon/gateway/app/users/services/users.service";
import signalConfig from "@panteon/gateway/infrastructure/signal/config/signal.config";
import { SignalSettingsEntity } from "@panteon/gateway/infrastructure/signal/entities/signal-settings.entity";
import { SIGNAL_CLI_PROBE } from "@panteon/gateway/infrastructure/signal/signal-cli.probe";
import type {
  ISignalStatus,
  TSignalCliProbe,
} from "@panteon/gateway/infrastructure/signal/types/signal.types";

@Injectable()
export class SignalService {
  constructor(
    @Inject(signalConfig.KEY) private readonly config: ConfigType<typeof signalConfig>,
    private readonly em: EntityManager,
    @Inject(SIGNAL_CLI_PROBE) private readonly probeCli: TSignalCliProbe,
    private readonly usersService: UsersService,
  ) {}

  async getStatus(): Promise<ISignalStatus> {
    // Keep a fresh identity map without taking a second pool connection inside
    // the request's unit of work. Post-commit transport callers have no active
    // transaction and read the committed preference normally.
    const settings = await this.em
      .fork({ keepTransactionContext: true })
      .findOneOrFail(SignalSettingsEntity, SignalSettingsEntity.ID);
    return {
      isEnabled: settings.isEnabled,
      isCliAvailable: await this.isCliAvailable(),
    };
  }

  async isCliAvailable(): Promise<boolean> {
    return this.probeCli(this.config.cliPath);
  }

  async assertCanManage(actorId: string): Promise<void> {
    const actor = await this.usersService.getById(actorId);
    const settings = await this.em.findOneOrFail(SignalSettingsEntity, SignalSettingsEntity.ID);
    settings.assertCanManage(actor.isPrimary);
  }

  async setEnabled(actorId: string, isEnabled: boolean): Promise<true> {
    const actor = await this.usersService.getById(actorId);
    const settings = await this.em.findOneOrFail(SignalSettingsEntity, SignalSettingsEntity.ID, {
      refresh: true,
    });
    settings.setEnabled(isEnabled, actor.isPrimary);
    await this.em.flush();
    return true;
  }
}
