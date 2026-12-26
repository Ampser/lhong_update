/* ภาษาไทย อังกฤษ จีนตัวย่อ
   L(th,en,zh)  ใช้กับข้อความที่เขียนใหม่
   tr(ข้อความไทย)  แปลจากตาราง DICT และแบบ PAT ด้านล่าง
   ข้อความไทยที่โผล่บนหน้าเว็บถูกแปลให้เองก่อนแสดงผล ถ้าเพิ่มข้อความใหม่ ให้เพิ่มคำแปลในตารางนี้ */
const LANGS={th:'ไทย',en:'English',zh:'中文'};
const LANG=(()=>{const q=new URLSearchParams(location.search).get('lang');let v=q;try{if(LANGS[q])localStorage.setItem('lhong2-lang',q);else v=localStorage.getItem('lhong2-lang')}catch{}return LANGS[v]?v:'th'})();
const LOC={th:'th-TH',en:'en-GB',zh:'zh-CN'}[LANG];
const L=(th,en,zh)=>LANG=='en'?en:LANG=='zh'?zh:th;
function setLang(v){try{localStorage.setItem('lhong2-lang',v)}catch{}const u=new URL(location.href);u.searchParams.delete('lang');if(v!='th')u.searchParams.set('lang',v);location.href=u.href}
const DICT=Object.fromEntries(`
หลงเขียว|Lhong Khiao|迷路绿野
หลงเขียว กล้องจับสัตว์|Lhong Khiao: the animal-catching camera|迷路绿野：动物收集相机
หลงเขียว โหมดซ้อม|Lhong Khiao: practice mode|迷路绿野：练习模式
แมวสามสี|Calico cat|三花猫|แมวสามสีเกือบทั้งหมดเป็นตัวเมีย|Almost every calico cat is female|三花猫几乎都是母猫
แมวส้ม|Orange cat|橘猫|แมวส้มส่วนใหญ่เป็นตัวผู้|Most orange cats are male|大多数橘猫是公猫
หมาวัด|Temple dog|寺庙狗|หมาจำกลิ่นคนที่คุ้นเคยได้ดีมาก|Dogs remember the scent of people they know|狗能牢牢记住熟人的气味
นกพิราบ|Pigeon|鸽子|นกพิราบจดจำใบหน้าคนได้|Pigeons can recognise human faces|鸽子能认出人脸
นกกระจอก|Sparrow|麻雀|ชอบอาบฝุ่นเพื่อไล่ปรสิตออกจากขน|Takes dust baths to clear parasites from its feathers|喜欢沙浴来清除羽毛里的寄生虫
นกเอี้ยง|Myna|八哥|เลียนเสียงรอบตัวได้เก่ง|A skilled mimic of the sounds around it|很会模仿周围的声音
หอยทาก|Snail|蜗牛|ออกมาเดินเยอะหลังฝนตก|Comes out in numbers after rain|下雨后会大量出来活动
จิ้งจก|House gecko|壁虎|สลัดหางทิ้งเพื่อหนี แล้วงอกใหม่ได้|Drops its tail to escape, then grows a new one|会断尾逃生，尾巴还能再长出来
กระรอก|Squirrel|松鼠|กระรอกใช้หางช่วยทรงตัว|Uses its tail to keep its balance|用尾巴保持平衡
ตัวเงินตัวทอง|Water monitor|水巨蜥|ช่วยกินซากสัตว์ในแหล่งน้ำ|Cleans up dead animals around waterways|会清理水边的动物尸体
แมวดำ|Black cat|黑猫|ขนสีดำอาจออกน้ำตาลเมื่อโดนแดดนานๆ|Black fur can turn brownish after long days in the sun|黑毛晒久了可能会发棕
อีกา|Crow|乌鸦|ฉลาดพอที่จะใช้เครื่องมือหาอาหาร|Clever enough to use tools to get food|聪明到会用工具找食物
ผีเสื้อ|Butterfly|蝴蝶|ใช้เท้ารับรสได้|Tastes with its feet|用脚来尝味道
คางคก|Toad|蟾蜍|มีต่อมพิษหลังตา ดูได้แต่อย่าจับ|Has poison glands behind its eyes, so look but do not touch|眼后有毒腺，可以看但别摸
ค้างคาว|Bat|蝙蝠|กินแมลงและช่วยผสมเกสร|Eats insects and helps pollinate plants|吃昆虫，也帮植物传粉
แมววิเชียรมาศ|Siamese cat|暹罗猫|แต้มสีเข้มเกิดตรงส่วนที่อุณหภูมิต่ำกว่า|Its dark points form where the body is cooler|深色重点色长在体温较低的部位
งูเหลือม|Reticulated python|网纹蟒|เจอตัวจริงให้ถอยห่างและโทร 199|If you meet a real one, back away and call 199|遇到真的请后退并拨打 199
นกเค้าแมว|Owl|猫头鹰|หันหัวได้ราว 270 องศา|Can turn its head about 270 degrees|头能转动约 270 度
หิ่งห้อย|Firefly|萤火虫|พบในที่ที่น้ำสะอาดและมืดพอ|Lives where the water is clean and nights are dark|生活在水质干净、夜晚够黑的地方
แมวสามสีตัวผู้|Male calico cat|公三花猫|แมวสามสีที่เป็นตัวผู้พบได้น้อยมาก|A male calico is extremely rare|公的三花猫极为罕见
น้องออมสิน|Omsin|Omsin|เซเลบแห่งรั้วนนทรี เจอได้เฉพาะใน ม.เกษตร|A campus celebrity, found only at Kasetsart University|校园明星，只在农业大学出现
น้องแอ้น|Aen|Aen
น้องเนีย|Nia|Nia
น้องคิ้วท์|Cute|Cute
ฟลามิงโก|Flamingo|火烈鸟|สีชมพูมาจากอาหารที่กิน|Its pink colour comes from its food|粉色来自它吃的食物
คาปิบารา|Capybara|水豚|สัตว์ฟันแทะที่ตัวใหญ่ที่สุดในโลก|The largest rodent in the world|世界上最大的啮齿动物
เมียร์แคต|Meerkat|狐獴|ผลัดกันยืนยามให้ฝูง|Takes turns standing guard for the group|会轮流为群体站岗
ม้าลาย|Zebra|斑马|ลายของแต่ละตัวไม่ซ้ำกัน|No two zebras have the same stripes|每只斑马的条纹都不一样
เพนกวิน|Penguin|企鹅|เพนกวินว่ายน้ำเก่งแต่บินไม่ได้|A superb swimmer that cannot fly|很会游泳，但不会飞
ชะนีมือขาว|White-handed gibbon|白掌长臂猿|ชะนีคู่ผัวเมียร้องเพลงโต้ตอบกัน|Mated pairs sing duets|配偶之间会对唱
ยีราฟ|Giraffe|长颈鹿|ลิ้นยาวได้ราวครึ่งเมตร|Its tongue can reach about half a metre|舌头可长约半米
ลีเมอร์|Lemur|狐猴|ในธรรมชาติพบเฉพาะที่มาดากัสการ์|Found in the wild only in Madagascar|野外只生活在马达加斯加
หมีควาย|Asiatic black bear|亚洲黑熊|มีขนรูปตัววีสีครีมที่อก|Has a cream V-shaped patch on its chest|胸前有奶油色的 V 形毛
แรดขาว|White rhino|白犀牛|นอของแรดเป็นเคราตินแบบเดียวกับเล็บ|Its horn is keratin, like your fingernails|犀牛角是角蛋白，和指甲一样
ช้างไทย|Thai elephant|泰国象|งวงช้างไม่มีกระดูกเลย|An elephant's trunk has no bones at all|象鼻里没有一根骨头
เสือโคร่งอินโดจีน|Indochinese tiger|印支虎|เสือไทยที่เหลือในป่ามีไม่มาก|Few remain in the wild in Thailand|泰国野外剩下的已经不多
สิงโตขาว|White lion|白狮|ขนสีขาวมาจากยีนด้อย ไม่ใช่เผือก|Its white coat comes from a recessive gene, not albinism|白毛来自隐性基因，并不是白化病
ค่างห้าสี|Red-shanked douc|红腿白臀叶猴|ลิงที่ได้ชื่อว่าสีสวยที่สุดชนิดหนึ่งของโลก|Often called one of the most colourful monkeys in the world|被称为世界上最美的猴子之一
นกกาบบัว|Painted stork|彩鹳|ปลายปีกเป็นสีชมพูคล้ายกลีบบัว|Pink wing feathers look like lotus petals|翅膀末端的粉色像荷花瓣
นกกระตั้ว|Cockatoo|凤头鹦鹉|ตั้งหงอนเพื่อบอกอารมณ์|Raises its crest to show its mood|竖起冠羽来表达情绪
กระทิง|Gaur|印度野牛|ขาสี่ข้างเหมือนใส่ถุงเท้าขาว|All four legs look like they wear white socks|四条腿像穿了白袜子
วอมแบต|Wombat|袋熊|อึเป็นก้อนสี่เหลี่ยม|Its droppings are cube-shaped|便便是方块形的
จิงโจ้แดง|Red kangaroo|红袋鼠|จิงโจ้แดงเป็นสัตว์มีกระเป๋าหน้าท้องที่ใหญ่ที่สุด|The largest living marsupial|现存最大的有袋动物
โคอาลา|Koala|考拉|โคอาลานอนได้ราว 20 ชั่วโมงต่อวัน|Can sleep around 20 hours a day|一天能睡约 20 小时
นกแคสโซวารี|Cassowary|鹤鸵|พ่อนกเป็นฝ่ายกกไข่และเลี้ยงลูก|The father hatches the eggs and raises the chicks|由雄鸟孵蛋和带小鸟
จระเข้น้ำเค็ม|Saltwater crocodile|湾鳄|สัตว์เลื้อยคลานที่ใหญ่ที่สุดในโลก|The largest reptile in the world|世界上最大的爬行动物
แพนด้าแดง|Red panda|小熊猫|ไม่ได้เป็นญาติใกล้ชิดกับแพนด้ายักษ์|Not a close relative of the giant panda|和大熊猫并不是近亲
ชิมแปนซี|Chimpanzee|黑猩猩|ใช้กิ่งไม้ล้วงปลวกมากินได้|Fishes for termites with a twig|会用树枝钓白蚁吃
อุรังอุตัง|Orangutan|红毛猩猩|ทำที่นอนใหม่บนต้นไม้เกือบทุกคืน|Builds a new treetop nest almost every night|几乎每晚都在树上搭新窝
ฮิปโปแคระ|Pygmy hippo|倭河马|ตัวเล็กกว่าฮิปโปธรรมดามากและชอบอยู่ลำพัง|Much smaller than a common hippo and likes to be alone|比普通河马小得多，喜欢独处
หมวกสาน|Straw hat|草帽|หมวกเดินป่า|Ranger hat|护林员帽
มงกุฎดอกไม้|Flower crown|花环|มงกุฎทอง|Gold crown|金冠
แว่นดำ|Sunglasses|墨镜|โบว์ชมพู|Pink bow|粉色蝴蝶结|ผ้าขาวม้า|Checked scarf|格纹围巾
ทั่วไป|Common|普通|ไม่ธรรมดา|Uncommon|少见|หายาก|Rare|稀有|ซิกเนเจอร์|Signature|招牌
แมว|Cat|猫|หมา|Dog|狗|นก|Bird|鸟|ม้า|Horse|马|แกะ|Sheep|羊|วัว|Cow|牛|ช้าง|Elephant|大象|หมี|Bear|熊|ฮิปโป|Hippo|河马|เสือ|Tiger|老虎|สิงโต|Lion|狮子|กวาง|Deer|鹿|กระต่าย|Rabbit|兔子|สัตว์อื่น|Another animal|其他动物
ส่วนลด 15% ร้านค้าโซนชมพู|15% off at Pink Zone shops|粉色区商店 85 折|ใช้ได้วันที่แลก เฉพาะร้านในโซนสีชมพู|Valid on the day, only at shops in the Pink Zone|兑换当天有效，仅限粉色区商店
เครื่องดื่มฟรี 1 แก้ว|One free drink|免费饮料 1 杯|รับที่ร้านในโซนสีชมพู|Collect at a Pink Zone shop|在粉色区商店领取
เข็มกลัดสัตว์ที่คุณจับได้|A pin of an animal you caught|你抓到的动物徽章|รับที่ร้านของที่ระลึก|Collect at the souvenir shop|在纪念品店领取
ส่วนลดค่าเข้า 20% ครั้งถัดไป|20% off your next entry ticket|下次门票 8 折|ใช้ได้ภายใน 90 วัน|Valid for 90 days|90 天内有效
เซเลบ ม.เกษตร|KU celebrities|农大明星|นอกเขาเขียว|Outside the zoo|动物园外|โซนสีเขียว|Green Zone|绿色区|โซนสีชมพู|Pink Zone|粉色区
ลานเพนกวิน|Penguin parade|企鹅广场|ชะนีและค่าง|Gibbons and langurs|长臂猿与叶猴|ศูนย์การเรียนรู้ช้าง|Elephant learning centre|大象学习中心|ฮิปโปและคาปิบารา|Hippo and capybara|河马与水豚|หมูเด้ง (ฮิปโปแคระ)|Moo Deng (pygmy hippo)|Moo Deng（倭河马）|สวนละมั่ง|Eld's deer park|坡鹿园|กรงนกใหญ่|Walk-in aviary|大鸟园|ไฮยีนา|Hyena|鬣狗|สมเสร็จ โซนเขียว|Tapir, Green Zone|貘（绿色区）|หมูชาซู (ฮิปโปแคระ)|Suzy (pygmy hippo)|Suzy（倭河马）|โซนออสเตรเลีย|Australian zone|澳洲区|หุบเสือป่า|Tiger Valley|虎谷|ร้านของที่ระลึกหุบเสือป่า|Tiger Valley gift shop|虎谷纪念品店|สมเสร็จ โซนชมพู|Tapir, Pink Zone|貘（粉色区）|ทางเข้าหลัก|Main entrance|主入口
คณะประมง|Faculty of Fisheries|水产学院|พิพิธภัณฑ์สัตว์น้ำบางเขน|Bangkhen Aquarium|邦肯水族馆|คณะบริหารธุรกิจ|Faculty of Business Administration|工商管理学院|หอประวัติฯ|KU History Hall|校史馆|คณะวิศวกรรมศาสตร์|Faculty of Engineering|工程学院|สำนักบริการคอมพิวเตอร์|Office of Computer Services|计算机服务中心|อาคารเทพศาสตร์สถิตย์|Thep Satsathit Building|Thep Satsathit 楼|อาคารกิจกรรมนิสิต|Student Activities Building|学生活动楼|สนามอินทรีย์จันทรสถิตย์|Insee Chantarasatit Stadium|Insee Chantarasatit 体育场|สถานพยาบาล|Infirmary|校医院|อาคารจักรพันธ์เพ็ญศิริ|Chakrabandhu Pensiri Building|Chakrabandhu Pensiri 楼|สระจุฬาภรณวลัยลักษณ์|Chulabhorn Walailak Pool|朱拉蓬游泳池|สำนักกีฬา|Sports Office|体育中心|ศูนย์เรียนรวม 4|Lecture Centre 4|公共教学楼 4|ศูนย์เรียนรวม 2|Lecture Centre 2|公共教学楼 2|ศูนย์เรียนรวม 3|Lecture Centre 3|公共教学楼 3|อาคารระพีสาคริก|Rapee Sagarik Building|Rapee Sagarik 楼|ร้านสหกรณ์ มก.|KU Co-op store|农大合作社商店|สวน 60 ปี|60th Anniversary Garden|60 周年花园|โรงอาหารกลาง 1|Central Canteen 1|中央食堂 1|ลานกิจกรรมนิสิต|Student activity plaza|学生活动广场|คณะมนุษยศาสตร์|Faculty of Humanities|人文学院|สวนวรุณาวัน|Warunawan Garden|Warunawan 花园
เขาเขียว|Khao Kheow|考绿|ม.เกษตร|Kasetsart Univ.|农业大学
แนวคิดของเกม|About the game|游戏理念
ส่องสัตว์จริง ได้ฝาแฝดพิกเซลกลับบ้าน|Spot real animals, take home their pixel twins|发现真动物，带走像素双胞胎
เกมเป็นตัวหลัก|The game comes first|以游戏为主|ชี้กล้องไปที่สัตว์จริง กดครั้งเดียวได้สติกเกอร์กับตัวพิกเซล และตามจับตัวพิกเซลอีก 50 ชนิดรอบตัว|Point the camera at a real animal and one press gives a sticker and a pixel twin. Another 50 pixel creatures roam around you|镜头对准真动物，按一下就得到贴纸和像素双胞胎。身边还有 50 种像素动物可抓
แผนที่ช่วยให้หลงสนุก|The map makes getting lost fun|地图让迷路变有趣|จัดทริปตามคนที่มาด้วย เลือกได้ว่าจะไปทางตรงหรือชวนหลง ออกนอกทางก็ได้แต้มเพิ่ม|Plans a trip around who you came with. Go direct or take the detour, and wandering off the route earns extra points|按同行的人安排行程，可走直达路线或“绕路”路线，走偏了还能多拿积分
เส้นทางจริง|Real paths|真实路线|คำนวณบนถนนและทางเดินในสวนจาก OpenStreetMap พร้อมรอบแสดงจากเว็บทางการ|Routed on the zoo's roads and footpaths from OpenStreetMap, with show times from the official site|按 OpenStreetMap 的园内道路计算，并附官网表演时间
ใช้ตอนไม่มีเน็ต|Works offline|离线可用|เก็บเกม แผนที่ และตัวช่วยหาสัตว์ไว้ในเครื่องได้|Keeps the game, the map and the animal finder on your phone|游戏、地图和动物识别都能存到手机里
คนไปถึงโซนชมพู|Brings people to the Pink Zone|把人带到粉色区|ทางชวนหลงพาไปโซนชมพูก่อน แต้มคูณ 2 และคูปองใช้ได้ที่ร้านในโซนนั้น|The detour favours the Pink Zone, where points double and coupons are redeemed|绕路优先去粉色区，那里积分翻倍，优惠券也在那里使用
เล่นได้นอกสวน|Playable outside the zoo|园外也能玩|มีสัตว์ 20 ชนิดที่เจอเฉพาะนอกสวน และเซเลบ 4 ตัวใน ม.เกษตร ส่วนซิกเนเจอร์ของสวนมีเฉพาะในเขาเขียว|20 creatures appear only outside the zoo and 4 celebrities only at Kasetsart University. The zoo's signatures appear only at Khao Kheow|20 种只在园外出现，4 位明星只在农业大学出现，动物园招牌动物只在考绿出现
จำลองว่าอยู่เขาเขียว ไม่ได้แต้มจริง แตะเพื่อออก|Pretending to be at Khao Kheow. No real points. Tap to leave|正在模拟考绿动物园，不计真实积分，点击退出
แต้มจริง|Real points|真实积分|แต้มจำลอง|Demo points|模拟积分|แต้มซ้อม|Practice points|练习积分
เปิดกล้องไม่ได้|The camera did not open|无法打开相机|ลองเปิดกล้องอีกครั้ง|Try the camera again|再试一次|เลือกรูป|Pick a photo|选择照片|กดชัตเตอร์|Shutter|快门|บันทึกสัตว์จริง|Save real animal|保存真动物
แผนที่พิกเซลรอบตัวคุณ แตะตัวที่อยู่ใกล้เพื่อเปิดกล้อง|Pixel map around you. Tap a nearby creature to open the camera|你周围的像素地图，点击附近的动物打开相机
ยังไม่รู้ตำแหน่งของคุณ|We do not know where you are yet|还不知道你的位置|เปิดตำแหน่งเพื่อให้ตัวละครเดินตามคุณ|Turn on location so your character walks with you|打开定位，角色就会跟着你走|เปิดตำแหน่ง|Turn on location|打开定位
เช็กอินที่นี่|Check in here|在此签到|จำลองเขาเขียว|Try the zoo|模拟动物园|จำลอง ม.เกษตร|Try the campus|模拟校园|แผนที่จาก © OpenStreetMap|Map © OpenStreetMap|地图 © OpenStreetMap
แผนที่|Map|地图|กระเป๋า|Bag|背包|กล้อง|Camera|相机|รางวัล|Rewards|奖励|ทริป|Trip|行程|โหมดซ้อม|Practice|练习|สะสม|Collection|收藏|แต่งตัว|Dress up|装扮
ชี้กล้องไปที่สัตว์จริง แล้วเก็บเป็นสติกเกอร์กับตัวพิกเซล|Point the camera at a real animal and keep it as a sticker and a pixel twin|把镜头对准真动物，收成贴纸和像素双胞胎
เปิดกล้องเล่นจริง|Play with the camera|打开相机开始玩|ดูตัวอย่างทริปในสวน|See a sample zoo trip|看园内行程示例|เล่นแบบไม่เปิดกล้อง (ไม่ได้แต้ม)|Play without the camera (no points)|不开相机玩（无积分）
ภาพจากกล้องและตำแหน่งประมวลผลในเครื่องนี้ ไม่ได้ส่งออกไปไหน ห้ามใช้แฟลชหรือปีนรั้วเพื่อถ่ายสัตว์|Camera images and location are processed on this device and never sent anywhere. Never use a flash or climb a fence to photograph an animal|相机画面和位置只在本机处理，不会外传。拍动物时请勿使用闪光灯或翻越围栏
เบราว์เซอร์นี้ไม่มีระบบตำแหน่ง แต่กล้องยังใช้ได้|This browser has no location service, but the camera still works|此浏览器没有定位功能，但相机仍可使用|คุณยังไม่ได้อนุญาตตำแหน่ง เปิดได้ที่การตั้งค่าเว็บไซต์ของเบราว์เซอร์|Location is not allowed yet. Turn it on in your browser's site settings|尚未允许定位，可在浏览器的网站设置中打开|หาตำแหน่งไม่เจอ ลองออกไปที่โล่งแล้วกดอีกครั้ง|Could not find your location. Step into the open and try again|找不到位置，请到空旷处再试
หน้านี้ต้องเปิดผ่าน https หรือ localhost กล้องจึงจะทำงาน ระหว่างนี้เลือกรูปจากเครื่องได้|The camera needs https or localhost. You can pick a photo instead|相机需要 https 或 localhost，现在可以先从手机选照片|ยังไม่ได้อนุญาตกล้อง เปิดได้ที่การตั้งค่าเว็บไซต์ของเบราว์เซอร์ หรือเลือกรูปจากเครื่องแทน|The camera is not allowed yet. Turn it on in your browser's site settings, or pick a photo|尚未允许使用相机，可在浏览器的网站设置中打开，或从手机选照片|ไม่พบกล้องในเครื่องนี้ เลือกรูปจากเครื่องแทนได้|No camera found. You can pick a photo instead|没有找到相机，可以从手机选照片|กล้องอาจถูกแอปอื่นใช้อยู่ ปิดแอปนั้นแล้วลองใหม่|Another app may be using the camera. Close it and try again|相机可能被其他应用占用，请关闭后重试
มีตัวพิกเซลอยู่ใกล้ๆ ลากจอเพื่อมองหา|A pixel creature is close. Drag the screen to look around|附近有像素动物，拖动屏幕找找看|เล็งตัวพิกเซลให้อยู่กลางกรอบ|Line up the pixel creature inside the frame|把像素动物对准取景框|คนเก็บไม่ได้ ลองหาสัตว์|People cannot be collected. Find an animal|不能收集人，去找动物吧|โหลดตัวช่วยหาสัตว์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่|The animal finder did not load. Check your connection and reopen the page|动物识别加载失败，请检查网络后重新打开|ชี้กล้องไปที่สัตว์|Point the camera at an animal|把镜头对准动物
กล้องยังไม่เปิด เลือกรูปจากเครื่องแทนได้|The camera is off. You can pick a photo instead|相机未打开，可以从手机选照片|ยังไม่เห็นสัตว์ในภาพ ถ้ามีจริงกด “บันทึกสัตว์จริง”|No animal seen. If there is one, press “Save real animal”|画面里没看到动物。如果确实有，请按“保存真动物”|ตาวิเศษยังไม่พร้อม รอสักครู่|The magic eye is not ready yet. One moment|魔法眼还没准备好，请稍等
ตัวนี้แอปยังตรวจเองไม่ได้ เก็บเป็นสติกเกอร์ได้แต่ยังไม่ได้แต้ม|The app cannot check this one by itself. Keep it as a sticker, without points|应用还不能自动确认，可以存为贴纸，但没有积分|รูปจากเครื่องไม่ได้แต้ม เพราะตรวจไม่ได้ว่าเจอตัวจริงวันนี้|Saved photos earn no points, because we cannot tell if you met the animal today|相册照片没有积分，因为无法确认你今天真的遇到了它|เปิดรูปนี้ไม่ได้ ลองไฟล์ JPG หรือ PNG|This photo did not open. Try a JPG or PNG|打不开这张照片，请试试 JPG 或 PNG|ตัดภาพไม่สำเร็จ ลองถ่ายอีกครั้ง|The cut-out failed. Take the photo again|抠图失败，请再拍一次
ได้สติกเกอร์แล้ว|You got a sticker|得到贴纸了|ตั้งชื่อ|Give it a name|起个名字|เช่น ส้มจี๊ด|e.g. Marmalade|例如：小橘|เป็นตัวอะไร|What is it?|这是什么动物|เก็บเข้ากระเป๋า|Put in the bag|放进背包|ถ่ายใหม่|Retake|重拍|สติกเกอร์|Sticker|贴纸|ที่เก็บในเครื่องเต็ม ลบสติกเกอร์เก่าก่อน|Storage is full. Delete an old sticker first|存储已满，请先删除旧贴纸
ของใหม่ ไปแต่งตัวได้ในกระเป๋า|New item. Try it on in your bag|新物品，可在背包里装扮|มีอยู่แล้ว เปลี่ยนเป็นแต้ม|You already have it, so it became points|已经有了，换成积分|เล่นต่อ|Keep playing|继续玩|ทำการ์ดแชร์|Make a share card|制作分享卡|บันทึกการ์ดลงเครื่องแล้ว|Card saved to your device|卡片已保存到本机
ของในโหมดจำลองจะหายเมื่อออก|Items from the demo disappear when you leave|模拟模式中的物品退出后会消失|สัตว์จริงที่คุณเจอ|Real animals you met|你遇到的真动物|ยังไม่มีสัตว์จริงในกระเป๋า|No real animals in your bag yet|背包里还没有真动物|เปิดกล้องหาตัวแรก|Open the camera and find the first|打开相机找第一只|ยังไม่เจอ|Not found yet|还没遇到|ยังไม่ได้แต้ม|no points|无积分
กำลังเดินด้วยกัน|Walking with you|正在同行|พาเดินไปด้วย|Take it for a walk|带它一起走|ลบ|Delete|删除|ปิด|Close|关闭|แตะอีกครั้งเพื่อลบถาวร|Tap again to delete for good|再点一次永久删除
พิกเซลโซนชมพูครบ 6 ชนิด|6 kinds of Pink Zone pixels|集齐粉色区 6 种像素动物|รับของว่างฟรีที่ร้านในโซน|A free snack at a shop in the zone|在区内商店免费领取小吃|พิกเซลในเขาเขียวครบ 12 ชนิด|12 kinds of zoo pixels|集齐动物园 12 种像素动物|รับตุ๊กตารุ่นพิเศษ|A special-edition plush|领取特别版玩偶|แต้มจำลอง แลกไม่ได้|Demo points cannot be spent|模拟积分不能兑换|แต้มจริงของคุณ|Your real points|你的真实积分|คูปองของฉัน|My coupons|我的优惠券|ตัวอย่าง ยังใช้ที่ร้านไม่ได้|Sample. Shops do not accept it yet|示例，商店暂不接受|แลกด้วยแต้ม|Spend points|积分兑换|สะสมครบชุด|Complete a set|集齐一套|รับแล้ว|Claimed|已领取|รับรางวัล|Claim|领取|ของรางวัลเป็นตัวอย่างสำหรับเสนอไอเดีย|Rewards are examples for this proposal|奖励仅为提案示例|ได้คูปองแล้ว|Coupon added|已获得优惠券
เปิดตำแหน่งก่อนจึงเช็กอินได้|Turn on location to check in|请先打开定位再签到|เดินไปที่ป้ายชื่อถัดไปเพื่อเช็กอิน|Walk to the next named place to check in|走到下一个地名处签到|วันนี้เช็กอินแถวนี้แล้ว เดินไปอีกสัก 200 เมตร|You already checked in around here today. Walk another 200 metres|今天已在附近签到，再走约 200 米吧|กลับมาเล่นจริงแล้ว|Back to the real game|已回到真实游戏
โซนชมพู|Pink Zone|粉色区|โซนเขียว|Green Zone|绿色区|ตามหาเซเลบ|Find celebrities|寻找明星|ตำแหน่ง|Location|定位|ยังไม่เปิด|Off|未打开
แนวคิดของโปรเจกต์|About the project|项目理念|เกมสะสมสัตว์ที่ทำให้การเดินหลงในเขาเขียวเป็นเรื่องสนุก ยิ่งเดินออกนอกทางหลัก ยิ่งเจอตัวหายาก|An animal-collecting game that makes getting lost at Khao Kheow fun. The further you stray from the main path, the more you find|让在考绿动物园迷路变有趣的动物收集游戏。离主路越远，发现越多
ไปในเขาเขียว|Go into the zoo|进入动物园|ไปนอกเขาเขียว|Go outside the zoo|去动物园外|เริ่มใหม่|Start over|重新开始|กลับไปเล่น|Back to the game|返回游戏|เกมพาคนไปทำอะไร|What the game gets people to do|游戏让人做什么
อยากมา|Visit|想来|นอกเขาเขียวมีแต่สัตว์ทั่วไปกับของแต่งตัว ตัวซิกเนเจอร์มีเฉพาะในสวนสัตว์|Outside there are city animals and accessories. The zoo's own animals appear only inside|园外只有城市动物和装扮物品，动物园的动物只在园内出现|อยากอยู่นาน|Stay longer|想多待|ทุก 1 ชั่วโมงในสวน แต้มเพิ่มอีก 0.2 เท่า สูงสุด 2 เท่า|Every hour inside adds 0.2 to the points multiplier, up to x2|在园内每满 1 小时，积分倍数加 0.2，最高 2 倍|อยากเดินหลง|Wander|想迷路|เมฆบังแผนที่ไว้ เปิดพื้นที่ใหม่ครบทุก 10% ได้โบนัส 50 แต้ม|Clouds hide the map. Every 10% you uncover gives 50 bonus points|地图被云遮住，每探索 10% 奖励 50 积分|เข้าโซนชมพู|Enter the Pink Zone|走进粉色区|แต้มทุกอย่างในโซนชมพูคูณ 2 และคูปองร้านค้าใช้ได้เฉพาะโซนนี้|All points double in the Pink Zone, and shop coupons work only there|粉色区所有积分翻倍，商店优惠券也只在这里使用|อยากกลับมาอีก|Come back|想再来|แต้มแลกส่วนลดค่าเข้าครั้งถัดไป และคอลเลกชันที่ยังไม่ครบ|Points buy a discount on the next visit, and the collection is still incomplete|积分可换下次门票折扣，收藏也还没集齐
ฟีเจอร์แผนที่อยู่ตรงไหน|Where the map features are|地图功能在哪里|เส้นทางและทริป|Routes and trips|路线与行程|อยู่ในหน้าทริปของโหมดหลัก จัดตามคนที่มาด้วย มีทางตรงและทางชวนหลง|On the Trip page of the main game. Plans around your group, with a direct route and a detour|在主游戏的“行程”页，按同行者安排，有直达和绕路两种路线|ติดตามตำแหน่ง|Position tracking|位置跟踪|ใช้หาสัตว์และเช็กอิน ตัวอย่างนี้แตะแผนที่แทนการเดินจริง|Used to find animals and check in. Here you tap the map instead of walking|用来找动物和签到。此模式点击地图代替真实行走|Check point|Checkpoints|签到点|กลายเป็นจุดเช็กอินเก็บแต้ม|Places to check in and earn points|变成可拿积分的签到点|ออฟไลน์และภาษา|Offline and languages|离线与语言|เก็บเกมกับแผนที่ไว้ในเครื่อง และเลือกไทย อังกฤษ หรือจีนได้|Keep the game and map on your phone, in Thai, English or Chinese|游戏和地图可存到手机，支持泰文、英文和中文|เปิดหน้าทริป|Open the Trip page|打开行程页
ต้นแบบสำหรับเสนอไอเดีย ผังวาดใหม่โดยอ้างอิงแผนที่ทางการของสวนสัตว์ ระยะทางจึงไม่ตรงสัดส่วนจริง แต้มและของรางวัลเป็นตัวอย่าง ยังไม่ใช่ข้อตกลงกับสวนสัตว์|A prototype for a proposal. The layout is redrawn from the official zoo map, so distances are not to scale. Points and rewards are examples, not an agreement with the zoo|提案原型。布局参考官方地图重新绘制，距离不按比例。积分和奖励为示例，并非与动物园的协议
แผนที่ แตะเพื่อเดิน หรือใช้ปุ่มลูกศร|Map. Tap to walk, or use the arrow keys|地图，点击行走或使用方向键|แนวคิดและตัวเลือกเดโม|About and demo options|理念与演示选项|โหมดซ้อม ไม่ได้แต้มจริง|Practice mode, no real points|练习模式，无真实积分|พาหลง|Get me lost|带我迷路|พากลับ|Take me back|带我回去|ออก|Leave|离开|โฟกัส|Focus|对焦|ฟิล์ม|Film|胶片|ไปโหมดกล้องจริง|Go to the real camera|去真实相机模式
ตลาดเช้า|Morning market|早市|ป้ายรถเมล์|Bus stop|公交站|สวนริมน้ำ|Riverside park|水边公园|ประตูทางเข้า|Entrance gate|入口大门|ศูนย์อาหาร|Food centre|美食中心|เกาะลีเมอร์|Lemur island|狐猴岛|บ่อหมี|Bear pit|熊区|ทุ่งแอฟริกา|African savanna|非洲草原|ดงสิงโต|Lion grove|狮子区|ป่าเอเชีย|Asian forest|亚洲森林|ร้านค้าโซนชมพู|Pink Zone shops|粉色区商店|บ้านฮิปโปแคระ|Pygmy hippo house|倭河马之家|บ้านอุรังอุตัง|Orangutan house|红毛猩猩之家|พาเหรดนกกาบบัว|Painted stork parade|彩鹳表演
คุณหลงมาครบทุกมุมแล้ว|You have wandered into every corner|每个角落你都迷路过了|พาไปหลงในโซนสีชมพู|Off to get lost in the Pink Zone|带你去粉色区迷路|พาไปที่ที่ยังไม่เคยไป|Off to somewhere new|带你去没去过的地方|อยู่ที่จุดเริ่มแล้ว|You are already at the start|已经在起点|เริ่มเกมใหม่แล้ว|New game started|新游戏已开始|คอลเลกชันซ้อม|Practice collection|练习收藏|ของแต่งตัว|Accessories|装扮物品|แต้มซ้อมแลกของไม่ได้ ออกไปจับด้วยกล้องจริงเพื่อเก็บแต้มจริง|Practice points cannot be spent. Use the real camera to earn real points|练习积分不能兑换，用真实相机去赚真实积分|เปิดกล้องจริง|Open the real camera|打开真实相机|ของที่แลกได้ด้วยแต้มจริง|What real points can buy|真实积分可兑换的奖励|กดชัตเตอร์ตอนสัตว์อยู่กลางกรอบ|Press the shutter when the animal is in the frame|动物在取景框中间时按快门|ชัดเป๊ะ โฟกัส +2|Perfect, focus +2|非常清晰，对焦 +2|เข้าเฟรม โฟกัส +1|In frame, focus +1|入框，对焦 +1|หลุดเฟรม|Missed|没拍到|เดินต่อ|Keep walking|继续走|แต่งตัวให้|Dress it up|给它装扮|โซนชมพู x2|Pink Zone x2|粉色区 x2|ตัวซ้ำ x0.3|repeat x0.3|重复 x0.3|โซนสีชมพู แต้มคูณ 2|Pink Zone, points x2|粉色区，积分翻倍
`.trim().split('\n').flatMap(l=>{const c=l.split('|'),o=[];for(let i=0;i<c.length;i+=3)o.push([c[i],[c[i+1],c[i+2]]]);return o}));
/* รูปแบบที่มีตัวเลขหรือชื่ออยู่ข้างใน: $1 คือส่วนที่จับได้ และถูกแปลต่อให้ */
const PAT=[
 [/^\+?([\d,]+) แต้ม$/,(m,a)=>L('',`${m[0]=='+'?'+':''}${a} points`,`${m[0]=='+'?'+':''}${a} 积分`)],
 [/^กำลังเตรียมตาวิเศษ (\d+)%$/,'Waking the magic eye $1%','正在准备魔法眼 $1%'],
 [/^เจอ(.+)แล้ว กดชัตเตอร์$/,'$1 found. Press the shutter','发现$1，请按快门'],
 [/^(ตัวพิกเซล|ของแต่งตัว)อยู่ในกรอบ กดเลย(.*)$/,(m,a,b)=>L('',(a=='ตัวพิกเซล'?'Creature':'Item')+' in frame. Press now'+b,(a=='ตัวพิกเซล'?'像素动物':'装扮物品')+'在框内，快按'+b)],
 [/^มีตัวพิกเซลอยู่ทาง(ซ้าย|ขวา) หันไปหา$/,(m,a)=>L('','A pixel creature is on your '+(a=='ซ้าย'?'left':'right')+'. Turn to it',(a=='ซ้าย'?'左':'右')+'边有像素动物，转过去看看')],
 [/^โดนแล้ว อีก (\d+) ครั้ง$/,'Got it. $1 more','拍到了，还差 $1 次'],
 [/^วันนี้ได้แต้มจากสัตว์จริงครบ (\d+) ตัวแล้ว$/,'You already earned points from $1 real animals today','今天已从 $1 只真动物获得积分'],
 [/^(ชนิดใหม่|เคยเจอชนิดนี้แล้ว) (\d+)$/,(m,a,b)=>L('',(a=='ชนิดใหม่'?'new kind ':'seen before ')+b,(a=='ชนิดใหม่'?'新种类 ':'以前见过 ')+b)],
 [/^ในเขาเขียว x2$/,'at Khao Kheow x2','在考绿 x2'],[/^อยู่นาน x([\d.]+)$/,'long stay x$1','停留加成 x$1'],
 [/^ได้(.+)มาแล้ว$/,'You got: $1','你得到了：$1'],[/^เจอเซเลบตัวจริง โบนัส \+(\d+) แต้ม$/,'You met a real celebrity. Bonus +$1 points','遇到真明星了，奖励 +$1 积分'],
 [/^เดินเข้าไปใกล้อีกราว (\d+) เมตร$/,'Walk about $1 metres closer','再走近约 $1 米'],
 [/^เช็กอิน ?(.*?) ?แล้ว \+(\d+) แต้ม$/,(m,a,b)=>L('',`Checked in${a?' at '+tr(a):''} +${b} points`,`已签到${a?'：'+tr(a):''} +${b} 积分`)],
 [/^เช็กอิน (.+) \+(\d+) แต้ม$/,'Check in: $1 +$2 points','签到：$1 +$2 积分'],[/^เช็กอิน (.+)$/,'Check in: $1','签到：$1'],
 [/^จำลองว่าอยู่(.+) ไม่ได้แต้มจริง แตะเพื่อออก$/,'Pretending to be at $1. No real points. Tap to leave','正在模拟$1，不计真实积分，点击退出'],[/^จำลองอยู่(.+) แตะแผนที่เพื่อเดิน$/,'Now at $1. Tap the map to walk','现在在$1，点击地图行走'],
 [/^สัตว์จริง (\d+) ตัว พิกเซล (\d+) จาก (\d+) ชนิด$/,'$1 real animals, $2 of $3 pixel kinds','真动物 $1 只，像素动物 $2/$3 种'],[/^พิกเซล (.+)$/,'Pixels: $1','像素：$1'],[/^(.+) x(\d+)$/,'$1 x$2','$1 x$2'],
 [/^หลงไปแล้ว (\d+)%$/,'Explored $1%','已探索 $1%'],[/^(\d+:\d+) น\.$/,'$1','$1'],[/^เปิดแผนที่ครบ (\d+)% โบนัส \+(\d+) แต้ม$/,'$1% of the map uncovered. Bonus +$2 points','地图已探索 $1%，奖励 +$2 积分'],
 [/^เจอ(.+)ซ้ำ แลกเป็น \+(\d+) แต้ม$/,'Another $1, changed into +$2 points','重复的$1，换成 +$2 积分'],[/^ได้(.+) ไปแต่งตัวได้เลย \+(\d+) แต้ม$/,'You got: $1. Try it on. +$2 points','得到$1，可以装扮了 +$2 积分'],
 [/^ทางสั้นสุด (\d+) ช่วง$/,'Shortest way: $1 steps','最短路线：$1 步'],[/^ตัวในหน้านี้ไม่เข้ากระเป๋าจริง จับแล้ว (\d+) จาก (\d+) ชนิด$/,'These do not go into your real bag. Caught $1 of $2 kinds','这里的动物不会进入真实背包，已抓到 $1/$2 种'],
 [/^(.+)จะเดินไปกับคุณ$/,'$1 will walk with you','$1会和你一起走'],[/^(.+)เดินหนีไปแล้ว$/,'$1 walked away','$1走掉了'],[/^(ทั่วไป|ไม่ธรรมดา|หายาก|ซิกเนเจอร์) (\d+)$/,'$1 $2','$1 $2']];
