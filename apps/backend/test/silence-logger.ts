import { Logger } from '@nestjs/common';

// Expected errors in unit tests must not show up as application logs.
Logger.overrideLogger(false);
