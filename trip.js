/* หน้าทริป: จัดแผนตามคนที่มาด้วย คำนวณเส้นทางบนทางเดินจริง ติดตามตำแหน่ง เช็กอิน แผนที่ออฟไลน์ และ Street View
   ใช้ PLACES (places.js), WALK (walk.js) และตัวช่วยจากหน้าเกมผ่าน C */

/* ---------- ค่าที่ทีมปรับได้ ---------- */
const GMAPS_KEY='';/* ใส่ Maps Embed API key ถ้าอยากให้ Street View เปิดในหน้าเกม ถ้าว่างจะเปิดใน Google Maps */
const GATE=[13.21482,101.05336];
/* รอบแสดงจาก https://khaokheow.zoothailand.or.th/show เปิดดู 27 ธ.ค. 2569 เป็นรอบของเดือนธันวาคม 2569 */
const SHOWS=[{at:'ลานเพนกวิน',n:['พาเหรดเพนกวิน','Penguin parade','企鹅巡游'],t:['10:00','14:00']},{at:'ศูนย์การเรียนรู้ช้าง',n:['ช้างว่ายน้ำ','Swimming elephant show','大象游泳表演'],t:['11:00','12:30','14:30']}];
/* คะแนนความน่าไป เป็นค่าที่ทีมตั้งเองเพื่อจัดลำดับ ไม่ใช่สถิติของสวนสัตว์: [ทั่วไป, เพิ่มเมื่อมากับเด็ก] */
const PULL={'ลานเพนกวิน':[5,2],'ศูนย์การเรียนรู้ช้าง':[5,2],'หมูเด้ง (ฮิปโปแคระ)':[5,1],'หมูชาซู (ฮิปโปแคระ)':[4,1],'โซนออสเตรเลีย':[4,1],'หุบเสือป่า':[4,0],'ยีราฟ':[4,1],'ฮิปโปและคาปิบารา':[4,2],'กรงนกใหญ่':[3,0],'สิงโต':[3,0],'ฟลามิงโก':[3,0],'เมียร์แคต':[3,1],'แรดขาว':[3,0],'หมีควาย':[2,0],'ชะนีและค่าง':[2,0],'สมเสร็จ โซนชมพู':[2,0],'สมเสร็จ โซนเขียว':[1,0],'ไฮยีนา':[1,0],'สวนละมั่ง':[1,0],'ร้านของที่ระลึกหุบเสือป่า':[1,0]};
const LOST_BONUS=30,TRIP_BONUS=100;

function Trip(C){
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const K=111320*Math.cos(13.2145*Math.PI/180),xy=(lat,lon)=>[(lon-101.0585)*K,(13.2145-lat)*110540],ll=([x,y])=>[13.2145-y/110540,101.0585+x/K],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

/* ---------- เครือข่ายทางเดิน ---------- */
const P=[],E=[],idx=new Map,node=p=>{const k=p.map(v=>v.toFixed(1)).join();if(!idx.has(k)){idx.set(k,P.length);P.push(p)}return idx.get(k)};
const ways=WALK.way.map(w=>{let a=1320000+w[1],b=10105000+w[2];const l=[xy(a/1e5,b/1e5)];for(let i=3;i<w.length;i+=2){a+=w[i];b+=w[i+1];l.push(xy(a/1e5,b/1e5))}return{c:w[0],l}});
for(const w of ways)for(let i=1;i<w.l.length;i++)E.push([node(w.l[i-1]),node(w.l[i]),w.c]);
const onEdge=(p,e)=>{const a=P[e[0]],b=P[e[1]],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1))),q=[a[0]+dx*t,a[1]+dy*t];return{q,d:far(p,q),e}};
const snap=p=>{let b=null;for(const e of E){const s=onEdge(p,e);if(!b||s.d<b.d)b=s}return b};
/* จุดแวะทุกจุดถูกแทรกลงบนทางที่ใกล้ที่สุด */
const pinNode=p=>{const s=snap(p),n=node(s.q);if(n!=s.e[0]&&n!=s.e[1]){const i=E.indexOf(s.e);E.splice(i,1,[s.e[0],n,s.e[2]],[n,s.e[1],s.e[2]])}return n};
const inP=(p,g)=>{let r=false;for(let i=0,j=g.length-1;i<g.length;j=i++){const[a,b]=g[i],[c,d]=g[j];if((b>p[1])!=(d>p[1])&&p[0]<(c-a)*(p[1]-b)/(d-b)+a)r=!r}return r};
const pinkG=PLACES.zoo.pink.map(q=>xy(...q));
const ST=PLACES.zoo.spots.map(([n,lat,lon,ids])=>{const p=xy(lat,lon);return{n,lat,lon,ids:ids||[],p,pink:inP(p,pinkG),nd:pinNode(p)}}),byN=Object.fromEntries(ST.map(s=>[s.n,s]));
const gate={n:'ทางเข้าหลัก',lat:GATE[0],lon:GATE[1],p:xy(...GATE),ids:[]};gate.nd=pinNode(gate.p);
const adj=P.map(()=>[]);for(const[a,b,c]of E){const d=far(P[a],P[b]);adj[a].push([b,d,c]);adj[b].push([a,d,c])}
const toilets=WALK.fac.filter(f=>f[0]=='to').map(f=>xy(f[1],f[2]));
const memo=new Map;
function tree(from,noStep){const k=from+(noStep?'w':'');if(memo.has(k))return memo.get(k);
 const D=new Float64Array(P.length).fill(Infinity),V=new Int32Array(P.length).fill(-1),done=new Uint8Array(P.length);D[from]=0;const q=[[0,from]];
 while(q.length){let m=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[m][0])m=i;const[d,u]=q.splice(m,1)[0];if(done[u])continue;done[u]=1;for(const[v,w,c]of adj[u]){if(noStep&&c==2)continue;const z=d+w;if(z<D[v]-1e-9){D[v]=z;V[v]=u;q.push([z,v])}}}
 const r={D,V};memo.set(k,r);return r}
