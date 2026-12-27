import { createApp } from './app';
import { config } from './config';

createApp().listen(config.PORT, () => console.log(`API on http://localhost:${config.PORT}`));
