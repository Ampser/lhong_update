/* ใช้ร่วมกันทั้งโหมดกล้องจริง (index.html) และโหมดซ้อม (demo.html) */
/* ---------- 32-bit style sprites ----------
   Shapes use a 32x32 grid but are drawn at double resolution (64x64). Every shape gets volume lighting from the
   top left, shapes on top cast a small shadow, and outlines take the colour of the fur instead of plain black. */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* double-resolution canvas with normal-size coordinates: lw, lh = size to draw at */
const mk2=(w,h)=>{const c=mk(w*2,h*2);c.lw=w;c.lh=h;c.getContext('2d').scale(2,2);return c};
const SZ=64,buf=()=>({c:Array(SZ*SZ).fill(0),k:new Float32Array(SZ*SZ),z:new Uint8Array(SZ*SZ),n:0});
function pen(b){
 const set=(x,y,c,on,k)=>{if(x<0||y<0||x>=SZ||y>=SZ)return;const i=y*SZ+x;if(on){if(!b.c[i])return;b.c[i]=c;b.k[i]=b.k[i]*.75+k*.25}else{b.c[i]=c;b.k[i]=k;b.z[i]=b.n}};
 const f=(x,y,w,h,c,on)=>{if(!on)b.n++;const X=Math.round(x*2),Y=Math.round(y*2),V=Math.round(w*2),U=Math.round(h*2);for(let j=0;j<U;j++)for(let i=0;i<V;i++)set(X+i,Y+j,c,on,V>5?1.1-.26*(i+.5)/V-.08*j/U:1)};
 return{f,
  e(cx,cy,rx,ry,c,on){if(!on)b.n++;const a=rx+.28,d=ry+.28,m=Math.min(1,Math.min(rx,ry)/4);
   for(let y=Math.floor((cy-d)*2);y<=(cy+d)*2+2;y++)for(let x=Math.floor((cx-a)*2);x<=(cx+a)*2+2;x++){const u=((x+.5)/2-.5-cx)/a,v=((y+.5)/2-.5-cy)/d,q=u*u+v*v;if(q>1)continue;
    set(x,y,c,on,1+(-.5*u-.62*v+.6*Math.sqrt(1-q)-.42)*.42*m)}},
  r(x,y,w,h,c,on){f(Math.trunc(x),Math.trunc(y),Math.ceil(w),Math.ceil(h),c,on)},
  t(cx,y,w,h,c,on){if(!on)b.n++;cx=Math.trunc(cx);y=Math.trunc(y);for(let j=0;j<h*2;j++){const k=Math.max(1,Math.round((j+1)/(h*2)*w));for(let i=-k;i<k;i++)set(cx*2+i,y*2+j,c,on,1.08-.2*(i+k)/(2*k))}}
 }}
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const shade=(h,k)=>hex(rgb(h).map(v=>v*k));
/* shadows lean blue, highlights lean warm */
const tone=(h,k)=>{const[r,g,b]=rgb(h);return k<1?hex([r*k,g*k,b*k**.7+(1-k)*14]):hex([r+(255-r)*(k-1)*1.1+(k-1)*30,g+(255-g)*(k-1)*.95+(k-1)*22,b+(255-b)*(k-1)*.7+(k-1)*10])};
function bake(b,g){
 const at=(x,y)=>x<0||y<0||x>=SZ||y>=SZ?0:b.c[y*SZ+x],z=(x,y)=>x<0||y<0?0:b.z[y*SZ+x];
 for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){const c=at(x,y);
  if(c){let k=b.k[y*SZ+x];const n=z(x,y);
   if(z(x,y-1)>n||z(x,y-2)>n&&at(x,y-2))k*=.84;else if(z(x-1,y)>n)k*=.92;
   if(!at(x,y+1)||!at(x+1,y))k*=.86;else if(!at(x,y-1)||!at(x-1,y))k*=1.07;
   k+=((x*13+y*29+(x*y)%7)%5-2)*.008;k=Math.round((k+((x+y)&1?.018:-.018))/.07)*.07;
   g.fillStyle=tone(c,k);g.fillRect(x/2,y/2,.5,.5)}
  else{const q=at(x+1,y)||at(x-1,y)||at(x,y+1)||at(x,y-1);if(q){const[r,h,l]=rgb(q);g.fillStyle=hex([r*.3+12,h*.27+9,l*.32+17]);g.fillRect(x/2,y/2,.5,.5)}}}}
