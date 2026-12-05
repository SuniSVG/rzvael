import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, companyPath } from '../lib/slug.js';
import { parseCSV } from '../lib/csv.js';
import { PROVINCE_COUNT, matchProvince } from '../lib/provinces.js';

test('slugify bỏ dấu tiếng Việt và đ', () => {
  assert.equal(slugify('Công Ty Đại Lộc'), 'cong-ty-dai-loc');
  assert.equal(slugify('  Hà   Nội  '), 'ha-noi');
});

test('companyPath ghép tên và khóa ngắn', () => {
  assert.equal(companyPath({ company: 'Công ty ABC', short_key: 'abcd1234' }), '/doanh-nghiep/cong-ty-abc-abcd1234');
});

test('parseCSV xử lý dấu phẩy và ngoặc kép trong ô', () => {
  assert.deepEqual(parseCSV('a,"b,c"\n1,"say ""hi"""'), [['a', 'b,c'], ['1', 'say "hi"']]);
});

test('có đủ 34 tỉnh / thành', () => {
  assert.equal(PROVINCE_COUNT, 34);
});

test('matchProvince nhận ra địa chỉ có tên tỉnh', () => {
  const p = matchProvince('Số 1 Đường X, Quận Cầu Giấy, Hà Nội');
  assert.ok(p, 'phải tìm được tỉnh');
  assert.equal(p.short, 'Hà Nội');
});
