import { createApp } from './app';
import { config } from './config';

createApp().listen(config.port, () => console.log(`API on http://localhost:${config.port}`));