const K='#1d1a26',W='#ffffff';
const eyes=(p,y=14,d=4,c=K)=>{for(const s of[-1,1]){const x=s<0?16-d-1:16+d-1;p.e(x+.5,y,1.15,1.6,K,1);if(c!=K){p.f(x,y-.5,2,1.5,c,1);p.f(x+.5,y-.5,1,1.5,K,1)}p.f(x,y-1,1,1,W,1);p.f(x+1.5,y+1,.5,.5,'#b9c4d6',1)}};
const body=(p,c,l)=>{p.e(15.5,25,6.5,5,c);p.r(10,28,4,3,c);p.r(18,28,4,3,c);if(l)p.e(15.5,26,3.5,3.4,l)};
const head=(p,c,rx=9,ry=7.5,y=14)=>p.e(15.5,y,rx,ry,c);
const blush=p=>{p.r(8,17,2,1,'#ff9fb0',1);p.r(22,17,2,1,'#ff9fb0',1)};
/* reusable cat, dog and campus bandana: change the colours to match a real animal */
const cat=(p,o)=>{p.e(24,25,2,5,o.t||o.c);p.t(9,3,7,7,o.e);p.t(23,3,7,7,o.e);body(p,o.c,o.l);head(p,o.c);eyes(p,14,4,o.i||K);p.r(15,17,2,1,'#e0607a')};
const dog=(p,o)=>{p.e(25,23,2,4,o.c);body(p,o.c,o.m);head(p,o.c);p.e(6.5,14,2.5,6,o.e);p.e(24.5,14,2.5,6,o.e);p.e(15.5,18,4.5,3.4,o.m,1);eyes(p,13);p.r(14,16,4,2,K);p.r(15,19,2,2,'#ef6f86')};
const band=p=>{p.r(9,21,14,2,'#0a7a4b');p.t(16,23,7,1,'#0a7a4b');p.r(14,23,4,3,'#0a7a4b');p.r(15,23,2,1,'#ffd23f')};
const DRAW={
 mcalico(p){DRAW.calico(p);p.r(14,20,4,3,'#ffc928');p.r(15,23,2,2,'#ffc928');p.t(5,20,4,4,'#ffc928');p.t(27,17,4,4,'#ffc928')},
 blackcat(p){cat(p,{c:'#34313d',e:'#34313d',l:'#4a4655',i:'#ffd23f'})},
 siamese(p){cat(p,{c:'#f1e4cd',e:'#4b382f',l:'#fff6e6',i:'#3f8fe0',t:'#4b382f'});p.e(15.5,16,5,4.5,'#5b463b',1);eyes(p,14,4,'#3f8fe0');p.r(15,17,2,1,'#2a2028')},
 sparrow(p){p.r(12,28,2,3,'#b98a5e');p.r(18,28,2,3,'#b98a5e');p.e(15.5,22,8,6.5,'#e8d9bd');p.e(8,22,3,5,'#8a5a34');p.e(23,22,3,5,'#8a5a34');p.e(15.5,13,7,6,'#f3e9d6');p.e(15.5,9,6.5,3.2,'#9a5230',1);p.e(9,14,1.8,1.8,K,1);p.e(22,14,1.8,1.8,K,1);eyes(p,12,3);p.t(16,15,4,2,'#3c342e');p.e(15.5,19,3,1.8,K,1)},
 myna(p){p.r(12,28,2,3,'#f0b429');p.r(18,28,2,3,'#f0b429');p.e(15.5,22,8,7,'#6e4a34');p.e(8,22,3,5.5,'#4e3324');p.e(23,22,3,5.5,'#4e3324');p.r(6,24,3,2,W,1);p.r(23,24,3,2,W,1);p.e(15.5,11.5,6.5,6,'#2c2830');p.r(9,10,4,4,'#ffc928',1);p.r(19,10,4,4,'#ffc928',1);eyes(p,12,3);p.t(16,13,5,3,'#ffc928')},
 crow(p){p.r(12,28,2,3,'#3c3a48');p.r(18,28,2,3,'#3c3a48');p.e(15.5,22,8.5,7,'#33323f');p.e(7,22,3,6,'#24232d');p.e(24,22,3,6,'#24232d');p.e(15.5,11.5,7,6.5,'#3b3a49');eyes(p,11,3,'#0c0b12');p.t(16,12,6,3,'#17161d');p.r(14,15,4,3,'#17161d')},
 owl(p){p.r(11,28,3,3,'#d99a3a');p.r(18,28,3,3,'#d99a3a');p.t(8,3,5,6,'#80603f');p.t(24,3,5,6,'#80603f');p.e(15.5,21,8.5,8,'#94714c');p.e(7,21,2.5,6,'#6d4f33');p.e(24,21,2.5,6,'#6d4f33');p.e(15.5,12,9,7.5,'#94714c');p.e(11,12.5,4.2,4.2,'#f3e6c8',1);p.e(20,12.5,4.2,4.2,'#f3e6c8',1);p.e(11,12.5,2.4,2.4,'#ffc928');p.e(20,12.5,2.4,2.4,'#ffc928');p.r(10,12,2,2,K);p.r(20,12,2,2,K);p.r(15,15,2,3,'#e0a030');for(let i=0;i<5;i++)p.r(11+i*2,21+i%2*2,1,2,'#f3e6c8',1)},
 bat(p){p.e(5,15,5,5,'#5a4660');p.e(26,15,5,5,'#5a4660');p.t(4,17,5,5,'#5a4660');p.t(27,17,5,5,'#5a4660');p.t(11,5,5,7,'#6d5574');p.t(21,5,5,7,'#6d5574');p.e(15.5,16,7.5,7,'#6d5574');p.e(15.5,24,4,4,'#5a4660');eyes(p,15,3);p.r(13,19,6,1,'#33242f');p.r(13,20,1,2,W);p.r(18,20,1,2,W)},
 gecko(p){p.e(27,25,2,5,'#d8b98c');p.e(6,21,3,1.5,'#d8b98c');p.e(25,20,3,1.5,'#d8b98c');p.e(6,28,3,1.5,'#d8b98c');p.e(15.5,23,6,6.5,'#d8b98c');p.e(15.5,12,9,7,'#e6caa0');p.e(8,9,3,3,'#e6caa0');p.e(23,9,3,3,'#e6caa0');p.r(7,8,3,3,K);p.r(22,8,3,3,K);p.r(7,8,1,1,W);p.r(22,8,1,1,W);p.r(11,16,10,1,'#a37c52');for(const[x,y]of[[13,21],[17,23],[14,26]])p.r(x,y,2,1,'#b08a5e',1)},
 toad(p){p.e(7,27,4,3,'#7b6a40');p.e(24,27,4,3,'#7b6a40');p.e(15.5,22,11,8,'#93814f');p.e(9,12,3.6,3.6,'#93814f');p.e(22,12,3.6,3.6,'#93814f');p.r(8,11,3,3,K);p.r(21,11,3,3,K);p.r(8,11,1,1,W);p.r(21,11,1,1,W);p.e(15.5,26,6.5,3.6,'#e4d9ae',1);p.r(9,19,13,1,'#5b4c29');for(const[x,y]of[[13,15],[18,16],[7,21],[23,22]])p.r(x,y,2,2,'#6c5c34',1)},
 snail(p){p.e(15.5,28,12,2.5,'#e6cf9f');p.e(7,23,3.5,5,'#e6cf9f');p.r(4,13,1,6,'#e6cf9f');p.r(8,13,1,6,'#e6cf9f');p.r(3,12,2,2,K);p.r(8,12,2,2,K);p.e(19,19,9,9,'#a35f34');p.e(19,19,6,6,'#d18a50');p.e(19.5,19.5,3,3,'#a35f34');p.r(5,24,3,1,'#8a5f3c')},
 butterfly(p){p.e(8,11,7,7,'#ff9d2e');p.e(23,11,7,7,'#ff9d2e');p.e(9,22,5.5,6,'#ffbe55');p.e(22,22,5.5,6,'#ffbe55');for(const x of[6,23]){p.r(x,9,3,3,W,1);p.r(x+1,22,2,2,'#d8461f',1)}p.e(15.5,17,2,9,'#33252a');p.e(15.5,8,3.4,3.4,'#33252a');p.r(12,2,1,4,'#33252a');p.r(18,2,1,4,'#33252a');p.r(14,8,1,1,W);p.r(17,8,1,1,W)},
 python(p){p.e(15.5,26,12,4.5,'#8a6b3a');p.e(15.5,21,9,4,'#a5834a');for(let i=0;i<5;i++){p.r(6+i*4,25,2,3,'#4b361b',1);p.r(9+i*3,20,2,2,'#4b361b',1)}p.r(12,12,7,8,'#a5834a');p.e(15.5,10.5,7.5,5.5,'#b8955a');p.t(16,5,5,5,'#4b361b',1);eyes(p,10,4,'#2a1a10');p.r(15,16,1,4,'#e2557e');p.r(14,20,1,1,'#e2557e');p.r(16,20,1,1,'#e2557e')},
 firefly(p){p.e(15.5,24,9,7,'#fff2a0');p.e(15.5,24,6,5,'#ffe14a');p.e(8,14,4,7,'#a9c5d6');p.e(23,14,4,7,'#a9c5d6');p.e(15.5,15,5,6,'#3a3040');p.e(15.5,8.5,5.5,4.5,'#c5463c');p.r(11,1,1,4,'#3a3040');p.r(19,1,1,4,'#3a3040');eyes(p,8,2)},
 omsin(p){dog(p,{c:'#e2b270',e:'#b98243',m:'#fff1d8'});band(p)},
 aen(p){dog(p,{c:'#f4ede0',e:'#d9c7a8',m:'#ffffff'});band(p)},
 nia(p){dog(p,{c:'#3d3843',e:'#2a2630',m:'#d9a066'});band(p)},
 cute(p){dog(p,{c:'#a8683c',e:'#74431f',m:'#f7e3c8'});p.e(11,11,3.5,4,'#f7e3c8',1);eyes(p,13);band(p)},
 capybara(p){p.e(8,6,2,2,'#7c5230');p.e(23,6,2,2,'#7c5230');body(p,'#9a6a42','#b5845a');p.e(15.5,13,9,7,'#a87549');p.r(9,13,13,7,'#a87549');p.r(11,16,9,4,'#7c5230');eyes(p,11,6);p.r(13,17,1,1,K);p.r(17,17,1,1,K);p.e(15.5,4.5,2.6,2.2,'#f39a2d')},
 meerkat(p){p.r(11,28,3,3,'#c79a63');p.r(17,28,3,3,'#c79a63');p.e(15.5,23,5,8,'#d9b07a');p.e(15.5,24,3,5.5,'#f3dfbf');p.e(8.5,10,1.8,2,'#5d4430');p.e(22.5,10,1.8,2,'#5d4430');p.e(15.5,11,7,6.5,'#d9b07a');p.e(12,11,2.4,2.4,'#5d4430',1);p.e(19,11,2.4,2.4,'#5d4430',1);eyes(p,11,3);p.e(15.5,14.5,2.5,2,'#f3dfbf',1);p.r(15,14,2,1,K)},
 zebra(p){p.r(14,2,4,6,K);p.t(9,3,4,6,W);p.t(23,3,4,6,W);body(p,W);head(p,W,8,7.5,13);for(const y of[7,10])p.r(8,y,16,1,K,1);for(const y of[21,24,27])p.r(8,y,16,1,K,1);p.r(7,13,3,1,K,1);p.r(21,13,3,1,K,1);p.e(15.5,18.5,5,3,'#4a4650');eyes(p,13,4);p.r(13,18,1,1,W);p.r(18,18,1,1,W)},
 lemur(p){for(let i=0;i<6;i++)p.r(25,8+i*3,4,3,i%2?W:'#33303c');p.t(9,4,5,6,'#8d929f');p.t(23,4,5,6,'#8d929f');body(p,'#9ca1ae',W);head(p,'#9ca1ae',8.5,7);p.e(15.5,15,7,5.5,W,1);p.e(11.5,14,2.6,2.8,'#33303c',1);p.e(19.5,14,2.6,2.8,'#33303c',1);eyes(p,14,4,'#f09a2a');p.r(14,17,4,2,'#33303c')},
 bear(p){p.e(7,7,3.4,3.4,'#2d2a33');p.e(24,7,3.4,3.4,'#2d2a33');body(p,'#2d2a33');p.e(12,22,3,1.6,'#f4e7c4',1);p.e(19,22,3,1.6,'#f4e7c4',1);p.r(14,23,4,2,'#f4e7c4',1);head(p,'#38343f',9,7.5);p.e(15.5,17.5,4.5,3.2,'#b08a62');eyes(p,13,4);p.r(14,16,4,2,K)},
 elephant(p){p.e(5,13,5,6.5,'#8f97a6');p.e(26,13,5,6.5,'#8f97a6');p.e(5,13,3,4,'#e0b3b8');p.e(26,13,3,4,'#e0b3b8');body(p,'#a3abb9');p.e(15.5,12,8,7.5,'#a3abb9');p.r(13,16,5,9,'#a3abb9');p.r(13,24,7,3,'#a3abb9');for(const y of[18,21])p.r(13,y,5,1,'#828a99',1);p.r(11,18,2,4,'#fff6e0');p.r(18,18,2,4,'#fff6e0');eyes(p,12,5)},
 tiger(p){p.e(25,24,2,5,'#ee8a2c');p.r(24,22,4,2,K,1);p.e(8,7,3,3,'#ee8a2c');p.e(23,7,3,3,'#ee8a2c');body(p,'#ee8a2c',W);head(p,'#ee8a2c',9.5,7.8);p.e(15.5,18,6,3.6,W,1);p.r(15,7,2,4,K,1);p.r(11,8,2,2,K,1);p.r(19,8,2,2,K,1);p.r(6,13,3,1,K,1);p.r(6,16,3,1,K,1);p.r(23,13,3,1,K,1);p.r(23,16,3,1,K,1);p.r(9,23,3,1,K,1);p.r(20,23,3,1,K,1);eyes(p);p.r(14,16,4,1,'#e07a80');p.r(15,17,2,1,'#e07a80')},
 stork(p){p.r(12,24,2,7,'#e59a8e');p.r(18,24,2,7,'#e59a8e');p.e(14,20,9,5.5,W);p.e(6,21,4,3,'#ff9fb8');p.e(12,21,5,2.4,'#33303c',1);p.r(18,9,4,9,W);p.e(18.5,7.5,5,4.5,W);p.e(17,8,4,3.4,'#f0733c',1);eyes(p,7,2);p.r(8,9,8,2,'#ffc34a');p.r(7,10,3,2,'#e0932a')},
 cockatoo(p){p.r(11,28,3,2,'#6d6a78');p.r(18,28,3,2,'#6d6a78');for(const[x,y]of[[12,1],[16,0],[20,2]])p.t(x,y,4,8,'#ffd23f');p.e(15.5,22,8,7,W);p.e(7.5,22,2.6,5.5,'#e6e9ee');p.e(23.5,22,2.6,5.5,'#e6e9ee');p.e(15.5,11.500,7.5,6.5,W);eyes(p,11,4);p.r(13,13,5,3,'#3b3844');p.r(14,16,3,2,'#3b3844')},
 gaur(p){p.r(2,5,3,5,'#e8d9a8');p.r(26,5,3,5,'#e8d9a8');p.r(3,9,6,3,'#e8d9a8');p.r(22,9,6,3,'#e8d9a8');body(p,'#4a3128');p.r(10,28,4,3,'#f0e6d2');p.r(18,28,4,3,'#f0e6d2');p.e(6,14,3,1.8,'#5b3d31');p.e(25,14,3,1.8,'#5b3d31');head(p,'#5b3d31',8,8);p.e(15.5,8,5,2.4,'#c9b38c',1);p.e(15.5,19,6,3.4,'#c9b7a0');eyes(p,13,5);p.r(12,18,2,1,K);p.r(18,18,2,1,K)},
 wombat(p){p.e(8,7,2.5,2.5,'#7d6a5a');p.e(23,7,2.5,2.5,'#7d6a5a');p.e(15.5,24,9,6,'#8f7b69');p.r(8,28,4,3,'#7d6a5a');p.r(19,28,4,3,'#7d6a5a');head(p,'#9c8875',10,7.5);eyes(p,12,6);p.e(15.5,17,4.5,3.2,'#b9a691',1);p.r(13,15,6,3,'#3a3036')},
 croc(p){p.e(27,27,4,2,'#5d7a3c');for(const x of[9,13,17,21])p.t(x,2,3,4,'#48622d');body(p,'#6c8c46','#dfe0a6');p.e(9,8,3.6,3.6,'#6c8c46');p.e(22,8,3.6,3.6,'#6c8c46');p.r(8,7,3,3,'#ffd23f');p.r(21,7,3,3,'#ffd23f');p.r(9,7,1,3,K);p.r(22,7,1,3,K);p.e(15.5,15,11,6,'#7b9d52');p.r(6,16,19,1,'#48622d');for(let i=0;i<6;i++)p.r(7+i*3,17,1,2,W);p.r(13,11,1,1,K);p.r(18,11,1,1,K)},
 redpanda(p){for(let i=0;i<5;i++)p.r(24,13+i*3,5,3,i%2?'#e9b27c':'#a8431e');p.t(8,3,6,6,W);p.t(24,3,6,6,W);body(p,'#3a2226');head(p,'#c7552a',9.5,7.5);p.e(10,11,2,1.6,W,1);p.e(21,11,2,1.6,W,1);p.e(8,17,3,2.6,W,1);p.e(23,17,3,2.6,W,1);p.e(15.5,17.5,4,2.8,W,1);eyes(p);p.r(14,16,4,2,K)},
 chimp(p){p.e(5,13,3.4,3.8,'#c98f6c');p.e(26,13,3.4,3.8,'#c98f6c');p.e(7,23,2,6,'#2f2b33');p.e(24,23,2,6,'#2f2b33');body(p,'#2f2b33');head(p,'#38333d',9,8);p.e(12,13,4,3.6,'#d8a27f',1);p.e(19,13,4,3.6,'#d8a27f',1);p.e(15.5,17.5,6.5,4,'#d8a27f',1);eyes(p,13,3);p.r(14,16,1,1,K);p.r(17,16,1,1,K);p.r(11,19,9,1,'#7c4634')},
 orangutan(p){p.e(6,23,3,7,'#b4501c');p.e(25,23,3,7,'#b4501c');body(p,'#c9602a');head(p,'#c9602a',9,8.5,12);p.e(7,14,3,4.5,'#7c5a52');p.e(24,14,3,4.5,'#7c5a52');p.e(15.5,14,7,6,'#96706a',1);p.e(15.5,18,5,3.4,'#b98e84',1);eyes(p,12,3);p.r(14,15,1,1,K);p.r(17,15,1,1,K);p.r(12,19,7,1,'#5a3a36');p.t(16,20,8,5,'#dd7a3c')},
 calico(p){p.e(24,25,2,5,'#33303c');p.t(9,3,7,7,'#e8893a');p.t(23,3,7,7,'#33303c');body(p,'#fdf8ef');head(p,'#fdf8ef');p.e(9,10,5,5,'#e8893a',1);p.e(22,9,5,5,'#33303c',1);p.e(20,25,3,3,'#e8893a',1);eyes(p);p.r(15,17,2,1,'#e0607a');blush(p)},
 orange(p){p.e(24,25,2,5,'#d97722');p.t(9,3,7,7,'#f0963c');p.t(23,3,7,7,'#f0963c');body(p,'#f0963c','#ffe3bd');head(p,'#f0963c');for(const x of[12,15,18])p.r(x,7,1,4,'#c5641a',1);p.e(15.5,18,4,2.6,'#ffe3bd',1);eyes(p);p.r(15,16,2,1,'#c0485e')},
 dog(p){body(p,'#c98f55','#f7e6cd');head(p,'#c98f55');p.e(6.5,14,2.5,6,'#7c4d2a');p.e(24.5,14,2.5,6,'#7c4d2a');p.e(15.5,18,4.5,3.4,'#f7e6cd',1);eyes(p,13);p.r(14,16,4,2,K);p.r(15,19,2,2,'#ef6f86')},
 pigeon(p){p.r(12,28,2,3,'#e2694f');p.r(18,28,2,3,'#e2694f');p.e(15.5,22,8,7,'#8f9bb0');p.e(8,22,3,5,'#66718a');p.e(23,22,3,5,'#66718a');p.e(15.5,16,5.5,4,'#3f9c86');p.e(15.5,10,6,5.5,'#7d8aa3');eyes(p,10,3,'#c2412d');p.t(16,12,4,2,'#f3efe2');p.r(15,14,2,2,'#e8b04a')},
 squirrel(p){p.e(25,17,4.5,9,'#b5602f');p.e(26,16,2,6,'#dd9159');p.t(10,3,5,6,'#a04f24');p.t(22,3,5,6,'#a04f24');body(p,'#b5602f','#fbe2c4');head(p,'#b5602f',8.5,7);p.e(15.5,17,5,3,'#fbe2c4',1);eyes(p);p.r(15,16,2,1,K);p.e(15.5,25,2,2,'#7a4a22')},
 monitor(p){p.e(26,27,5,2,'#59633c');p.r(28,24,2,3,'#59633c');body(p,'#59633c','#d8cf8a');head(p,'#59633c',9,6.5);p.e(15.5,18,6.5,3.4,'#6f7a4b');for(const[x,y]of[[10,9],[14,8],[18,8],[22,10],[11,24],[20,24]])p.r(x,y,2,2,'#e6d35c',1);eyes(p,13,5);p.r(13,17,1,1,K);p.r(18,17,1,1,K);p.r(15,20,1,4,'#e2557e');p.r(14,24,1,1,'#e2557e');p.r(16,24,1,1,'#e2557e')},
 penguin(p){p.r(11,29,4,2,'#f39a2d');p.r(17,29,4,2,'#f39a2d');p.e(6.5,22,2.5,6,'#2a2f45');p.e(24.5,22,2.5,6,'#2a2f45');p.e(15.5,21,8,8.5,'#2a2f45');head(p,'#2a2f45',8.5,7.5,12);p.e(15.5,24,5.5,5.5,W,1);p.e(12,13.5,4,4.5,W,1);p.e(19,13.5,4,4.5,W,1);eyes(p,13);p.t(16,15,5,1,'#f39a2d');p.r(14,15,4,2,'#f39a2d')},
 flamingo(p){p.r(13,24,1,7,'#e0557f');p.r(18,24,1,7,'#e0557f');p.r(12,30,3,1,'#e0557f');p.r(17,30,3,1,'#e0557f');p.e(14,20,8,5,'#ff8fb2');p.e(11,19,5,3,'#f0668f',1);p.r(19,8,3,11,'#ff8fb2');p.e(17.5,8,5.5,5,'#ff8fb2');eyes(p,8,2);p.r(13,10,6,2,'#fbe9dd');p.r(13,12,3,2,K)},
 giraffe(p){p.r(12,1,2,4,'#7a4a22');p.r(18,1,2,4,'#7a4a22');p.e(8,8,3,1.8,'#f3c65a');p.e(23,8,3,1.8,'#f3c65a');p.r(13,14,6,10,'#f3c65a');body(p,'#f3c65a');p.e(15.5,9.5,6,5.5,'#f3c65a');p.e(15.5,13,4.5,2.6,'#fbe7bb',1);for(const[x,y]of[[13,17],[17,19],[14,22],[11,25],[18,25],[15,28],[12,6],[18,6]])p.r(x,y,2,2,'#a8642c',1);eyes(p,9,4);p.r(14,13,1,1,K);p.r(17,13,1,1,K)},
 gibbon(p){p.e(4.5,11,2,8,'#d9b98a');p.e(26.5,11,2,8,'#d9b98a');p.r(5,17,6,3,'#d9b98a');p.r(21,17,6,3,'#d9b98a');body(p,'#d9b98a');head(p,'#d9b98a',8,7);p.e(15.5,14.5,6.2,5.2,W,1);p.e(15.5,14.5,5,4.1,'#3a3038',1);eyes(p,14,3,'#e8a24a');p.r(14,17,4,1,'#8d6f78')},
 rhino(p){p.t(8,4,4,5,'#8c8f98');p.t(24,4,4,5,'#8c8f98');body(p,'#a9acb5','#c3c6cd');head(p,'#a9acb5',9,7);p.e(15.5,18,7,4,'#b9bcc5');eyes(p,12,6);p.t(16,9,5,8,'#f2ead6');p.r(12,19,2,1,K);p.r(18,19,2,1,K)},
 lion(p){p.e(25,24,1.5,5,'#e9dfca');p.e(25,20,2.4,2.4,'#cdbb95');body(p,'#f6efdf',W);p.e(15.5,13.5,12,10.5,'#d9c8a2');p.e(8,6,2.5,2.5,'#f6efdf');p.e(23,6,2.5,2.5,'#f6efdf');head(p,'#f6efdf',7.5,7);p.e(15.5,17.5,3.8,2.5,W);eyes(p,13,3,'#2b6fa8');p.r(14,16,4,1,'#d77f86');p.r(15,17,2,1,'#d77f86')},
 koala(p){p.e(6,9,5.2,5.2,'#8f98a8');p.e(25,9,5.2,5.2,'#8f98a8');p.e(6,9.5,3,3,'#f2d9df');p.e(25,9.5,3,3,'#f2d9df');body(p,'#9da6b5',W);head(p,'#9da6b5',9,7.8);eyes(p,13,5);p.e(15.5,15.5,2.2,3.6,'#2b2733');blush(p)},
 kangaroo(p){p.e(25,27,5,2,'#b4562f');p.e(10,4.5,2,5,'#c7683c');p.e(21,4.5,2,5,'#c7683c');p.e(10,5,1,3,'#f3c3ac');p.e(21,5,1,3,'#f3c3ac');body(p,'#c7683c','#f6dcc2');head(p,'#c7683c',7.5,6.8);p.e(15.5,17.5,4.3,3,'#f6dcc2',1);eyes(p,13,4);p.r(14,16,4,1,K);p.e(15.5,25,2.6,2.2,'#a04a26');p.r(14,24,1,1,W);p.r(17,24,1,1,W)},
 langur(p){p.e(26,22,1.6,7,W);body(p,'#7b7f8c');p.r(10,27,4,4,'#8c2338');p.r(18,27,4,4,'#8c2338');head(p,'#5d6170',8.5,7.5);p.e(15.5,19,7,4.4,W);p.e(15.5,14.5,6,5,'#f0a35c');p.r(10,8,12,1,'#2c2a36',1);eyes(p,14,3);p.r(15,17,2,1,'#a55d2f');p.r(13,23,6,1,'#c9702f')},
 cassowary(p){p.r(11,26,2,5,'#8a8f7c');p.r(18,26,2,5,'#8a8f7c');p.r(10,30,4,1,'#8a8f7c');p.r(17,30,4,1,'#8a8f7c');p.e(15.5,22,9,6,'#2a2630');p.r(13,12,6,8,'#2b7fd0');p.e(15.5,4,3,3.6,'#a08a5e');p.e(15.5,10,5.5,4.8,'#3f9be8');eyes(p,9,3);p.t(16,11,4,2,'#4a4438');p.r(15,13,2,2,'#4a4438');p.r(13,16,2,5,'#e63950');p.r(17,16,2,5,'#e63950')},
 seal(p){p.e(26,28,4,2,'#5b6b80');p.e(15.5,25,11,5,'#6f8198');p.e(6,27,3.5,2,'#5b6b80');head(p,'#6f8198',9.5,8.5,14);p.e(15.5,24,5,4,'#b9c6d4',1);p.e(12.8,18,3,2.4,'#c9d4df');p.e(18.2,18,3,2.4,'#c9d4df');eyes(p,13,5);p.r(14,16,4,2,K);p.r(5,18,3,1,W);p.r(24,18,3,1,W)},
 hippo(p){p.e(8,6.5,2.2,2.2,'#6b5a6c');p.e(23,6.5,2.2,2.2,'#6b5a6c');body(p,'#6b5a6c','#c99aa6');head(p,'#6b5a6c',9.5,7.5,13);p.e(15.5,18,9.5,5,'#8a7186');p.e(15.5,20.5,6.5,2,'#d59fae',1);eyes(p,11,6);p.r(12,16,2,1,K);p.r(18,16,2,1,K);p.r(9,8,3,1,'#a08fa2',1);p.r(12,21,8,1,'#7c3f55');p.r(13,20,1,1,W);p.r(18,20,1,1,W)}
};
/* head top, eye row, eye gap, neck row */
const ANCH={pigeon:[5,10,3,16],penguin:[5,13,4,20],flamingo:[4,8,2,14,17],giraffe:[5,9,4,16],cassowary:[2,9,3,15],hippo:[6,11,6,23],lion:[4,13,3,23],seal:[6,13,5,23],kangaroo:[7,13,4,21],rhino:[7,12,6,22]};
const anch=i=>ANCH[i]||[7,14,4,22];
const ACC={
 straw:{n:'หมวกสาน',s:'head',d(p,a,x){p.e(x,a[0],10,1.8,'#e3bd62');p.e(x,a[0]-3,5,3,'#f0d07c');p.r(x-5,a[0]-2,11,1,'#d3465f')}},
 ranger:{n:'หมวกเดินป่า',s:'head',d(p,a,x){p.e(x,a[0],9,1.6,'#5f7d3a');p.e(x,a[0]-3,5,3.2,'#7b9c4b');p.r(x-1,a[0]-4,3,2,'#ffd23f')}},
 flower:{n:'มงกุฎดอกไม้',s:'head',d(p,a,x){[-7,-3.5,0,3.5,7].forEach((o,i)=>{p.e(x+o,a[0]+Math.abs(o)/4-.5,1.8,1.8,i%2?'#ffffff':'#ff6fa5');p.r(Math.round(x+o),Math.round(a[0]+Math.abs(o)/4-.5),1,1,'#ffd23f')})}},
 crown:{n:'มงกุฎทอง',s:'head',d(p,a,x){p.r(x-5,a[0]-2,11,3,'#ffc928');for(const o of[-4,0,4])p.t(x+o+.5,a[0]-5,4,4,'#ffc928');p.r(x,a[0]-1,1,1,'#e63950')}},
 shades:{n:'แว่นดำ',s:'eyes',d(p,a,x){const y=a[1]-1;p.r(16-a[2]-3,y,2*a[2]+6,1,K);p.r(16-a[2]-2,y,4,3,K);p.r(16+a[2]-2,y,4,3,K);p.r(16-a[2]-1,y+1,1,1,'#8fd0ff');p.r(16+a[2]-1,y+1,1,1,'#8fd0ff')}},
 bow:{n:'โบว์ชมพู',s:'neck',d(p,a,x){p.t(x-2.5,a[3]-1,5,4,'#ff4f8f');p.t(x+3.5,a[3]-1,5,4,'#ff4f8f');p.r(x,a[3],2,2,'#c9205f')}},
 scarf:{n:'ผ้าขาวม้า',s:'neck',d(p,a,x){p.r(x-5,a[3],12,2,'#d3324a');for(let i=-4;i<6;i+=3)p.r(x+i,a[3],1,2,W);p.r(x+3,a[3]+2,3,4,'#d3324a');p.r(x+3,a[3]+4,3,1,W)}}
};
const cache={};
/* sprites are 34x38 on the map, stored at twice that */
const chr=(g,im,x,y)=>g.drawImage(im,x,y,34,38);
function sprite(id,fit){
 const k=id+JSON.stringify(fit||0);if(cache[k])return cache[k];
 const c=mk2(34,38),g=c.getContext('2d');g.translate(1,5);
 const b=buf();DRAW[id](pen(b));bake(b,g);
 if(fit)for(const s of['neck','eyes','head'])if(fit[s]&&ACC[fit[s]]){const q=buf(),a=anch(id),up=s=='head'?4:0,A=[a[0]+up,a[1],a[2],a[3]];ACC[fit[s]].d(pen(q),A,a[4]||15);g.save();g.translate(0,-up);bake(q,g);g.restore()}
 return cache[k]=c}