const wheel=()=>T.who.includes('wheel');
const dist=(a,b)=>tree(b.nd,wheel()).D[a.nd];
function path(a,b){const t=tree(b.nd,wheel()),l=[];let n=a.nd;while(n!=-1){l.push(P[n]);if(n==b.nd)break;n=t.V[n]}return{l,d:t.D[a.nd]}}
/* จากตำแหน่งจริงไปจุดหมาย: เข้าทางที่ใกล้ที่สุดก่อน */
function pathFrom(p,b){const s=snap(p),t=tree(b.nd,wheel());let m=null;for(const n of[s.e[0],s.e[1]]){const d=s.d+far(s.q,P[n])+t.D[n];if(!m||d<m.d)m={d,n}}
 const l=[p,s.q];let n=m.n;while(n!=-1){l.push(P[n]);if(n==b.nd)break;n=t.V[n]}return{l,d:m.d,off:s.d}}

/* ---------- แผนที่บันทึกไว้ ---------- */
const day=()=>new Date().toDateString(),KEY='lhong2-trip',blank=()=>({v:1,who:[],hours:4,start:'09:00',must:[],order:[],extra:[],lost:true,on:false,day:day(),walk:0,trail:[],found:0});
let T=blank();try{const o=JSON.parse(localStorage.getItem(KEY)||'0');if(o&&o.v==1){T=Object.assign(T,o);for(const k of['order','extra','must'])T[k]=T[k].filter(n=>byN[n])}}catch{}
if(T.day!=day())Object.assign(T,{on:false,day:day(),walk:0,trail:[],found:0});
const keep=()=>{if(C.sim())return;try{localStorage.setItem(KEY,JSON.stringify(T))}catch{}};
const slow=()=>T.who.some(w=>w!='kids'),speed=()=>slow()?45:T.who.includes('kids')?50:65,stopMin=()=>slow()?15:12;
/* คนที่เดินไกลไม่ไหว: ช่วงที่ยาวกว่า 350 ม. แนะนำให้ขึ้นรถของสวน คิดรอรถ 8 นาที */
const legOf=d=>slow()&&d>350?{ride:true,m:8+d/200}:{ride:false,m:d/speed()};
const sum=o=>{let a=gate,m=0,d=0,w=0;for(const n of[...o,null]){const b=n?byN[n]:gate,x=dist(a,b),g=legOf(x);d+=x;if(!g.ride)w+=x;m+=g.m+(n?stopMin():0);a=b}return{m,d,w}};
const pull=s=>{const q=PULL[s.n]||[1,0];return q[0]+(T.who.includes('kids')?q[1]:0)};
function insert(o,n){let b=null;for(let i=0;i<=o.length;i++){const q=[...o.slice(0,i),n,...o.slice(i)],m=sum(q).m;if(!b||m<b.m)b={q,m}}return b}
function tidy(o){let best=sum(o).m,go=true;while(go){go=false;for(let i=0;i<o.length-1;i++)for(let j=i+1;j<o.length;j++){const q=[...o.slice(0,i),...o.slice(i,j+1).reverse(),...o.slice(j+1)],m=sum(q).m;if(m<best-.01){o=q;best=m;go=true}}}return o}
function build(){
 let o=[];for(const n of T.must)o=insert(o,n).q;const lim=T.hours*60;
 for(;;){let b=null;const now=sum(o).m;for(const s of ST){if(o.includes(s.n)||s.n.startsWith('ร้าน'))continue;const q=insert(o,s.n);if(q.m>lim)continue;const v=pull(s)/(q.m-now);if(!b||v>b.v)b={v,q:q.q}}if(!b||o.length>=Math.max(T.must.length,(slow()?6:T.who.includes('kids')?8:10)*(T.hours>4?1.5:1)))break;o=b.q}
 T.order=tidy(o);T.extra=[];if(T.lost)addLost();T.order=facing(T.order);keep()}
/* วงเดียวกันเดินได้สองทาง: เลือกทางที่ทันรอบแสดงมากกว่า ถ้าเท่ากันเริ่มจากจุดที่ใกล้ประตู */
function facing(o){const v=q=>{let a=gate,t=toMin(T.start),n=0;for(const x of q){const b=byN[x];t+=legOf(dist(a,b)).m;const s=SHOWS.find(s=>s.at==x);if(s&&s.t.some(z=>toMin(z)>=t-5&&toMin(z)<=t+stopMin()+10))n+=1e5;t+=stopMin();a=b}return n-dist(gate,byN[q[0]])};if(!o.length)return o;const z=[...o].reverse();return v(z)>v(o)?z:o}
/* ชวนหลง: แวะเพิ่มไม่เกิน 3 จุด สองจุดแรกอยู่ในโซนชมพูถ้าไปได้ แล้วค่อยดูว่าอ้อมน้อย และเวลารวมไม่เกินที่ตั้งไว้เกิน 25% */
function addLost(){for(let k=0,pk=true;k<3;k++){let b=null;const now=sum(T.order).m;for(const s of ST){if(T.order.includes(s.n)||k<2&&pk&&!s.pink)continue;const q=insert(T.order,s.n);if(q.m>Math.max(T.hours*75,sum(T.order.filter(n=>!T.extra.includes(n))).m+45))continue;const v=(pull(s)+1)/(q.m-now);if(!b||v>b.v)b={v,q:q.q,n:s.n}}if(!b){if(k<2&&pk){pk=false;k--;continue}break}T.order=b.q;T.extra.push(b.n)}}
const dropLost=()=>{T.order=T.order.filter(n=>!T.extra.includes(n));T.extra=[]};
const done=n=>C.S().ck.includes(n),left=()=>T.order.filter(n=>!done(n)),next=()=>byN[left()[0]];

