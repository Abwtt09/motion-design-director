'use strict';
const assert = require('node:assert/strict');
const {projector, trace} = require('../skills/motion-design-director/studio/spatial.js');

const camera = {
  position: [0,0,60], forward: [0,0,-1], right: [1,0,0], up: [0,1,0], span: 0.8
};
const project = projector(camera,1080,1920);
assert.deepEqual(project([0,0,0]), {x:540,y:960,depth:60,inside:true});
assert.deepEqual(project([-11,-10,0]), {x:292.5,y:1185,depth:60,inside:true});
assert.deepEqual(project([11,-10,0]), {x:787.5,y:1185,depth:60,inside:true});
assert.equal(project([0,0,60]),null);
assert.equal(project([0,0,61]),null);
assert.equal(project([50,0,0]).inside,false);
assert.equal(projector({...camera,shiftY:0.125},540,960)([0,0,0]).y,600);
assert.throws(()=>projector({...camera,up:camera.forward},1080,1920),/orthonormal/);
assert.throws(()=>projector({...camera,span:0},1080,1920));
assert.throws(()=>project([1,NaN,0]));
const a={x:0,y:0}, b={x:3,y:0}, c={x:3,y:5};
assert.deepEqual(trace([a,b,b,c],0),[]);
assert.deepEqual(trace([a,b,b,c],0.5),[a,b,{x:3,y:1}]);
assert.deepEqual(trace([a,b,c],2),[a,b,c]);
assert.deepEqual(trace([a,a],0.9),[a]);
assert.throws(()=>trace([a,null],0.5));
assert.throws(()=>trace([a,b],NaN));
console.log('Passed camera, clipping, unit, viewport and path tests.');