function accSprite(id){const k='a'+id;if(cache[k])return cache[k];const c=mk2(34,38),g=c.getContext('2d'),b=buf();g.translate(1,5);ACC[id].d(pen(b),[17,16,4,14],15);bake(b,g);return cache[k]=c}
const put=(cv,s)=>{cv.width=s.width;cv.height=s.height;cv.getContext('2d').drawImage(s,0,0)};

/* ---------- animals and rewards ---------- */
const RAR=[{n:'ทั่วไป',p:10,c:'#6e8b7a'},{n:'ไม่ธรรมดา',p:30,c:'#2f86d6'},{n:'หายาก',p:100,c:'#e58a00'},{n:'ซิกเนเจอร์',p:300,c:'#d81f6a'}];
/* id, name, zone, rarity 0-3, fact, 1 = comes out only at night (18:00-06:00) */
const A=[
 ['calico','แมวสามสี','city',0,'แมวสามสีเกือบทั้งหมดเป็นตัวเมีย'],['orange','แมวส้ม','city',0,'แมวส้มส่วนใหญ่เป็นตัวผู้'],
 ['dog','หมาวัด','city',0,'หมาจำกลิ่นคนที่คุ้นเคยได้ดีมาก'],['pigeon','นกพิราบ','city',0,'นกพิราบจดจำใบหน้าคนได้'],
 ['sparrow','นกกระจอก','city',0,'ชอบอาบฝุ่นเพื่อไล่ปรสิตออกจากขน'],['myna','นกเอี้ยง','city',0,'เลียนเสียงรอบตัวได้เก่ง'],
 ['snail','หอยทาก','city',0,'ออกมาเดินเยอะหลังฝนตก'],['gecko','จิ้งจก','city',0,'สลัดหางทิ้งเพื่อหนี แล้วงอกใหม่ได้',1],
 ['squirrel','กระรอก','city',1,'กระรอกใช้หางช่วยทรงตัว'],['monitor','ตัวเงินตัวทอง','city',1,'ช่วยกินซากสัตว์ในแหล่งน้ำ'],
 ['blackcat','แมวดำ','city',1,'ขนสีดำอาจออกน้ำตาลเมื่อโดนแดดนานๆ'],['crow','อีกา','city',1,'ฉลาดพอที่จะใช้เครื่องมือหาอาหาร'],
 ['butterfly','ผีเสื้อ','city',1,'ใช้เท้ารับรสได้'],['toad','คางคก','city',1,'มีต่อมพิษหลังตา ดูได้แต่อย่าจับ',1],['bat','ค้างคาว','city',1,'กินแมลงและช่วยผสมเกสร',1],
 ['siamese','แมววิเชียรมาศ','city',2,'แต้มสีเข้มเกิดตรงส่วนที่อุณหภูมิต่ำกว่า'],['python','งูเหลือม','city',2,'เจอตัวจริงให้ถอยห่างและโทร 199'],
 ['owl','นกเค้าแมว','city',2,'หันหัวได้ราว 270 องศา',1],['firefly','หิ่งห้อย','city',2,'พบในที่ที่น้ำสะอาดและมืดพอ',1],
 ['mcalico','แมวสามสีตัวผู้','city',3,'แมวสามสีที่เป็นตัวผู้พบได้น้อยมาก'],
 ['omsin','น้องออมสิน','ku',3,'เซเลบแห่งรั้วนนทรี เจอได้เฉพาะใน ม.เกษตร'],['aen','น้องแอ้น','ku',3,'เซเลบแห่งรั้วนนทรี เจอได้เฉพาะใน ม.เกษตร'],
 ['nia','น้องเนีย','ku',3,'เซเลบแห่งรั้วนนทรี เจอได้เฉพาะใน ม.เกษตร'],['cute','น้องคิ้วท์','ku',3,'เซเลบแห่งรั้วนนทรี เจอได้เฉพาะใน ม.เกษตร'],
 ['flamingo','ฟลามิงโก','green',1,'สีชมพูมาจากอาหารที่กิน'],['capybara','คาปิบารา','green',1,'สัตว์ฟันแทะที่ตัวใหญ่ที่สุดในโลก'],
 ['meerkat','เมียร์แคต','green',1,'ผลัดกันยืนยามให้ฝูง'],['zebra','ม้าลาย','green',1,'ลายของแต่ละตัวไม่ซ้ำกัน'],
 ['penguin','เพนกวิน','green',2,'เพนกวินว่ายน้ำเก่งแต่บินไม่ได้'],['gibbon','ชะนีมือขาว','green',2,'ชะนีคู่ผัวเมียร้องเพลงโต้ตอบกัน'],
 ['giraffe','ยีราฟ','green',2,'ลิ้นยาวได้ราวครึ่งเมตร'],['lemur','ลีเมอร์','green',2,'ในธรรมชาติพบเฉพาะที่มาดากัสการ์'],
 ['bear','หมีควาย','green',2,'มีขนรูปตัววีสีครีมที่อก'],['rhino','แรดขาว','green',2,'นอของแรดเป็นเคราตินแบบเดียวกับเล็บ'],
 ['elephant','ช้างไทย','green',2,'งวงช้างไม่มีกระดูกเลย'],['tiger','เสือโคร่งอินโดจีน','green',3,'เสือไทยที่เหลือในป่ามีไม่มาก'],
 ['lion','สิงโตขาว','green',3,'ขนสีขาวมาจากยีนด้อย ไม่ใช่เผือก'],['langur','ค่างห้าสี','green',3,'ลิงที่ได้ชื่อว่าสีสวยที่สุดชนิดหนึ่งของโลก'],
 ['stork','นกกาบบัว','pink',1,'ปลายปีกเป็นสีชมพูคล้ายกลีบบัว'],['cockatoo','นกกระตั้ว','pink',1,'ตั้งหงอนเพื่อบอกอารมณ์'],
 ['gaur','กระทิง','pink',1,'ขาสี่ข้างเหมือนใส่ถุงเท้าขาว'],['wombat','วอมแบต','pink',2,'อึเป็นก้อนสี่เหลี่ยม'],
 ['kangaroo','จิงโจ้แดง','pink',2,'จิงโจ้แดงเป็นสัตว์มีกระเป๋าหน้าท้องที่ใหญ่ที่สุด'],['koala','โคอาลา','pink',2,'โคอาลานอนได้ราว 20 ชั่วโมงต่อวัน'],
 ['cassowary','นกแคสโซวารี','pink',2,'พ่อนกเป็นฝ่ายกกไข่และเลี้ยงลูก'],['croc','จระเข้น้ำเค็ม','pink',2,'สัตว์เลื้อยคลานที่ใหญ่ที่สุดในโลก'],
 ['redpanda','แพนด้าแดง','pink',2,'ไม่ได้เป็นญาติใกล้ชิดกับแพนด้ายักษ์'],['chimp','ชิมแปนซี','pink',2,'ใช้กิ่งไม้ล้วงปลวกมากินได้'],
 ['orangutan','อุรังอุตัง','pink',3,'ทำที่นอนใหม่บนต้นไม้เกือบทุกคืน'],['hippo','ฮิปโปแคระ','pink',3,'ตัวเล็กกว่าฮิปโปธรรมดามากและชอบอยู่ลำพัง']
].map(([id,n,z,r,f,night])=>({id,n,z,r,f,night}));
const by=Object.fromEntries(A.map(a=>[a.id,a]));
/* ---------- spawn odds, used by both modes ----------
   ODDS: chance of each rarity per creature. ku has a higher top tier so campus testers can meet the four celebrities. */