/* ---------- แผนที่ ---------- */
const dec=(o,f)=>{const r=[];let a=0,b=0;for(let i=0;i<f.length;i+=2){a+=f[i];b+=f[i+1];r.push(xy(o[0]+a/1e5,o[1]+b/1e5))}return r};
const Z=PLACES.zoo,poly=dec(Z.o,Z.poly),water=Z.water.map(f=>dec(Z.o,f)),bld=Z.bld.map(f=>dec(Z.o,f));
let view=null,drag=new Map,moved=0,cv=null,lastPath=null,pathT=0;
/* อยู่ในสวน หรืออยู่หน้าประตูไม่เกิน 120 ม. จากทางเดินที่รู้จัก */
let meK='',meV=null;const me=()=>{const p=C.pos();if(!p)return null;const k=p.lat+','+p.lon;if(k!=meK){meK=k;const u=xy(p.lat,p.lon);meV=C.inZoo()||(Math.abs(u[0])<1500&&Math.abs(u[1])<1500&&snap(u).d<120)?u:null}return meV};
function fit(){if(!cv)return;const pts=[...T.order.map(n=>byN[n].p),gate.p];const u=me();if(T.on&&u)pts.push(u);const a=pts.map(p=>p[0]),b=pts.map(p=>p[1]),x0=Math.min(...a),x1=Math.max(...a),y0=Math.min(...b),y1=Math.max(...b),w=cv.clientWidth||340,h=cv.clientHeight||300;view={x:(x0+x1)/2,y:(y0+y1)/2,k:Math.min(1.2,(w-70)/(x1-x0+40),(h-80)/(y1-y0+40))}}
function legs(){const u=T.on&&me(),r=[];let a=gate;const o=T.on?left():T.order;o.forEach((n,i)=>{const b=byN[n];r.push(i==0&&u?pathFrom(u,b):path(a,b));a=b});r.push(!o.length&&u?pathFrom(u,gate):path(a,gate));return r}
function draw(){
 if(!cv||!cv.isConnected)return;const r=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w)return;if(cv.width!=Math.round(w*r)||cv.height!=Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}if(!view)fit();
 const g=cv.getContext('2d'),k=view.k,X=p=>(p[0]-view.x)*k+w/2,Y=p=>(p[1]-view.y)*k+h/2;g.setTransform(r,0,0,r,0,0);g.lineJoin=g.lineCap='round';
 const shape=(l,close)=>{g.beginPath();l.forEach((p,i)=>i?g.lineTo(X(p),Y(p)):g.moveTo(X(p),Y(p)));if(close)g.closePath()};
 g.fillStyle='#e7eedf';g.fillRect(0,0,w,h);g.save();shape(poly,1);g.fillStyle='#bfe0a6';g.fill();g.clip();shape(pinkG,1);g.fillStyle='#ffd0de';g.fill();g.restore();
 g.fillStyle='#86cfe6';for(const l of water){shape(l,1);g.fill()}g.fillStyle='#e6d9bd';for(const l of bld){shape(l,1);g.fill()}
 for(const[col,a,b]of[['#b9ab8a',7,4],['#ffffff',5,2.4]])for(const q of ways){g.strokeStyle=col;g.lineWidth=Math.max(1,(q.c?b:a)*Math.min(1.6,Math.max(.55,k*1.6)));if(q.c==2)g.setLineDash([3,4]);shape(q.l);g.stroke();g.setLineDash([])}
 const L0=legs();if(T.order.length){for(const[col,lw]of[['#ffffff',9],['#d81f6a',5]]){g.strokeStyle=col;g.lineWidth=lw;L0.forEach((q,i)=>{g.globalAlpha=T.on&&i>0?.45:1;if(i==L0.length-1)g.setLineDash([2,9]);shape(q.l);g.stroke();g.setLineDash([])})}g.globalAlpha=1}
 if(T.trail.length>1){g.strokeStyle='#2f6fe0';g.lineWidth=3;g.setLineDash([1,6]);g.beginPath();T.trail.forEach((p,i)=>i&&far(p,T.trail[i-1])<200?g.lineTo(X(p),Y(p)):g.moveTo(X(p),Y(p)));g.stroke();g.setLineDash([])}
 g.textAlign='center';g.textBaseline='middle';
 for(const f of WALK.fac){if(k<.42&&f[0]!='to')continue;const p=xy(f[1],f[2]),s={to:'WC',ca:'☕',re:'🍴',pa:'P',sh:'⛱',gi:'🛍'}[f[0]],c=f[0]=='pa'?'#5a7a94':'#2e5f8f';g.fillStyle=c;g.beginPath();g.roundRect(X(p)-9,Y(p)-7,18,14,4);g.fill();g.fillStyle='#fff';g.font='600 9px Mitr,Tahoma,sans-serif';g.fillText(s,X(p),Y(p)+.5)}
 const used=[[w-58,0,w,156]],tag=(p,t,strong)=>{g.font=(strong?'500 13':'500 12')+'px Mitr,"Noto Sans SC",Tahoma,sans-serif';const m=g.measureText(t).width+12;for(const[a,b]of[[X(p),Y(p)+24],[X(p)+m/2+15,Y(p)],[X(p)-m/2-15,Y(p)],[X(p),Y(p)-25]]){const q=[a-m/2,b-10,a+m/2,b+10];if(q[0]<2||q[2]>w-2||q[1]<2||q[3]>h-2||used.some(u=>q[0]<u[2]&&q[2]>u[0]&&q[1]<u[3]&&q[3]>u[1]))continue;used.push(q);g.fillStyle='#fffdf6e6';g.beginPath();g.roundRect(q[0],q[1],m,20,10);g.fill();g.fillStyle='#12291f';g.fillText(t,a,b+.5);return}};
 for(const s of[gate,...ST])used.push([X(s.p)-10,Y(s.p)-10,X(s.p)+10,Y(s.p)+10]);
 for(const s of ST)if(!T.order.includes(s.n)){g.fillStyle='#fffdf6';g.strokeStyle=s.pink?'#b81f5c':'#0d5b3e';g.lineWidth=2;g.beginPath();g.arc(X(s.p),Y(s.p),5,0,7);g.fill();g.stroke()}
 g.fillStyle='#12291f';g.beginPath();g.roundRect(X(gate.p)-10,Y(gate.p)-10,20,20,5);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.moveTo(X(gate.p)-4,Y(gate.p)-6);g.lineTo(X(gate.p)+6,Y(gate.p)-2);g.lineTo(X(gate.p)-4,Y(gate.p)+2);g.fill();g.fillRect(X(gate.p)-5,Y(gate.p)-6,2,13);
 T.order.forEach((n,i)=>{const s=byN[n],d=done(n);g.fillStyle=d?'#6e8b7a':T.extra.includes(n)?'#ffd23f':s.pink?'#b81f5c':'#0d5b3e';g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(X(s.p),Y(s.p),k<.4?10:12,0,7);g.fill();g.stroke();g.fillStyle=T.extra.includes(n)&&!d?'#12291f':'#fff';g.font='600 13px Mitr,Tahoma,sans-serif';g.fillText(d?'✓':i+1,X(s.p),Y(s.p)+1)});
 const nx=T.on&&next();if(nx)tag(nx.p,tr(nx.n),1);T.order.forEach(n=>byN[n]!=nx&&tag(byN[n].p,tr(n),1));tag(gate.p,tr(gate.n));if(k>.5)for(const s of ST)if(!T.order.includes(s.n))tag(s.p,tr(s.n));
 const u=me();if(u){g.fillStyle='#2f6fe033';g.beginPath();g.arc(X(u),Y(u),Math.max(14,Math.min(90,(C.pos().acc||5)*k)),0,7);g.fill();g.fillStyle='#2f6fe0';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(X(u),Y(u),8,0,7);g.fill();g.stroke()}
 const bar=[50,100,200,500].find(m=>m*k>=46)||500;g.fillStyle='#12291f';g.fillRect(12,h-12,bar*k,3);g.textAlign='left';g.font='500 11px Mitr,Tahoma,sans-serif';g.fillText(`${bar} ${L('ม.','m','米')}`,12,h-22)}
