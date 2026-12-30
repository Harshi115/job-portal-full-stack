import test from 'node:test';
import assert from 'node:assert/strict';
import {skillOverlap} from '../src/utils/match.js';
test('skill overlap normalizes duplicates and case without inventing partial matches',()=>assert.deepEqual(skillOverlap([' React ','React','SQL','JavaScript'],['react','Java']),{matched:['React'],missing:['SQL','JavaScript'],total:3}));
test('no score is shown for incomplete profile or missing listing requirements',()=>{assert.equal(skillOverlap([],['React']),null);assert.equal(skillOverlap(['React'],[]),null);});