const ODDS={city:[.61,.28,.10,.01],ku:[.54,.28,.09,.09],green:[0,.60,.32,.08],pink:[0,.60,.32,.08]};
const ACC_ODDS=.15,isNight=(d=new Date)=>d.getHours()>=18||d.getHours()<6;
/* a, b: two numbers 0..1 (random or from the place-and-time hash) */
function rollId(zone,a,b,night=isNight()){
 let r=0;const o=ODDS[zone];while(r<3&&a>=o[r]){a-=o[r];r++}
 const pool=A.filter(x=>x.r==r&&(!x.night||night)&&(zone=='ku'?(r==3?x.z=='ku':x.z=='city'):x.z==zone));
 return pool[b*pool.length|0].id}
const SETS=[['ku','เซเลบ ม.เกษตร','ku'],['city','นอกเขาเขียว','ct'],['green','โซนสีเขียว',''],['pink','โซนสีชมพู','pk']];
const total=z=>A.filter(a=>a.z==z).length;

const REW=[{id:'shop',n:'ส่วนลด 15% ร้านค้าโซนชมพู',d:'ใช้ได้วันที่แลก เฉพาะร้านในโซนสีชมพู',c:300,k:'pk'},{id:'drink',n:'เครื่องดื่มฟรี 1 แก้ว',d:'รับที่ร้านในโซนสีชมพู',c:500,k:'pk'},{id:'pin',n:'เข็มกลัดสัตว์ที่คุณจับได้',d:'รับที่ร้านของที่ระลึก',c:800},{id:'ticket',n:'ส่วนลดค่าเข้า 20% ครั้งถัดไป',d:'ใช้ได้ภายใน 90 วัน',c:1200}];