function zoom(f,a,b){const w=cv.clientWidth,h=cv.clientHeight;a??=w/2;b??=h/2;const k=Math.max(.12,Math.min(3,view.k*f));view.x+=(a-w/2)*(1/view.k-1/k);view.y+=(b-h/2)*(1/view.k-1/k);view.k=k;draw()}
function bindMap(){cv=$('tmap');if(!cv)return;view=null;
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag.set(e.pointerId,[e.offsetX,e.offsetY]);if(drag.size==1)moved=0};
 cv.onpointermove=e=>{const o=drag.get(e.pointerId);if(!o)return;const n=[e.offsetX,e.offsetY];if(drag.size==1){view.x-=(n[0]-o[0])/view.k;view.y-=(n[1]-o[1])/view.k;moved+=far(n,o)}else{const z=[...drag.entries()].find(q=>q[0]!=e.pointerId)[1],f=far(n,z)/(far(o,z)||1);moved=99;drag.set(e.pointerId,n);return zoom(f,(n[0]+z[0])/2,(n[1]+z[1])/2)}drag.set(e.pointerId,n);draw()};
 cv.onpointerup=cv.onpointercancel=e=>{const tap=drag.size==1&&moved<8&&e.type=='pointerup';drag.delete(e.pointerId);if(!tap)return;const p=[(e.offsetX-cv.clientWidth/2)/view.k+view.x,(e.offsetY-cv.clientHeight/2)/view.k+view.y],s=ST.map(s=>[far(s.p,p)*view.k,s]).sort((a,b)=>a[0]-b[0])[0];if(s[0]<24)info(s[1])};
 cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,e.offsetX,e.offsetY)};
 $('tp').onclick=()=>zoom(1.4);$('tm').onclick=()=>zoom(1/1.4);$('tf').onclick=()=>{fit();draw()};draw()}
new ResizeObserver(()=>draw()).observe($('trip'));document.fonts?.ready.then(()=>draw());

/* ---------- ข้อความและหน่วย ---------- */
const mt=d=>d<950?`${Math.max(5,Math.round(d/10)*10)} ${L('ม.','m','米')}`:`${(d/1000).toFixed(1)} ${L('กม.','km','公里')}`;
const mi=m=>{m=Math.max(1,Math.round(m));const h=m/60|0,r=m%60;return(h?`${h} ${L('ชม.','h','小时')}`+(r?' ':''):'')+(r||!h?`${r} ${L('นาที','min','分钟')}`:'')};
const hm=m=>{m=Math.round(m);return String((m/60|0)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},toMin=s=>{const[a,b]=s.split(':');return a*60+ +b};
const street=s=>GMAPS_KEY?'':`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${s.lat},${s.lon}`;
const streetBtn=s=>GMAPS_KEY?`<button class="lnk" data-sv="${esc(s.n)}">Street View</button>`:`<a class="lnk" href="${street(s)}" target="_blank" rel="noopener">Street View</a>`;
const openSV=s=>C.sheet(`<h2>${tr(s.n)}</h2><iframe title="Street View" style="width:100%;height:60vh;border:0;border-radius:18px;margin-top:12px" src="https://www.google.com/maps/embed/v1/streetview?key=${GMAPS_KEY}&location=${s.lat},${s.lon}"></iframe><div class="btns"><button class="btn sun" id="ok">${L('ปิด','Close','关闭')}</button></div>`),svBind=r=>r.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{openSV(byN[b.dataset.sv]);$('ok').onclick=C.close});
const showFor=(n,t)=>{const s=SHOWS.find(s=>s.at==n);if(!s)return'';const nm=L(...s.n),ok=s.t.find(q=>toMin(q)>=t-5&&toMin(q)<=t+stopMin()+10),nx=s.t.find(q=>toMin(q)>t);return ok?`<span class="tg sun">${L('ทันรอบ','In time for','赶得上')} ${ok} ${nm}</span>`:nx?`<span class="tg">${nm} ${L('รอบถัดไป','next at','下一场')} ${nx}</span>`:`<span class="tg">${nm} ${L('หมดรอบแล้ว','no more shows today','今日已结束')}</span>`};
const wc=s=>{const d=Math.min(...toilets.map(p=>far(p,s.p)));return d<=150?`<span class="tg">${L('ห้องน้ำใกล้ๆ','Toilet nearby','附近有洗手间')}</span>`:''};
const art=s=>s.ids.length?`<canvas class="px" data-s="${s.ids[0]}"></canvas>`:`<span class="ph">${s.n.startsWith('ร้าน')?'🛍':'📍'}</span>`;
const paint=r=>r.querySelectorAll('canvas[data-s]').forEach(c=>put(c,sprite(c.dataset.s)));

/* รายละเอียดจุดหนึ่งจุด */
function info(s){const inT=T.order.includes(s.n);
 C.sheet(`${s.ids.length?`<div class="grid" style="grid-template-columns:repeat(${Math.min(3,s.ids.length)},1fr)">${s.ids.map(i=>`<div class="card ${s.pink?'pk':''}"><canvas class="px" data-s="${i}"></canvas><b>${tr(by[i].n)}</b>${tr(RAR[by[i].r].n)}</div>`).join('')}</div>`:''}<h2>${tr(s.n)}</h2><p>${s.pink?L('โซนสีชมพู แต้มคูณ 2','Pink Zone, points x2','粉色区，积分翻倍'):L('โซนสีเขียว','Green Zone','绿色区')}, ${L('ห่างจากทางเข้าหลัก','from the main entrance:','距主入口')} ${mt(dist(gate,s))}</p>${s.n.startsWith('หมูเด้ง')?`<p style="margin-top:8px">${L('อยากได้ฮิปโปแคระพิกเซล ต้องตามไปที่โซนชมพู','Want the pixel pygmy hippo? It only appears in the Pink Zone','想要像素倭河马？要去粉色区找')}</p>`:''}
 <div class="btns"><button class="btn sun" id="ad">${inT?L('เอาออกจากทริป','Remove from trip','从行程移除'):L('เพิ่มในทริป','Add to trip','加入行程')}</button>${GMAPS_KEY?`<button class="btn dk" data-sv="${esc(s.n)}">Street View</button>`:`<a class="btn dk" href="${street(s)}" target="_blank" rel="noopener">Street View</a>`}<button class="btn dk" id="ok">${L('ปิด','Close','关闭')}</button></div>`,s.pink?'pk':'');
 paint($('sheet'));svBind($('sheet'));$('ok').onclick=C.close;$('ad').onclick=()=>{if(inT)drop(s.n);else T.order=insert(T.order,s.n).q;keep();C.close();render()}}
