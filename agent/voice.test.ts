import assert from 'node:assert/strict';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {spoken, unpack} from '../scripts/voice.ts';
test('unpacks a .tar.bz2 without any other program', async () => {
  const zip = join(mkdtempSync(join(tmpdir(), 'voice-')), 't.tar.bz2'); writeFileSync(zip, Buffer.from('QlpoOTFBWSZTWfAlQyYAAOJ/jMmgAEBAAf+ABAAAMXJt3lAAAIAAgAgwANiglSBkaAAA0AaBjJpkDJoZBkaYEYFUKp7RTRskyGgZqaZG0nboacq545PObjCBzTqgQutv9StYky9L+6TCDcSIoiYUdCjPPqWi/XMB7yHDjOfgRaTEvwuijgWKPjYVYow3RxjVipLwQqCEHq1oStcQoIBBfeDjOPru29tal3hgG4tmbD9NmhecpMTboddP7bvqIV2hBkImIf4u5IpwoSHgSoZM', 'base64'));
  const f = await unpack(zip, ['x/a.txt', 'x/b.bin']); assert.equal(f.get('x/a.txt')!.toString(), 'hello'); assert.equal(f.get('x/b.bin')!.length, 3000); assert.equal(f.size, 2); await assert.rejects(unpack(zip, ['x/none']), /missing/);
});
test('prices and times are written the way people say them', () => { assert.equal(spoken('₹10,000 at 9:05 PM'), 'ten thousand rupees at nine oh five P M'); });