/* ---------- map tiles: 24x12 on the map, stored at twice that ---------- */
const TW=24,TH=12,tiles={};
const seedR=n=>()=>{n=Math.imul(n^n>>>15,2246822519)+0x6d2b79f5|0;return((n^n>>>13)>>>0)/4294967296};
const bl=(g,im,x,y)=>g.drawImage(im,x,y,im.lw,im.lh);
function dia(col,tex){const c=mk2(TW+4,TH),g=c.getContext('2d');g.fillStyle=col;for(let y=0;y<24;y++){const h=y<12?y+1:24-y;g.fillRect(12-h,y/2,2*h,.5)}if(tex){g.globalCompositeOperation='source-atop';tex(g)}return c}
function blob(g,cx,cy,rx,ry,c){g.fillStyle=c;for(let y=-ry;y<ry+.5;y+=.5){const w=Math.round(rx*2*Math.sqrt(Math.max(0,1-(y/(ry+.4))**2)))/2;g.fillRect(cx-w,cy+y,2*w,.5)}}
/* a cluster of lit balls: leaves, clouds. balls = [x,y,r], ramp = dark to light */
function lit(g,w,h,balls,ramp,rough){const R=seedR(77),q=(x,y)=>{let m=-1,o=0;for(const[a,b,r]of balls){const u=(x-a)/r,v=(y-b)/r,d=u*u+v*v;if(d<=1){const n=Math.sqrt(1-d),z=n*r+b*.35;if(z>m){m=z;o=-.5*u-.65*v+.55*n}}}return m<0?null:o};
 for(let y=0;y<h;y+=.5)for(let x=0;x<w;x+=.5){const v=q(x,y),r=R();if(v==null)continue;const edge=q(x+.5,y)==null||q(x,y+.5)==null||q(x-.5,y)==null||q(x,y-.5)==null;
  let k=(v+.55)/1.4+(r-.5)*rough;k=edge?0:Math.max(1,Math.min(ramp.length-1,Math.round(k*ramp.length)));g.fillStyle=ramp[k];g.fillRect(x,y,.5,.5)}}