const drop=n=>{T.order=T.order.filter(q=>q!=n);T.extra=T.extra.filter(q=>q!=n)};

/* ---------- หน้าทริป ---------- */
const WHO=[['less','เดินน้อย','Less walking','少走路'],['senior','มีผู้สูงอายุ','With seniors','有长辈'],['wheel','มีรถเข็น','Wheelchair','有轮椅'],['kids','มีเด็กเล็ก','With small kids','带小孩']];
let edit=!T.order.length;
function render(){const el=$('trip'),y=el.scrollTop;el.innerHTML=(edit||!T.order.length?setup():plan())+tools();cv=null;paint(el);svBind(el);edit||!T.order.length?bindSetup():bindPlan();bindTools();el.scrollTop=y}
const chip=(on,at,t)=>`<button class="pick" aria-pressed="${on}" ${at}>${t}</button>`;
const setup=()=>`<h2>${L('จัดทริปเขาเขียว','Plan your zoo trip','安排考绿行程')}</h2><p>${L('บอกว่ามากับใคร แล้วเราจัดจุดแวะกับทางเดินให้','Tell us who is coming and we will pick the stops and the route','告诉我们和谁同行，我们来安排景点和路线')}</p>
 <h3 class="q">${L('มากับใคร','Who is coming?','和谁一起')}</h3><div class="picks">${WHO.map(([i,...n])=>chip(T.who.includes(i),`data-w="${i}"`,L(...n))).join('')}</div>
 <h3 class="q">${L('มีเวลาเท่าไร','How long do you have?','有多少时间')}</h3><div class="picks">${[2,4,7].map(h=>chip(T.hours==h,`data-h="${h}"`,`${h} ${L('ชั่วโมง','hours','小时')}`)).join('')}</div>
 <label class="q" for="tst">${L('เริ่มเดินกี่โมง','Start time','几点开始')}</label><input id="tst" type="time" min="08:00" max="16:30" value="${T.start}">
 <h3 class="q">${L('ห้ามพลาดตัวไหน','Must see','一定要看')}</h3><div class="grid">${ST.filter(s=>!s.n.startsWith('ร้าน')).map(s=>`<button class="card ${s.pink?'pk':''} ${T.must.includes(s.n)?'sel':''}" aria-pressed="${T.must.includes(s.n)}" data-m="${esc(s.n)}">${art(s)}<b>${tr(s.n)}</b></button>`).join('')}</div>
 <h3 class="q">${L('อยากไปแบบไหน','Which way?','想怎么走')}</h3><div class="modes">${modes()}</div>
 <div class="btns"><button class="btn big" id="mk">${L('จัดทริปให้เลย','Make my trip','生成行程')}</button>${T.order.length?`<button class="btn alt" id="bk">${L('กลับไปแผนเดิม','Back to my plan','返回原计划')}</button>`:''}</div>`;
const modes=()=>`<button class="mode" aria-pressed="${!T.lost}" data-l="0"><b>${L('ทางตรง','Direct','直达')}</b>${L('เดินน้อยที่สุด ครบจุดที่อยากไป','The shortest way through your stops','用最短的路走完想去的地方')}</button><button class="mode pk" aria-pressed="${T.lost}" data-l="1"><b>${L('ชวนหลง','Get me lost','带我绕路')}</b>${L('อ้อมไปจุดลับในโซนชมพู ได้แต้มเพิ่ม','Detours into the Pink Zone for extra points','绕进粉色区，多拿积分')}</button>`;
function bindSetup(){const el=$('trip');
 el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const w=b.dataset.w;T.who=T.who.includes(w)?T.who.filter(q=>q!=w):[...T.who,w];keep();b.setAttribute('aria-pressed',T.who.includes(w))});
 el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{T.hours=+b.dataset.h;keep();el.querySelectorAll('[data-h]').forEach(q=>q.setAttribute('aria-pressed',q==b))});
 el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const n=b.dataset.m;T.must=T.must.includes(n)?T.must.filter(q=>q!=n):[...T.must,n];keep();b.classList.toggle('sel',T.must.includes(n));b.setAttribute('aria-pressed',T.must.includes(n))});
 el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{T.lost=b.dataset.l=='1';keep();el.querySelectorAll('[data-l]').forEach(q=>q.setAttribute('aria-pressed',q==b))});
 $('tst').onchange=e=>{if(e.target.value){T.start=e.target.value;keep()}};
 $('mk').onclick=()=>{T.on=false;build();edit=false;render();$('trip').scrollTop=0};if($('bk'))$('bk').onclick=()=>{edit=false;render()}}
