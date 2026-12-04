import { EntityRepository, FilterQuery } from "@mikro-orm/core";
import { InjectRepository } from "@mikro-orm/nestjs";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { UserLanguageEmbeddable } from "@panteon/gateway/app/users/embeddables/user-language.embeddable";
import type { UserSignalAppEmbeddable } from "@panteon/gateway/app/users/embeddables/user-signal-app.embeddable";
import { UserEntity } from "@panteon/gateway/app/users/entities/user.entity";
import type { IUpdateUserLanguage, IUserLanguage } from "@panteon/gateway/app/users/users.types";
import { firstDefined, itemOr } from "@panteon/gateway/shared/utils/chain.utils";
import { joinLocale, splitLocale } from "@panteon/gateway/shared/utils/locale.utils";
import { nullOr } from "@panteon/gateway/shared/utils/null.utils";
import { StringUtils } from "@panteon/gateway/shared/utils/string.utils";
import { createValidationException } from "@panteon/gateway/shared/validation/create-validation-exception";
import { isPhoneNumber, isURL, isUUID, ValidationError } from "class-validator";

const DEFAULT_LOCALE = "en-US";
const DEFAULT_LOCALE_PARTS = splitLocale(DEFAULT_LOCALE);
const DEFAULT_LANGUAGE = firstDefined([DEFAULT_LOCALE_PARTS.lang]);
const DEFAULT_REGION = firstDefined([DEFAULT_LOCALE_PARTS.region]);

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(UserEntity)
    private readonly usersRepository: EntityRepository<UserEntity>,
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

  // @llm Mock only the lookup data. Keep this asynchronous boundary so an external
  // provider can replace the placeholder without changing resolution or its callers.
  getAvailableLanguages(): Promise<readonly [string, ...string[]]> {
    return Promise.resolve([DEFAULT_LOCALE]);
  }

  async resolveLanguage(language?: UserLanguageEmbeddable): Promise<IUserLanguage> {
    const available = await this.getAvailableLanguages();
    if (available.length !== 1) {
      throw new Error("Language resolution currently requires exactly one available language");
    }

    const { lang: defLang = DEFAULT_LANGUAGE, region: defRegion = DEFAULT_REGION } = splitLocale(
      available[0],
    );
    const { lang: prefLang, region: prefRegion } = splitLocale(language?.preferred);
    const { lang: browserLang, region: browserRegion } = splitLocale(language?.browser);

    const requestedLang = firstDefined([prefLang, browserLang, defLang]);
    const resolvedLang = itemOr(requestedLang.toLowerCase(), [defLang.toLowerCase()]);
    const resolvedRegion = firstDefined([prefRegion, browserRegion, defRegion]);

    return {
      ...language,
      app: joinLocale(resolvedLang, resolvedRegion),
    };
  }

  update(user: UserEntity, payload: Partial<Pick<UserEntity, "firstname" | "lastname">>) {
    this.usersRepository.assign(user, payload);
  }

  updateLanguage(user: UserEntity, language: IUpdateUserLanguage) {
    this.usersRepository.assign(user, { language }, { ignoreUndefined: true });
  }

  updateTimezone(user: UserEntity, timezone?: string | null) {
    this.usersRepository.assign(user, { timezone }, { ignoreUndefined: true });
  }

  updateSignalAppIdentifier(user: UserEntity, identifier?: string | null) {
    this.usersRepository.assign(user, {
      signalApp: nullOr(
        typeof identifier === "string" ? this.prepareSignalAppIdentifier(identifier) : identifier,
        user.signalApp,
      ),
    });
  }

  async updatePassword(user: UserEntity, oldPassword: string, newPassword: string) {
    const isMatch = await StringUtils.verify(oldPassword, user.password);
    if (!isMatch) {
      throw new Error(`Invalid credentials`);
    }
    const newPasswordHash = await StringUtils.hash(newPassword);
    this.usersRepository.assign(user, {
      password: newPasswordHash,
    });
  }

  updateEmail(user: UserEntity, newEmail: string) {
    this.usersRepository.assign(user, {
      email: newEmail,
    });
  }

  private prepareSignalAppIdentifier(identifier: string): UserSignalAppEmbeddable {
    const trimmed = identifier.trim();
    const linkPrefix = trimmed.match(/^[a-z][a-z\d+.-]*:\/\/[^/?#]+/i)?.[0];
    const normalized = linkPrefix
      ? linkPrefix.toLowerCase() + trimmed.slice(linkPrefix.length)
      : trimmed.toLowerCase();

    return { identifier: this.validateSignalAppIdentifier(normalized) };
  }

  private validateSignalAppIdentifier(identifier: string): string {
    if (
      (identifier.startsWith("+") && isPhoneNumber(identifier)) ||
      isUUID(identifier, "loose") ||
      /^[a-z_][a-z\d_]{2,31}\.(?:0[1-9]|[1-9]\d+)$/.test(identifier) ||
      isURL(identifier, {
        disallow_auth: true,
        host_whitelist: ["signal.me"],
        protocols: ["https", "sgnl"],
        require_protocol: true,
      })
    ) {
      return identifier;
    }

    const error = new ValidationError();
    error.property = "signalAppIdentifier";
    error.constraints = {
      isSignalAppIdentifier:
        "signalAppIdentifier must be a valid phone number, Signal username, ACI UUID, or Signal contact link",
    };
    throw createValidationException([error]);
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
