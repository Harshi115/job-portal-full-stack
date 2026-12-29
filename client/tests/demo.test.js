import test from 'node:test';
import assert from 'node:assert/strict';
import { demoJobs, filterDemoJobs, readDemoState } from '../src/utils/demoJobs.js';
test('fictional roles filter by skill and remote status', () => {
    assert.deepEqual(filterDemoJobs(demoJobs, { query: '  React ', mode: 'Remote' }).map(job => job.id), ['fullstack']);
});
test('saved roles respect filters', () => {
    assert.deepEqual(filterDemoJobs(demoJobs, { savedOnly: true, saved: ['designer', 'backend'], category: 'Designing' }).map(job => job.id), ['designer']);
});
test('invalid or obsolete demo storage is handled safely', () => {
    assert.deepEqual(readDemoState({ getItem: () => 'invalid' }), {saved:[],applied:[]});
    assert.deepEqual(readDemoState({ getItem: () => JSON.stringify({saved:['backend','backend','unknown'],applied:['designer']}) }), {saved:['backend'],applied:['designer']});
});