function plan(){
 const s=sum(T.order),lim=T.hours*60,ex=T.extra.length?sum(T.order.filter(n=>!T.extra.includes(n))):null;let a=gate,t=toMin(T.start);
 const rows=T.order.map((n,i)=>{const b=byN[n],d=dist(a,b),g=legOf(d);t+=g.m;const at=t,ok=done(n);t+=stopMin();a=b;
  return`<li class="stop ${ok?'ok':''}"><span class="no ${T.extra.includes(n)?'ex':b.pink?'pk':''}">${ok?'✓':i+1}</span><div class="bd"><button class="nm" data-i="${esc(n)}">${tr(n)}</button><small>${g.ride?L('นั่งรถของสวน','Ride the zoo shuttle','乘园内车'):L('เดิน','Walk','步行')} ${mt(d)}, ${mi(g.m)}, ${L('ถึง','arrive','到达')} ${hm(at)}</small><div class="tgs">${T.extra.includes(n)?`<span class="tg sun">${L('จุดชวนหลง','Detour stop','绕路点')} +${LOST_BONUS}</span>`:''}${b.pink?`<span class="tg pk">${L('โซนชมพู','Pink Zone','粉色区')} x2</span>`:''}${showFor(n,at)}${wc(b)}</div>${streetBtn(b)}</div>
  <div class="mv"><button aria-label="${L('เลื่อนขึ้น','Move up','上移')} ${tr(n)}" data-u="${i}" ${i?'':'disabled'}>↑</button><button aria-label="${L('เลื่อนลง','Move down','下移')} ${tr(n)}" data-d="${i}" ${i<T.order.length-1?'':'disabled'}>↓</button><button aria-label="${L('เอาออก','Remove','移除')} ${tr(n)}" data-r="${esc(n)}">✕</button></div></li>`}).join('');
 const bk=legOf(dist(a,gate));t+=bk.m;
 return`<h2>${T.on?L('กำลังเดินทริป','Trip in progress','行程进行中'):L('ทริปของคุณ','Your trip','你的行程')}</h2><p>${T.order.length} ${L('จุด','stops','个景点')}, ${slow()&&s.d>s.w?`${L('เดิน','walk','步行')} ${mt(s.w)}, ${L('นั่งรถ','ride','乘车')} ${mt(s.d-s.w)}`:mt(s.d)}, ${mi(s.m)}, ${L('กลับถึงทางเข้า','back at the entrance','回到入口')} ${hm(t)}</p>
 <div id="nxt"></div><div class="tm"><canvas id="tmap" aria-label="${L('แผนที่เส้นทาง ลากเพื่อเลื่อน แตะจุดเพื่อดูรายละเอียด','Route map. Drag to move, tap a stop for details','路线地图，拖动移动，点击景点查看详情')}"></canvas><div class="zm"><button id="tp" aria-label="${L('ซูมเข้า','Zoom in','放大')}">+</button><button id="tm" aria-label="${L('ซูมออก','Zoom out','缩小')}">−</button><button id="tf" aria-label="${L('ดูทั้งเส้นทาง','Show whole route','显示全程')}">⤢</button></div></div>
 ${T.on?'':`<div class="modes">${modes()}</div>`}${ex?`<p class="gain">${L('ชวนหลงเพิ่ม','The detour adds','绕路增加')} ${T.extra.length} ${L('จุด','stops','个景点')}, ${mt(Math.max(0,s.d-ex.d))}, ${mi(s.m-ex.m)}</p>`:T.lost&&!T.on?`<p class="gain">${L('ทริปนี้ไม่มีที่ว่างให้อ้อมเพิ่มแล้ว','No room for a detour in this trip','这趟行程没有绕路的余地了')}</p>`:''}
 ${s.m>lim*1.25+1?`<p class="warn">${L('แผนนี้นานกว่าเวลาที่ตั้งไว้','This plan runs over your time by','此计划超出预定时间')} ${mi(s.m-lim)}</p>`:''}${t>17*60?`<p class="warn">${L('แผนนี้จบหลัง 17:00 ตรวจเวลาปิดของสวนก่อนไป','This plan ends after 17:00. Check the closing time first','此计划在 17:00 后结束，请先确认闭园时间')}</p>`:''}
 <div class="btns">${T.on?`<button class="btn" id="gm">${L('ไปแผนที่เกม','Game map','游戏地图')}</button><button class="btn alt" id="st">${L('จบทริป','End trip','结束行程')}</button>`:`<button class="btn big" id="st">${L('เริ่มเดิน','Start walking','开始')}</button><button class="btn alt" id="ed">${L('แก้ความต้องการ','Change preferences','修改需求')}</button>`}</div>
 <ol class="stops">${rows}</ol><p class="mut sm">${L('เดินกลับทางเข้าหลัก','Back to the main entrance:','返回主入口')} ${mt(dist(a,gate))}<br>${L('แตะจุดบนแผนที่เพื่อเพิ่มในทริป','Tap a place on the map to add it','点击地图上的地点即可加入行程')}</p>${slow()?`<div class="note"><b>${L('รถและความช่วยเหลือในสวน','Getting around with help','园内交通与协助')}</b><p>${L('รถนำเที่ยว 15–35 บาทต่อรอบ รถไฟไฟฟ้า 10–50 บาทต่อรอบ สามล้อ EV 300 บาทต่อ 2 ชม. รถกอล์ฟ 500–700 บาทต่อ 2 ชม.','Tour bus 15–35 baht a ride, electric train 10–50 baht a ride, EV tricycle 300 baht for 2 hours, golf cart 500–700 baht for 2 hours.','观光车每趟 15–35 铢，电动小火车每趟 10–50 铢，电动三轮车 2 小时 300 铢，高尔夫球车 2 小时 500–700 铢。')}</p><p>${wheel()?L('เส้นทางนี้เลี่ยงบันไดที่มีในแผนที่ แต่ยังไม่มีข้อมูลทางลาดและความชัน โทรถามสวนก่อนไป','This route avoids steps shown on the map, but there is no data on ramps or slopes. Call the zoo first.','此路线避开地图上标出的台阶，但没有坡道和坡度资料，出发前请致电动物园。'):L('โทรถามจุดขึ้นรถก่อนไปได้','Call to ask where to board.','可致电询问乘车点。')} <a href="tel:038318444">0-3831-8444</a> ${L('ต่อ','ext.','分机')} 213</p></div>`:''}`}
function bindPlan(){const el=$('trip'),re=()=>{keep();render()};
 el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>info(byN[b.dataset.i]));
 const sw=(i,j)=>{[T.order[i],T.order[j]]=[T.order[j],T.order[i]];re()};
 el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>sw(+b.dataset.u,b.dataset.u-1));el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>sw(+b.dataset.d,+b.dataset.d+1));
 el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{drop(b.dataset.r);if(!T.order.length){T.on=false;edit=true}re()});
 el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const v=b.dataset.l=='1';if(v==T.lost)return;T.lost=v;dropLost();if(v){addLost();T.order=facing(T.order)}re()});
 $('st').onclick=()=>T.on?stop():start();if($('ed'))$('ed').onclick=()=>{edit=true;render();$('trip').scrollTop=0};if($('gm'))$('gm').onclick=()=>C.show('map');
 bindMap();status()}
