import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { addDays, todayInManagua } from 'src/commons/utils/dates';
import { IngestionRun, IngestionSource } from 'src/generated/prisma/client';
import { FIRST_DOWNLOADABLE_DATE } from 'src/modules/bcn-pdf/bcn-pdf.client';
import { IngestionRunsQueryDto } from '../dto/ingestion-runs-query.dto';
import { StartIngestionDto } from '../dto/start-ingestion.dto';
import {
  IngestionOutcome,
  OnSaved,
} from '../interfaces/ingestion-outcome.interface';
import { IngestionRunRepository } from '../repositories/ingestion-run.repository';
import { TaskScheduler } from '../scheduler/task-scheduler';
import { CurrenciesIngestion } from './currencies.ingestion';
import { OfficialRateIngestion } from './official-rate.ingestion';

const MAX_ERROR_LENGTH = 2000;
const MAX_DAYS = 31;
const DAILY_AT_10 = '0 10 * * *';

type Job = (onSaved: OnSaved) => Promise<IngestionOutcome>;

@Injectable()
export class IngestionService implements OnApplicationBootstrap {
  private readonly logger = new Logger(IngestionService.name);
  // shortcut: the lock lives in memory, move it to the database when more than
  // one instance of the app runs at the same time.
  private readonly running = new Set<IngestionSource>();

  constructor(
    private readonly runs: IngestionRunRepository,
    private readonly officialRate: OfficialRateIngestion,
    private readonly currencies: CurrenciesIngestion,
    private readonly scheduler: TaskScheduler,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const interrupted = await this.runs.failInterrupted();
    if (interrupted > 0) {
      this.logger.warn(`Ejecuciones interrumpidas count=${interrupted}`);
    }

    const cron = this.config.get<string>('INGESTION_CRON', DAILY_AT_10);
    if (cron) {
      this.scheduler.schedule('daily-ingestion', cron, () => this.runDaily());
    }
  }

  async findRuns(query: IngestionRunsQueryDto): Promise<IngestionRun[]> {
    const { source, status, page, limit } = query;
    return await this.runs.findPage({ source, status }, page, limit);
  }

  /** One source after the other. A failure in one does not stop the next. */
  async runDaily(): Promise<void> {
    for (const source of ['BCN_SOAP', 'BCN_DAILY_PDF'] as const) {
      try {
        const { done } = await this.start({ source });
        await done;
      } catch (error) {
        const text = `Ingesta diaria no iniciada source=${source}: ${(error as Error).message}`;
        // Another run in progress is expected. Anything else is a real failure.
        if (error instanceof ConflictException) this.logger.warn(text);
        else this.logger.error(text);
      }
    }
  }

  /** Registers the run and returns at once. `done` ends with the ingestion. */
  async start(
    input: StartIngestionDto,
  ): Promise<{ run: IngestionRun; done: Promise<void> }> {
    const { source } = input;
    const job = this.createJob(input);

    if (this.running.has(source)) {
      throw new ConflictException(`Ya hay una ingesta en curso de ${source}`);
    }
    this.running.add(source);
    try {
      const run = await this.runs.create(source);
      return { run, done: this.execute(run, job) };
    } catch (error) {
      this.running.delete(source);
      throw error;
    }
  }

  private createJob({ source, from, to }: StartIngestionDto): Job {
    if (source !== 'BCN_DAILY_PDF' && (from || to)) {
      throw new BadRequestException('Solo BCN_DAILY_PDF acepta from y to');
    }
    if (source === 'BCN_SOAP') {
      return (onSaved) => this.officialRate.run(onSaved);
    }
    if (source === 'LOCAL_PDF_FOLDER') {
      return (onSaved) => this.currencies.importFolder(onSaved);
    }

    const today = todayInManagua();
    const first = from ?? to ?? today;
    const last = to ?? first;
    if (first > last) {
      throw new BadRequestException('from no puede ser posterior a to');
    }
    if (first < FIRST_DOWNLOADABLE_DATE || last > today) {
      throw new BadRequestException(
        `Las fechas deben estar entre ${FIRST_DOWNLOADABLE_DATE} y ${today}`,
      );
    }
    if (last >= addDays(first, MAX_DAYS)) {
      throw new BadRequestException(
        `El rango no puede superar ${MAX_DAYS} días`,
      );
    }
    return (onSaved) => this.currencies.download(first, last, onSaved);
  }

  /** It never throws: nobody waits for it when the run starts from the API. */
  private async execute(run: IngestionRun, job: Job): Promise<void> {
    const label = `source=${run.source} run=${run.id}`;
    this.logger.log(`Ingesta iniciada ${label}`);
    let newRecords = 0;
    let outcome: IngestionOutcome;
    try {
      outcome = await job((count) => (newRecords += count));
    } catch (error) {
      outcome = { status: 'FAILED', error: (error as Error).message };
    }

    const { status, error } = outcome;
    const summary = `Ingesta terminada ${label} status=${status} new=${newRecords}`;
    if (status === 'FAILED') this.logger.error(`${summary} error=${error}`);
    else if (status === 'BLOCKED') {
      this.logger.warn(`${summary} error=${error}`);
    } else this.logger.log(summary);

    try {
      await this.runs.finish(run.id, {
        status,
        newRecords,
        error: error?.slice(0, MAX_ERROR_LENGTH),
      });
    } catch (finishError) {
      this.logger.error(
        `Ejecución sin cerrar ${label}: ${(finishError as Error).message}`,
      );
    } finally {
      this.running.delete(run.source);
    }
  }
}
