import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unitsFor, vnd, MAX_PER_REQUEST, TOPUP_MIN } from '../lib/billing.js';

// Quy tắc giá cốt lõi: 5.000 đ cho mỗi 10 doanh nghiệp, làm tròn lên theo khối.
test('làm tròn lên theo khối 10', () => {
  assert.equal(unitsFor(0, 10), 0);
  assert.equal(unitsFor(1, 10), 1);
  assert.equal(unitsFor(10, 10), 1);
  assert.equal(unitsFor(11, 10), 2);
  assert.equal(unitsFor(25, 10), 3);
});

test('khối không hợp lệ không tính tiền', () => {
  assert.equal(unitsFor(5, 0), 0);
  assert.equal(unitsFor(5, -1), 0);
});

test('10 doanh nghiệp = 5.000 đ khi giá 5.000 mỗi khối', () => {
  assert.equal(unitsFor(10, 10) * 5000, 5000);
  assert.equal(vnd(5000), '5.000 đ');
});

test('hằng số giới hạn khớp với hàm SQL request_crawl', () => {
  assert.equal(MAX_PER_REQUEST, 200);
  assert.equal(TOPUP_MIN, 10000);
});