function start(){if(!me()){C.sheet(`<h2>${L('ตอนนี้คุณยังไม่อยู่ในสวน','You are not at the zoo yet','你还不在动物园')}</h2><p style="margin-top:8px">${L('แผนเก็บไว้ในเครื่องแล้ว ถึงสวนค่อยกดเริ่มเดินอีกครั้ง หรือลองเดินจำลองดูก่อนได้ แต้มจำลองไม่นับเป็นแต้มจริง','Your plan is saved on this device. Press start again when you arrive, or try a simulated walk now. Simulated points are not real points.','计划已保存在本机，到动物园后再按开始；也可以先模拟走一遍，模拟积分不算真实积分。')}</p><div class="btns"><button class="btn sun" id="sm">${L('ลองเดินจำลอง','Try a simulated walk','模拟走一遍')}</button><a class="btn dk" href="https://www.google.com/maps/dir/?api=1&destination=${GATE}" target="_blank" rel="noopener">${L('นำทางมาสวน','Directions to the zoo','导航去动物园')}</a><button class="btn dk" id="ok">${L('ปิด','Close','关闭')}</button></div>`);$('ok').onclick=C.close;$('sm').onclick=()=>{C.close();C.setSim('zoo',GATE);begin()};return}begin()}
function begin(){Object.assign(T,{on:true,day:day(),walk:0,trail:[],found:0});lastPath=null;keep();render();$('trip').scrollTop=0;C.toast(L('เริ่มทริปแล้ว เส้นทางขึ้นบนแผนที่เกมด้วย','Trip started. The route is on the game map too','行程开始，路线也显示在游戏地图上'))}
function stop(){T.on=false;C.walk(null);lastPath=null;keep();render()}
/* กล่องสถานะระหว่างเดิน */
let stOld='';
function status(){const el=$('nxt');if(!el)return;if(!T.on){el.innerHTML='';stOld='';return}
 const u=me(),n=next(),w=`${L('เดินแล้ว','Walked','已走')} ${T.walk<5?0+' '+L('ม.','m','米'):mt(T.walk)}`;let h;
 if(!n)h=`<div class="nx"><b>${L('ครบทุกจุดแล้ว','All stops done','全部完成')}</b><p>${w}${T.found?`, ${L('เจอจุดนอกแผน','off-plan places found:','计划外发现')} ${T.found} ${L('จุด','','处')}`:''}</p><p>${L('เส้นประบนแผนที่คือทางกลับทางเข้าหลัก','The dashed line leads back to the main entrance','虚线是返回主入口的路')}</p></div>`;
 else if(!u)h=`<div class="nx"><b>${L('กำลังหาตำแหน่งของคุณ','Finding your position','正在定位')}</b><p>${L('จุดถัดไป','Next','下一站')}: ${tr(n.n)}</p></div>`;
 else{const q=route(),near=reach(n.n)<=40,lost=q.off>45,o=lost&&ST.filter(s=>!T.order.includes(s.n)&&!done(s.n)).map(s=>[far(s.p,u),s]).sort((a,b)=>a[0]-b[0])[0],g=legOf(q.d);
  const ahead=q.l.find(p=>far(p,u)>25)||n.p,ang=Math.atan2(ahead[0]-u[0],u[1]-ahead[1])*180/Math.PI;
  h=`<div class="nx ${lost?'lo':''}"><span class="ar" style="transform:rotate(${Math.round(ang)}deg)" aria-hidden="true">↑</span><div><b>${near?L('ถึงแล้ว','You are here','到了')+': ':L('ไปต่อที่','Next','下一站')+': '}${tr(n.n)}</b><p>${near?L('เช็กอินรับแต้มได้เลย','Check in to earn points','现在就可以签到拿积分'):`${mt(q.d)}, ${mi(g.m)}`}, ${w}</p>${lost?`<p>${L('หลงแล้ว ดีเลย','You are off the route. Good','你走偏了，正好')}${o&&o[0]<400?`. ${tr(o[1].n)} ${L('อยู่ห่างไป','is','就在')} ${mt(o[0])}${L('',' away','外')} (+${LOST_BONUS})`:''}</p>`:''}</div></div>
  <div class="btns">${near?`<button class="btn pk" id="tck">${L('เช็กอิน','Check in','签到')}</button>`:''}${C.sim()&&!near?`<button class="btn pk" id="aw">${C.walking()?L('หยุดเดิน','Stop','停下'):L('เดินไปให้ดู','Walk there for me','自动走过去')}</button>`:''}</div>`}
 if(h!=stOld||!el.innerHTML){el.innerHTML=stOld=h;if($('tck'))$('tck').onclick=()=>{C.checkin(n.n);render()};if($('aw'))$('aw').onclick=()=>{if(C.walking())C.walk(null);else C.walk(route().l.map(ll));stOld='';status()}}}
/* เส้นทางจากจุดที่ยืนอยู่ไปจุดถัดไป */
/* ระยะถึงจุดแวะ นับจากตัวจุดหรือจากทางเดินที่ใกล้จุดนั้นที่สุด เพราะบางส่วนแสดงอยู่ลึกจากถนน */
function reach(n){const u=me(),s=byN[n];return u&&s?Math.min(far(u,s.p),far(u,P[s.nd])):Infinity}
function route(){const u=me(),n=T.on&&next();if(!u||!n)return null;const k=n.n+u.map(Math.round);if(lastPath?.k!=k){lastPath={k,...pathFrom(u,n)};pathT++}return lastPath}

