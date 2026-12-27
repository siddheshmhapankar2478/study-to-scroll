import mysql from 'mysql2/promise';
import { config } from './config';

// One shared set of connections. Times are read and written in UTC.
export const db = mysql.createPool({ uri: config.databaseUrl, timezone: 'Z' });
