import path from 'node:path';
import { createBuilder } from '@content-collections/core';

createBuilder(path.resolve(__dirname, '../content-collections.ts')).then(
	(builder) => builder.build(),
);
