// Ribbon paths in joint space. Each knot carries [x, y, z, half width].
// The raised spine and the narrow edge catch different parts of the key light.
export function regalia({plate,disc}) {
  function ribbon(paint, path, trim) {
    let last;
    for (let i=0;i<path.length;i++) {
      const [x,y,z,w] = path[i];
      const a = path[Math.max(i-1,0)], b = path[Math.min(i+1,path.length-1)];
      const dx=b[0]-a[0], dy=b[1]-a[1];
      const s = w/Math.max(.0001,Math.hypot(dx,dy));
      const point = k=>[x-dy*s*k,y+dx*s*k,z+w*.32*(1-Math.abs(k))];
      const next = [point(-1),point(0),point(trim ? .72 : 1),point(1)];
      if (last) for (let j=0;j<(trim ? 3 : 2);j++) {
        const quad = [last[j],next[j],next[j+1],last[j+1]];
        const mid = [0,1,2].map(axis=>quad.reduce((sum,p)=>sum+p[axis],0)*.25);
        plate(j===2 ? trim : paint,quad,mid);
      }
      last = next;
    }
  }
  function ring(paint,x,y,z,r,width,n=36) {
    for (let j=0;j<n;j++) {
      const p = (t,d,h=0)=>[x+d*Math.cos(t*2*Math.PI/n),y+d*Math.sin(t*2*Math.PI/n),z+h];
      plate(paint,[p(j,r),p(j+1,r),p(j+1,r-width),p(j,r-width)],p(j+.5,r-width*.5,width*.18));
    }
  }
  function studs(paint,x,y,z,r,n,size) {
    for (let j=0;j<n;j++) {
      const angle = j*2*Math.PI/n;
      disc(paint,x+r*Math.cos(angle),y+r*Math.sin(angle),z,size,size*.63,5);
    }
  }
  return {ribbon,ring,studs};
}