/* ---------- เก็บไว้ใช้ตอนไม่มีเน็ต และภาษา ---------- */
const MPV='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14',GMD='https://storage.googleapis.com/mediapipe-models/',AI=[MPV+'/vision_bundle.mjs',MPV+'/wasm/vision_wasm_internal.js',MPV+'/wasm/vision_wasm_internal.wasm',GMD+'object_detector/efficientdet_lite0/float16/latest/efficientdet_lite0.tflite',GMD+'interactive_segmenter/magic_touch/float32/1/magic_touch.tflite'];
let off='';
const tools=()=>`<div class="note"><b>${L('รอบแสดง','Show times','表演时间')}</b>${SHOWS.map(s=>`<p>${L(...s.n)} ${s.t.join(', ')}</p>`).join('')}<p>${L('พาเหรดนกกาบบัว','Painted stork parade','彩鹳表演')} 10:30, 14:30</p><p class="sm">${L('รอบของเดือนธันวาคม 2569 จากเว็บสวนสัตว์','December 2026 times from the zoo website','2026 年 12 月时间，来自动物园官网')} <a href="https://khaokheow.zoothailand.or.th/show" target="_blank" rel="noopener">${L('เช็กรอบล่าสุด','Check the latest','查看最新时间')}</a></p></div>
 <div class="note"><b>${L('ใช้ตอนไม่มีเน็ต','Use it offline','离线使用')}</b><p id="ofs">${off}</p><button class="btn" id="ofb">${L('เก็บไว้ในเครื่อง (ราว 25 MB)','Save to this device (about 25 MB)','保存到本机（约 25 MB）')}</button></div>
 <div class="note"><b>${L('ภาษา','Language','语言')}</b><div class="lang" translate="no">${Object.entries(LANGS).map(([k,n])=>`<button lang="${k}" ${k==LANG?'aria-current="true"':''}>${n}</button>`).join('')}</div><p class="sm" style="margin-top:12px"><a href="demo.html">${L('โหมดซ้อม เล่นโดยไม่ใช้กล้อง','Practice mode, no camera needed','练习模式，无需相机')}</a></p><p class="sm">${L('แผนที่และทางเดินจาก','Map and paths','地图和道路')} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>. ${L('บางเส้นอาจปิดในวันจริง ให้ยึดป้ายในสวน','Some paths may be closed, so follow the signs at the zoo','部分道路可能关闭，请以园内指示牌为准')}</p></div>`;
async function offline(){const f=async u=>!!(await caches.match(u));try{if(!('caches'in window)||!navigator.serviceWorker)return L('เบราว์เซอร์นี้เก็บแบบออฟไลน์ไม่ได้','This browser cannot save for offline use','此浏览器不支持离线保存');
  const app=await f(new URL('index.html',location.href).href),ai=(await Promise.all(AI.map(f))).every(Boolean);return app&&ai?L('พร้อมแล้ว เกม แผนที่ เส้นทาง และตัวช่วยหาสัตว์ใช้ได้โดยไม่ต่อเน็ต','Ready. The game, map, routes and animal finder work without a connection','已就绪，游戏、地图、路线和动物识别都可离线使用'):app?L('เกม แผนที่ และเส้นทางเก็บไว้แล้ว เหลือตัวช่วยหาสัตว์ของกล้อง','The game, map and routes are saved. The camera’s animal finder is not yet','游戏、地图和路线已保存，相机的动物识别还没有'):L('ยังไม่ได้เก็บ กดก่อนออกจากบ้านหรือที่ที่มี Wi-Fi','Not saved yet. Do it at home or on Wi-Fi','尚未保存，请在家或有 Wi-Fi 时操作')}catch{return L('ตรวจที่เก็บในเครื่องไม่ได้','Could not check storage','无法检查存储')}}
function bindTools(){$('trip').querySelectorAll('.lang button').forEach(b=>b.onclick=()=>setLang(b.lang));offline().then(t=>{off=t;if($('ofs'))$('ofs').textContent=t});
 $('ofb').onclick=async()=>{const b=$('ofb');b.disabled=true;const say=t=>{off=t;if($('ofs'))$('ofs').textContent=t};
  try{await Promise.race([navigator.serviceWorker.ready,new Promise((_,j)=>setTimeout(j,20000))]);const c=await caches.open('lhong2-ai');let i=0;for(const u of AI){say(`${L('กำลังเก็บ','Saving','正在保存')} ${i++}/${AI.length}`);if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r)}}await navigator.storage?.persist?.();say(await offline())}
  catch{say(L('เก็บไม่สำเร็จ ตรวจอินเทอร์เน็ตและพื้นที่ว่าง แล้วลองอีกครั้ง','Saving failed. Check your connection and free space, then try again','保存失败，请检查网络和存储空间后重试'))}if($('ofb'))$('ofb').disabled=false}}
if(navigator.serviceWorker&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ---------- ส่วนที่หน้าเกมเรียกใช้ ---------- */
return{render,
 open(){edit=!T.order.length;stOld='';render()},
 move(p){if(!T.on)return;const u=me();if(u){const l=T.trail[T.trail.length-1],d=l?far(l,u):0;if(!l||d>=Math.max(8,Math.min(25,(p.acc||5)*.6))){if(l&&d<200)T.walk+=d;T.trail.push(u);if(T.trail.length>1500)T.trail=T.trail.filter((_,i)=>i%2);keep()}}},
 tick(){draw();status()},
 /* เส้นทางบนแผนที่เกม: จุดเรียงห่างกัน 8 เมตร */
 dots(){const r=route();if(!r)return null;if(r.dots)return r.dots;const o=[];let c=0;for(let i=1;i<r.l.length;i++){const a=r.l[i-1],b=r.l[i],d=far(a,b);while(c<d){o.push(ll([a[0]+(b[0]-a[0])*c/d,a[1]+(b[1]-a[1])*c/d]));c+=12}c-=d}return r.dots=o},
 /* เช็กอินสำเร็จ: คืนแต้มเพิ่มและข้อความ */
 onCheck(n){if(!T.on)return null;let g=0,m='';if(n&&byN[n]){if(!T.order.includes(n)){T.found++;g+=LOST_BONUS;m=L('หลงมาเจอจุดนอกแผน','You wandered into a new place','走偏发现了新地方')}else if(T.extra.includes(n)){g+=LOST_BONUS;m=L('มาถึงจุดชวนหลง','Detour stop reached','到达绕路点')}
   if(!left().length&&!C.S().ck.includes('#trip')){C.S().ck.push('#trip');g+=TRIP_BONUS;m=L('ครบทั้งทริปแล้ว','Whole trip complete','完成整个行程')}}keep();return g?{g,m}:null},
 simChange(on){if(on){this.real=JSON.stringify(T);T.on=false;T.trail=[];T.walk=0;T.found=0}else{if(this.real)T=JSON.parse(this.real);this.real=null}lastPath=null;stOld=''},
 demo(){C.setSim('zoo',GATE);Object.assign(T,blank(),{who:['kids'],hours:4});build();edit=false;begin()},
 brief(){const n=next(),r=route();return n?`${L('ทริป ไปต่อที่','Trip, next','行程下一站')}: ${tr(n.n)}${r?' '+mt(r.d):''}`:L('ทริปครบทุกจุดแล้ว','Trip: all stops done','行程已全部完成')},
 reach,get on(){return T.on},/* ใช้ตรวจงาน */_:{ST,gate,dist,path,sum,build,get T(){return T},snap,xy}}}
