import { it } from 'vitest';
import { checkChat } from '@lw/core/tutor';
import { pack } from '../src/index';
it('checks', async () => {
  const bad = checkChat(await pack.chat!.load(), pack.text, ['en', 'de', 'zh']);
  console.log(bad.join('\n') || 'CLEAN');
});