function tree(ramp,fl,n){const s=mk2(24,34),g=s.getContext('2d'),R=seedR(n);blob(g,13,29.5,9,3,'#1c2c2a38');
 for(let y=18;y<30;y+=.5){const w=1.5+(y>27?(y-27)*.5:0);for(let x=-w;x<w;x+=.5){g.fillStyle=['#a9774a','#8c5e3a','#6e462c','#523322'][Math.min(3,(x+w)/(2*w)*4+(R()<.2?1:0)|0)];g.fillRect(12+x,y,.5,.5)}}
 const b=[[12,13,8.5],[6.5,15.5,5.5],[17.5,15.5,5.5],[12,18,6],[8,9,5.5],[16,9,5.5],[12,6.5,5.5]];for(let i=0;i<9;i++){const a=R()*6.3,d=4+R()*5;b.push([12+Math.cos(a)*d,12.5+Math.sin(a)*d*.95,2.4+R()*1.6])}
 lit(g,24,30,b,ramp,.32);if(fl)for(let i=0;i<12;i++){const a=R()*6.3,d=R()*8;g.fillStyle=fl[i%fl.length];g.fillRect(Math.round((12+Math.cos(a)*d)*2)/2,Math.round((12+Math.sin(a)*d)*2)/2,1,1)}return s}
