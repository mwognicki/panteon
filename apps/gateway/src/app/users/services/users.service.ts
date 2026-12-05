import { EntityRepository, FilterQuery } from "@mikro-orm/core";
import { InjectRepository } from "@mikro-orm/nestjs";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { LanguagesService } from "@panteon/gateway/app/languages/services/languages.service";
import { LanguageSortOrder } from "@panteon/gateway/app/languages/types/language-sort-order.enum";
import type { UserLanguageEmbeddable } from "@panteon/gateway/app/users/embeddables/user-language.embeddable";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import type {
  IUpdateUserLocalization,
  IUserLanguage,
} from "@panteon/gateway/app/users/users.types";
import { firstDefined } from "@panteon/gateway/shared/utils/chain.utils";
import { nullMap, nullOr } from "@panteon/gateway/shared/utils/null.utils";
import { StringUtils } from "@panteon/gateway/shared/utils/string.utils";

const DEFAULT_LANGUAGE = "en";
const DEFAULT_COUNTRY = "US";
const RECOVERY_PASSWORD_LENGTH = 24;

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(UserEntity)
    private readonly usersRepository: EntityRepository<UserEntity>,
    private readonly languagesService: LanguagesService,
  ) {}

  // @llm This runs outside any request context at application bootstrap, so it cannot
  // rely on the global unit-of-work interceptor and manages its own forked transaction instead.
  async createPrimaryUser() {
    const fork = this.usersRepository.getEntityManager().fork();

    await fork.begin();

    try {
      const aggregatedByPrimary = await this.aggregateByIsPrimary(fork.getRepository(UserEntity));
      if (aggregatedByPrimary.true >= 1) {
        this.logger.log(`🧑‍🦲Primary user exists, skipping...`);
        await fork.rollback();
        return;
      }

      const password = this.configService.get<string>(
        "users.defaultPassword",
        StringUtils.random(
          this.configService.getOrThrow<number>("users.defaultPasswordLength"),
          true,
          true,
          true,
          true,
        ),
      );
      const email = this.configService.getOrThrow<string>("users.defaultEmail");
      const created = await this.create(
        email,
        password,
        true,
        true,
        fork.getRepository(UserEntity),
      );
      await fork.commit();
      this.logger.log(
        `🧑‍🦲New primary user created! Email: ${email}, id: ${created.id}, password: ${password}`,
      );
    } catch (error) {
      await fork.rollback();
      this.logger.error(error);
    }
  }

  async create(
    email: string,
    password: string,
    isPrimary = false,
    force = false,
    repository?: EntityRepository<UserEntity>,
  ) {
    repository = repository ?? this.usersRepository;
    const passwordHash = await StringUtils.hash(password);

    if (!force) {
      // check the counts for primary and non-primary
      const aggregatedByIsPrimary = await this.aggregateByIsPrimary(repository);

      if (isPrimary) {
        if (aggregatedByIsPrimary.true > 0) {
          throw new Error("Only one primary user is allowed");
        }
      } else {
        if (aggregatedByIsPrimary.true < 1) {
          throw new Error("At least one primary user is required");
        }
      }
    }

    return repository.create({
      email,
      password: passwordHash,
      isPrimary,
    });
  }

  async getById(id: string) {
    return this.usersRepository.findOneOrFail({ id });
  }

  async findOne(where: FilterQuery<UserEntity>) {
    return this.usersRepository.findOne(where);
  }

  async resolveLanguage(language?: UserLanguageEmbeddable): Promise<IUserLanguage> {
    const available = await this.languagesService.getAvailableLanguages(LanguageSortOrder.ASC);
    const requestedLang = firstDefined([language?.preferred, language?.browser, DEFAULT_LANGUAGE]);
    const resolvedLang = available.some(({ iso2 }) => iso2 === requestedLang)
      ? requestedLang
      : DEFAULT_LANGUAGE;
    return {
      ...language,
      app: resolvedLang,
    };
  }

  resolveCountry(country?: string): string {
    return country ?? DEFAULT_COUNTRY;
  }

  update(user: UserEntity, payload: Partial<Pick<UserEntity, "firstname" | "lastname">>) {
    this.usersRepository.assign(user, payload);
  }

  updateLocalization(user: UserEntity, input: IUpdateUserLocalization) {
    this.usersRepository.assign(user, {
      country: nullOr(input.country, user.country),
      language:
        input.language === null ? undefined : nullMap(input.language ?? {}, user.language ?? {}),
    });
  }

  updateTimezone(user: UserEntity, timezone?: string | null) {
    this.usersRepository.assign(user, { timezone }, { ignoreUndefined: true });
  }

  updateSignalAppIdentifier(user: UserEntity, identifier?: string | null) {
    this.usersRepository.assign(user, {
      signalApp: nullOr(
        typeof identifier === "string" ? { identifier } : identifier,
        user.signalApp,
      ),
    });
  }

  async updatePassword(user: UserEntity, oldPassword: string, newPassword: string) {
    const isMatch = await StringUtils.verify(oldPassword, user.password);
    if (!isMatch) {
      throw new Error(`Invalid credentials`);
    }
    await this.setPassword(user, newPassword);
  }

  async regeneratePrimaryPassword(): Promise<string> {
    const fork = this.usersRepository.getEntityManager().fork();
    await fork.begin();

    try {
      const repository = fork.getRepository(UserEntity);
      const user = await repository.findOne({ isPrimary: true });
      if (!user) {
        throw new Error("Primary user does not exist. Start the Gateway to create it first.");
      }

      const password = StringUtils.random(RECOVERY_PASSWORD_LENGTH, true, true, true, true);
      await this.setPassword(user, password, repository);
      await fork.commit();
      return password;
    } catch (error) {
      await fork.rollback();
      throw error;
    }
  }

  updateEmail(user: UserEntity, newEmail: string) {
    this.usersRepository.assign(user, {
      email: newEmail,
    });
  }

  private async setPassword(
    user: UserEntity,
    password: string,
    repository: EntityRepository<UserEntity> = this.usersRepository,
  ): Promise<void> {
    repository.assign(user, { password: await StringUtils.hash(password) });
  }

  private async aggregateByIsPrimary(repository?: EntityRepository<UserEntity>) {
    repository = repository ?? this.usersRepository;
    const aggregates = await repository.countBy("isPrimary");
    return {
      true: aggregates["true"] ?? 0,
      false: aggregates["false"] ?? 0,
    };
  }
}
