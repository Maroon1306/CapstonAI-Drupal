import { DataSource } from 'typeorm';

import { options } from './options';

const dataSource = new DataSource(options);

export default dataSource;