/* flat: part of a bigger building, so the roof has no edge of its own */
function house(h,wall,roof,win,flat){const s=mk2(24,h+14),g=s.getContext('2d'),R=seedR(h*31);
 for(let i=0;i<24;i++){const x=i/2,o=Math.floor(i/2)/2;for(let y=0;y<h;y+=.5){const k=1.02-.16*y/h-(y<1.5?.16:0)-(y>h-1.5?.1:0)+(R()-.5)*.03;g.fillStyle=tone(wall,k);g.fillRect(x,6+o+y,.5,.5);g.fillStyle=tone(wall,k*.76);g.fillRect(23.5-x,6+o+y,.5,.5)}}
 for(let y=10;y<h+1;y+=6)for(const x of[2,7])for(let i=0;i<6;i++){const X=x+i/2,o=Math.floor(X)/2;const fr=i==0||i==5;for(const[px,k]of[[X,1],[23.5-X,.78]]){g.fillStyle=fr?tone(wall,.62*k+.05):tone(win,1.12*k);g.fillRect(px,y+o,.5,3.5);if(!fr){g.fillStyle=tone(win,1.4*k);g.fillRect(px,y+o+.5,.5,i<3?1.5:.5);g.fillStyle=tone(wall,1.1*k);g.fillRect(px,y+o+3.5,.5,.5)}}}
 bl(g,dia(roof,q=>{const T=seedR(9);if(flat){for(let i=0;i<16;i++){q.fillStyle=tone(roof,T()<.5?.95:1.05);q.fillRect(T()*24,T()*12,1.5,.5)}return}
  for(let i=0;i<24;i++)for(let j=0;j<48;j++){const u=(j/2-12)/24+(i/2)/12,v=(i/2)/12-(j/2-12)/24;q.fillStyle=tone(roof,(v>.5?.86:1.1)-((u*10|0)%2?.06:0)-(Math.min(u,v)>.94||Math.max(u,v)>.96?.2:0));q.fillRect(j/2,i/2,.5,.5)}}),0,0);return s}
