// Metric, rectilinear camera. Axes are world-space, screen Y runs down.
// Coordinates may be in any common unit. Reject points at or behind the eye.
(function(root) {
  'use strict';
  const finite = (v,n) => Array.isArray(v) && v.length===n && v.every(Number.isFinite);
  function projector(camera, width, height) {
    const {position,forward,right,up,span,shiftY=0}=camera;
    if (![position,forward,right,up].every(v=>finite(v,3)) ||
        !finite([width,height,span,shiftY],4) || Math.min(width,height,span)<=0)
      throw Error('Check units, camera vectors and horizontal span');
    const dot=(a,b)=>a.reduce((d,x,i)=>d+x*b[i],0);
    if ([forward,right,up].some(a=>Math.abs(dot(a,a)-1)>1e-4) ||
        Math.max(Math.abs(dot(forward,right)),Math.abs(dot(forward,up)),Math.abs(dot(right,up)))>1e-4)
      throw Error('Expected orthonormal camera axes');
    return point => {
      if(!finite(point,3)) throw Error('Expected a finite 3D point');
      const v=point.map((x,i)=>x-position[i]);
      const depth=dot(v,forward);
      if(depth<=1e-6)return null;
      const x=width/2+width*dot(v,right)/(depth*span);
      const y=height*(.5+shiftY)-width*dot(v,up)/(depth*span);
      return {x,y,depth,inside:x>=0&&x<width&&y>=0&&y<height};
    };
  }
  // Return a path trimmed by screen distance, including its interpolated head.
  function trace(points, progress) {
    if (!Number.isFinite(progress) || !Array.isArray(points) || points.length<2 ||
        points.some(p=>!p || !finite([p.x,p.y],2))) throw Error('Provide a projected path');
    if(progress<=0)return [];
    if(progress>=1)return points.map(({x,y})=>({x,y}));
    const d=points.slice(1).map((b,i)=>Math.hypot(b.x-points[i].x,b.y-points[i].y));
    let left=progress*d.reduce((a,b)=>a+b,0);
    const result=[{x:points[0].x,y:points[0].y}];
    for(let i=0;i<d.length && left>0;i++) {
      if(!d[i])continue;
      const u=Math.min(1,left/d[i]), a=points[i],b=points[i+1];
      result.push({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
      left-=d[i];
    }
    return result;
  }
  const api={projector,trace};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Spatial=api;
})(globalThis);