const TH_RE=/[\u0e01-\u0e5b]/;
function tr(s){
 if(LANG=='th'||!TH_RE.test(s))return s;const i=LANG=='en'?0:1,t=s.trim();if(DICT[t])return s.replace(t,()=>DICT[t][i]);
 if(t.includes(', ')){const p=t.split(', ').map(tr);if(!p.some(q=>TH_RE.test(q)))return p.join(LANG=='zh'?'，':', ')}
 for(const[r,a,b]of PAT){const m=t.match(r);if(!m)continue;if(typeof a=='function')return a(...m);return(i?b:a).replace(/\$(\d)/g,(_,n)=>tr(m[n]||''))}
 return s}
if(LANG!='th'){
 document.documentElement.lang=LANG=='zh'?'zh-Hans':LANG;
 const AT=['aria-label','placeholder','alt','title'],text=n=>{const p=n.parentNode;if(!p||/^(SCRIPT|STYLE)$/.test(p.nodeName)||p.closest?.('[translate=no]'))return;const v=n.data;if(TH_RE.test(v)){const q=tr(v);if(q!=v)n.data=q}};
 const attrs=e=>{for(const a of AT){const v=e.getAttribute(a);if(v&&TH_RE.test(v)){const q=tr(v);if(q!=v)e.setAttribute(a,q)}}};
 const walk=n=>{if(n.nodeType==3)return text(n);if(n.nodeType!=1)return;attrs(n);const w=document.createTreeWalker(n,5);while(w.nextNode()){const c=w.currentNode;c.nodeType==3?text(c):attrs(c)}};
 new MutationObserver(l=>{for(const m of l){if(m.type=='characterData')text(m.target);else if(m.type=='attributes')attrs(m.target);else m.addedNodes.forEach(walk)}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT});
 walk(document.documentElement)}
/* แถบเลือกภาษา: <div data-lang></div> */
addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-lang]').forEach(d=>{d.translate=false;d.innerHTML=Object.entries(LANGS).map(([k,n])=>`<button lang="${k}" ${k==LANG?'aria-current="true"':''}>${n}</button>`).join('');d.querySelectorAll('button').forEach(b=>b.onclick=()=>setLang(b.lang))}));