/* ground: four variants of each tile, so big areas do not look like a chessboard */
const gz={
 grass:(a,b,fl)=>n=>g=>{const R=seedR(n);for(let i=0;i<34;i++){const x=Math.round(R()*48)/2,y=Math.round(R()*24)/2;g.fillStyle=R()<.5?a:b;g.fillRect(x,y,.5,R()<.6?1:1.5);if(R()<.3)g.fillRect(x+.5,y+.5,.5,.5)}if(fl&&n%4==1)for(let i=0;i<3;i++){const x=6+R()*12|0,y=4+R()*4|0;g.fillStyle=fl[i%fl.length];g.fillRect(x,y,1.5,.5);g.fillRect(x+.5,y-.5,.5,1.5);g.fillStyle='#ffe27a';g.fillRect(x+.5,y,.5,.5)}},
 stone:(a,b)=>n=>g=>{const R=seedR(n);for(let i=0;i<26;i++){const x=Math.round(R()*46)/2,y=Math.round(R()*22)/2,w=1+R()*2;g.fillStyle=b;g.fillRect(x,y+.5,w,.5);g.fillStyle=a;g.fillRect(x,y,w,.5)}},
 slab:(a,b)=>n=>g=>{g.fillStyle=b;for(let i=0;i<24;i++){g.fillRect(i/2+12,i/4,.5,.5);g.fillRect(i/2+6,3+i/4,.5,.5);g.fillRect(i/2+12,6-i/4+3,.5,.5)}const R=seedR(n);for(let i=0;i<12;i++){g.fillStyle=R()<.5?a:b;g.fillRect(R()*48/2,Math.round(R()*24)/2,1,.5)}},
 water:(a,b)=>n=>g=>{const R=seedR(n*7);for(let i=0;i<7;i++){const x=2+R()*18,y=Math.round(R()*22)/2;g.fillStyle=i%3?a:b;g.fillRect(x,y,2+R()*3,.5);g.fillRect(x+1,y+.5,1,.5)}}};
const ground=(id,col,tx)=>{for(let v=0;v<4;v++)tiles[id+v+'v']=dia(col,tx(v+id.length*17+col.charCodeAt(3)));tiles[id]=tiles[id+'0v']};
const tileAt=(q,x,y)=>tiles[q+((x*7+y*13+((x*y)>>2))&3)+'v']||tiles[q];
const gr=['#6fb560','#a9dc8b'],pk=['#df93ac','#ffd3df'];
ground('g0','#8bca73',gz.grass(...gr,['#fff','#ffb3cf']));ground('g1','#87c66f',gz.grass(...gr));ground('p0','#f3b1c3',gz.grass(...pk,['#fff','#ff6fa5']));ground('p1','#f0adc0',gz.grass(...pk));
ground('c0','#d6dccd',gz.slab('#e6ebdf','#c0c8b8'));ground('c1','#d2d9c9',gz.slab('#e6ebdf','#bcc4b4'));ground('path','#efdba6',gz.stone('#fdf0c8','#d3b87c'));ground('road','#9ba7ad',gz.stone('#aab5ba','#8b979d'));
ground('w0','#56b9d9',gz.water('#83d3ea','#d5f4fb'));ground('w1','#56b9d9',gz.water('#83d3ea','#d5f4fb'));for(let v=0;v<4;v++)tiles['w1'+v+'v']=dia('#56b9d9',gz.water('#83d3ea','#d5f4fb')(v+60));
Object.assign(tiles,{
 tg:tree(['#1b4a34','#256341','#2f7d43','#43995a','#62b768','#93d77d'],0,3),tg2:tree(['#17403a','#1f5743','#2b6f4c','#3a8a5c','#54a76a','#83c983'],['#ffd23f','#ffe88f'],8),
 tp:tree(['#7c2a56','#a53d70','#cc5587','#e878a4','#f8a0c0','#ffd0de'],['#fff'],5),tp2:tree(['#6b2550','#93366a','#b94c80','#d96d9b','#f094b8','#ffc4d8'],0,11),
 h0:house(14,'#f7efdf','#e2705a','#6fa8c4'),h1:house(20,'#e8d6b8','#5c8f92','#5d87a3'),h2:house(28,'#dfe6ea','#8a93a8','#6d9cc0'),shop:house(16,'#fff4f8','#ff6fa5','#7fc3d8'),hut:house(14,'#fff6dc','#ffc93a','#6fa8c4')});
const fog=mk2(34,24);lit(fog.getContext('2d'),34,24,[[9,15,7],[17,14,9],[25,15,7],[12,10,6.5],[21,10,6.5]],['#e4eff1','#dcebee','#e6f1f3','#eef7f7','#f8fcfc','#ffffff'],.05);
/* an enclosure: sand or water inside a low wooden fence */
function pad(g,a,b,wet){blob(g,a,b+1,17,8,'#8a6239');blob(g,a,b,16.5,7.5,'#b98d5a');blob(g,a,b,15,6.5,wet?'#4fb4d6':'#dcc88f');blob(g,a-3,b-2,8,2.5,wet?'#8fdcef':'#ead9a6');for(let i=0;i<14;i++){const q=i/14*6.283,x=Math.round((a+Math.cos(q)*16)*2)/2,y=Math.round((b+Math.sin(q)*7)*2)/2;g.fillStyle='#5e3f25';g.fillRect(x-.5,y-3,1.5,3.5);g.fillStyle='#c99a62';g.fillRect(x-.5,y-3,1,2.5)}}
const hero=mk2(16,26);{const g=hero.getContext('2d'),b=buf(),p=pen(b);g.translate(-8,-4);
 p.r(12,24,3,5,'#35568a');p.r(17,24,3,5,'#35568a');p.r(11,28,4,2,'#f4efe6');p.r(17,28,4,2,'#f4efe6');p.f(9.5,17,2,6,'#f1c49c');p.f(20.5,17,2,6,'#f1c49c');p.e(15.5,20,4.8,5,'#ff6fa5');p.f(9.5,16.5,2.5,3,'#ff6fa5');p.f(20,16.5,2.5,3,'#ff6fa5');p.f(12.5,16,1,7,'#ffd23f',1);p.f(18.5,16,1,7,'#ffd23f',1);p.f(12,24,8,1,'#2a3f66',1);
 p.e(15.5,11.5,5.4,5,'#5a3a28');p.e(15.5,12.5,4.8,4.2,'#f6cda6');p.f(12.5,12,1,1.5,K,1);p.f(18.5,12,1,1.5,K,1);p.f(12.5,12,.5,.5,W,1);p.f(18.5,12,.5,.5,W,1);p.f(11.5,14,1.5,.5,'#f09a8a',1);p.f(19,14,1.5,.5,'#f09a8a',1);p.f(15,14.5,2,.5,'#b5563f',1);
 p.e(15.5,8,5.6,3.4,'#0f7350');p.e(15.5,10,6.4,1.1,'#0a5a3f');p.f(14.5,6.5,3,2,'#ffd23f',1);bake(b,g)}
