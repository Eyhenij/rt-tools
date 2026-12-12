import { bootstrapApplication } from '@angular/platform-browser';

import { QueueApp } from './app/queue-app';
import { queueConfig } from './app/queue.config';

void bootstrapApplication(QueueApp, queueConfig);
