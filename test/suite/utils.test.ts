import * as assert from 'assert';
import { comparePVP } from '../../src/utils';

suite('comparePVP', () => {
  test('compares HLS releases past equal zero components', () => {
    assert.strictEqual(comparePVP('2.9.0.0', '2.9.0.1'), -1);
    assert.strictEqual(comparePVP('2.9.0.1', '2.9.0.0'), 1);
    assert.strictEqual(comparePVP('2.9.0.0', '2.9.0.0'), 0);
  });

  test('selects the latest patch regardless of candidate order', () => {
    assert.strictEqual(['2.0.0.1', '2.0.0.0'].sort(comparePVP).pop(), '2.0.0.1');
  });

  test('distinguishes a trailing zero from a missing component', () => {
    assert.strictEqual(comparePVP('1.9.0', '1.9.0.0'), -1);
    assert.strictEqual(comparePVP('1.9.0.0', '1.9.0'), 1);
  });
});
