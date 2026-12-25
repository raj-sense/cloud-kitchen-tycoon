/* Every number the game runs on lives in this file.
   NUM is the part you can also edit inside the game (Numbers window). */
const NUM = {
  // ---- Food categories. This is where "mass market" and "premium" differ. ----
  // market   orders a well-known 4.2-star brand can get per day in an average city
  // growth   share of the remaining awareness gap closed per day (low = long growth)
  // priceSense  how hard demand falls when price is above what people expect
  // brandPow how much extra a loved brand can charge (0.6 = up to 60% more)
  // scaleMax biggest ingredient saving from buying in bulk
  // scaleAt  orders per day (all cities) at which that full saving is reached
  // buzz     how fast great reviews build brand love
  cuisines: {
    biryani:{market:230,growth:.034,priceSense:2.1,brandPow:.12,scaleMax:.26,scaleAt:320,buzz:.6},
    rolls:  {market:190,growth:.075,priceSense:2.2,brandPow:.10,scaleMax:.20,scaleAt:260,buzz:.7},
    bengali:{market:100,growth:.070,priceSense:1.6,brandPow:.22,scaleMax:.14,scaleAt:160,buzz:.9},
    chinese:{market:175,growth:.060,priceSense:1.8,brandPow:.15,scaleMax:.18,scaleAt:240,buzz:.7},
    momo:   {market:160,growth:.095,priceSense:2.0,brandPow:.12,scaleMax:.18,scaleAt:220,buzz:.8},
    south:  {market:165,growth:.070,priceSense:2.0,brandPow:.14,scaleMax:.20,scaleAt:240,buzz:.7},
    north:  {market:150,growth:.055,priceSense:1.6,brandPow:.20,scaleMax:.18,scaleAt:200,buzz:.8},
    pizza:  {market:120,growth:.080,priceSense:1.4,brandPow:.35,scaleMax:.14,scaleAt:180,buzz:1.0},
    burger: {market:46, growth:.150,priceSense:.80,brandPow:.65,scaleMax:.06,scaleAt:120,buzz:1.7},
    bowls:  {market:48, growth:.120,priceSense:.90,brandPow:.50,scaleMax:.08,scaleAt:110,buzz:1.4},
    dessert:{market:62, growth:.130,priceSense:1.0,brandPow:.55,scaleMax:.08,scaleAt:120,buzz:1.5}
  },
  // ---- Cities ----
  // demand  size of the delivery market   wealth  what people expect to pay (1 = average)
  // rent    rupees per day, smallest kitchen   wage  multiplier   traffic  ride-time multiplier
  // open    cost to open a kitchen here   compete  how crowded the apps are (slows growth)
  cities: {
    kolkata:  {demand:.95,wealth:.90,rent:1300,wage:.85,traffic:1.05,open:260000,compete:.95},
    bengaluru:{demand:1.25,wealth:1.20,rent:2600,wage:1.15,traffic:1.40,open:480000,compete:1.25},
    mumbai:   {demand:1.30,wealth:1.22,rent:3300,wage:1.18,traffic:1.25,open:560000,compete:1.25},
    delhi:    {demand:1.35,wealth:1.10,rent:2500,wage:1.05,traffic:1.20,open:470000,compete:1.20},
    hyderabad:{demand:1.15,wealth:1.05,rent:1900,wage:1.00,traffic:1.10,open:380000,compete:1.10},
    chennai:  {demand:1.05,wealth:.98,rent:1700,wage:.95,traffic:1.05,open:340000,compete:1.00},
    lucknow:  {demand:.75,wealth:.82,rent:950,wage:.75,traffic:.90,open:200000,compete:.75},
    pune:     {demand:.95,wealth:1.08,rent:1700,wage:1.00,traffic:1.00,open:330000,compete:.95},
    jaipur:{demand:0.8,wealth:0.95,rent:1200,wage:0.8,traffic:0.95,open:240000,compete:0.8},
    ahmedabad:{demand:1.05,wealth:0.98,rent:1700,wage:0.92,traffic:1.0,open:330000,compete:1.0},
    kochi:{demand:0.8,wealth:1.02,rent:1500,wage:1.05,traffic:1.05,open:310000,compete:0.85},
    chandigarh:{demand:0.62,wealth:1.42,rent:2300,wage:1.1,traffic:0.8,open:430000,compete:0.85},
    indore:{demand:0.85,wealth:0.86,rent:1000,wage:0.78,traffic:0.9,open:215000,compete:0.8},
    guwahati:{demand:0.7,wealth:0.92,rent:1100,wage:0.85,traffic:1.0,open:230000,compete:0.65},
    bhubaneswar:{demand:0.72,wealth:0.88,rent:1000,wage:0.72,traffic:0.88,open:210000,compete:0.68},
    varanasi:{demand:0.78,wealth:0.8,rent:850,wage:0.74,traffic:1.25,open:190000,compete:0.72}
  },
  // ---- Running costs ----
  costs: {
    wageCook:850, wageHelper:520, wagePacker:540, wageCleaner:460, wageMechanic:780, wageManager:1500, hubOpen:650000, hubDay:5500, hubSave:7, secondUnit:70, rivalPull:.42, buyoutBase:180000, buyoutSize:700000, undercut:30000,
    commissionKhabo:24, commissionJhatpot:18, exclusiveCut:6, ownRide:45, ownFee:3,
    packBasic:6, packSpill:13, packPremium:26,
    ads1:600, ads2:1800, ads3:4500, brand1:900, brand2:2800,
    powerUnit:9, interestDay:.05, tech:900
  },
  // ---- Service promise ----
  service: { lateAfter:45, lateStar:14, rideBase:12, demandAll:1.0, openHour:11, closeHour:23 }
};

const CUISINES = {
  biryani:{n:'Biryani',seg:'Mass market',col:'#d98a1f',d:'Everyone orders it and everyone sells it. Awareness builds slowly and margins are thin until you cook in volume.'},
  rolls:{n:'Rolls & street food',seg:'Mass market',col:'#c8452e',d:'Cheap, fast, craved at 9pm. Small tickets, so you need a lot of them.'},
  bengali:{n:'Bengali home meals',seg:'Regional',col:'#2f7d4f',d:'Loved in Kolkata, a niche elsewhere. Loyal regulars who notice bad fish.'},
  chinese:{n:'Tangra Chinese',seg:'Mass market',col:'#a5232b',d:'Chilli chicken travels well and sells in every city. Needs woks and cooks who keep up.'},
  momo:{n:'Momos',seg:'Mass market',col:'#5a78b8',d:'Low cost and quick to grow, with low prices to match.'},
  south:{n:'Dosa & idli',seg:'Mass market',col:'#4d8f3a',d:'Strong breakfast-for-lunch crowd in the south. Dosas hate long rides.'},
  north:{n:'North Indian curries',seg:'Mid market',col:'#b5541c',d:'Family orders with good ticket sizes. Tandoor and range must stay in step.'},
  pizza:{n:'Pizza',seg:'Mid market',col:'#cf3b3b',d:'High margin on flour and sauce, if you can afford the oven.'},
  burger:{n:'Gourmet burgers',seg:'Premium',col:'#7a3b22',d:'Costly to make and a small market. Build a brand people love and they will pay for it.'},
  bowls:{n:'Healthy bowls',seg:'Premium',col:'#5c9e52',d:'Office lunch crowd in rich cities. Freshness is the whole product.'},
  dessert:{n:'Desserts',seg:'Premium',col:'#b8578f',d:'Late-evening treat orders. Easy to cook, hard to become known for.'}
};
const CITIES = {
  kolkata:{n:'Kolkata',area:'Gariahat',x:78,y:46,style:'old',rain:.28,taste:{biryani:1.25,rolls:1.45,bengali:1.8,chinese:1.4,momo:1.25,south:.7,burger:.65,bowls:.55,dessert:1.4,north:.8},d:'Low rent, strong opinions about biryani, and it wants the potato.'},
  bengaluru:{n:'Bengaluru',area:'Koramangala',x:35,y:78,style:'new',rain:.22,taste:{south:1.4,biryani:1.2,burger:1.6,bowls:1.7,pizza:1.35,bengali:.55,rolls:.85,dessert:1.2},d:'Pays well and tries anything. The traffic decides your ratings.'},
  mumbai:{n:'Mumbai',area:'Andheri',x:20,y:59,style:'new',rain:.32,taste:{burger:1.4,bowls:1.4,pizza:1.3,chinese:1.2,rolls:1.15,bengali:.45,dessert:1.3},d:'Highest rent in the game and a very hungry night crowd.'},
  delhi:{n:'Delhi NCR',area:'Gurugram',x:36,y:24,style:'new',rain:.1,taste:{north:1.6,momo:1.6,rolls:1.15,burger:1.3,biryani:1.05,south:.75,bengali:.5,pizza:1.2},d:'The biggest market. Butter chicken and momos rule it.'},
  hyderabad:{n:'Hyderabad',area:'Gachibowli',x:44,y:65,style:'new',rain:.16,taste:{biryani:1.85,south:1.15,north:1.0,bengali:.4,burger:1.05,momo:.8},d:'Biryani capital. The prize is huge and so is the comparison.'},
  chennai:{n:'Chennai',area:'Adyar',x:55,y:86,style:'old',rain:.2,taste:{south:1.75,biryani:1.3,north:.75,momo:.7,rolls:.75,bengali:.35,burger:.85,dessert:1.05},d:'Steady, loyal, and exacting about idlis.'},
  lucknow:{n:'Lucknow',area:'Hazratganj',x:50,y:32,style:'old',rain:.12,taste:{biryani:1.55,north:1.5,rolls:1.2,momo:1.1,burger:.55,bowls:.4,bengali:.4,south:.6},d:'Cheap to run and quiet on the apps. Prices have to stay low.'},
  pune:{n:'Pune',area:'Baner',x:24,y:66,style:'new',rain:.2,taste:{burger:1.25,bowls:1.2,pizza:1.25,momo:1.1,south:1.0,bengali:.45,rolls:1.1},d:'Students and offices. Balanced on almost everything.'},
  jaipur:{n:'Jaipur',area:'C-Scheme',style:'old',rain:.08,taste:{north:1.6,dessert:1.55,rolls:1.05,pizza:1.05,biryani:.8,momo:.95,south:.9,bengali:.35,burger:.95},d:'Forts, weddings and a sweet tooth.'},
  ahmedabad:{n:'Ahmedabad',area:'Navrangpura',style:'new',rain:.14,taste:{pizza:1.6,dessert:1.45,south:1.2,north:1.15,bowls:1.0,burger:1.0,chinese:1.05,biryani:.6,bengali:.3,rolls:.85,momo:.9},d:'Knows the price of everything and will tell you.'},
  kochi:{n:'Kochi',area:'Kakkanad',style:'new',rain:.42,taste:{biryani:1.5,south:1.35,bengali:.8,burger:1.1,chinese:1.1,north:.75,momo:.75,bowls:1.05,rolls:.85,dessert:1.05},d:'IT parks, backwaters and more rain than anywhere else in the game.'},
  chandigarh:{n:'Chandigarh',area:'Sector 17',style:'new',rain:.12,taste:{north:1.7,burger:1.35,momo:1.3,pizza:1.25,dessert:1.2,biryani:.8,rolls:1.05,bengali:.3,south:.75,bowls:1.1},d:'Wide roads, big appetites and people happy to pay.'},
  indore:{n:'Indore',area:'Vijay Nagar',style:'old',rain:.14,taste:{dessert:1.5,chinese:1.35,pizza:1.2,momo:1.2,rolls:1.2,burger:1.1,north:1.2,south:.95,biryani:.7,bengali:.3},d:'A city that goes out to eat when others go to bed.'},
  guwahati:{n:'Guwahati',area:'Christian Basti',style:'old',rain:.34,taste:{momo:1.85,bengali:1.4,chinese:1.45,biryani:1.05,rolls:1.1,burger:.95,south:.6,north:.85,pizza:.95,bowls:.7},d:'Momos and fish by the Brahmaputra, far from the big suppliers.'},
  bhubaneswar:{n:'Bhubaneswar',area:'Saheed Nagar',style:'old',rain:.26,taste:{bengali:1.35,biryani:1.35,dessert:1.4,chinese:1.2,rolls:1.2,south:1.05,momo:1.05,north:.95,burger:.8,bowls:.65},d:'Sweets, seafood and cooks the whole country hires.'},
  varanasi:{n:'Varanasi',area:'Lanka',style:'old',rain:.14,taste:{north:1.45,dessert:1.6,south:1.15,chinese:1.05,momo:1.1,pizza:1.0,rolls:.9,biryani:.6,bengali:.8,burger:.7,bowls:.6},d:'Ghats, students and lanes a scooter can barely enter.'}
};

/* What makes each city play differently. t is shown to the player; the rest is read by sim.js.
   fest festival strength, late/early demand after 9.30 pm and before, we/wd weekend and weekday demand, meat share of meat demand kept,
   sens price sensitivity, disc how well discounts work, loyal rivals hurt less, picky biryani judged harder, rush evening ride time,
   skill added to applicants, far what ingredients cost, cut deliveries in the rain, fish price of fish, bulk extra chance of a party order */
const RULES={
  kolkata:{t:'Durga Puja brings 80% more orders for four days',fest:1.8},
  bengaluru:{t:'Rides take 30% longer from 6 to 9 pm',rush:1.3},
  mumbai:{t:'Orders jump 50% after 9.30 pm',late:1.5},
  delhi:{t:'Wedding and party orders come three times as often',bulk:.12},
  hyderabad:{t:'Biryani under 4 stars struggles to sell',picky:1},
  chennai:{t:'Loyal customers. Rivals take half as many orders',loyal:.5},
  lucknow:{t:'Prices matter 25% more here',sens:1.25},
  pune:{t:'Offices and hostels. Weekdays up 15%, weekends down 15%',wd:1.15,we:.85},
  jaipur:{t:'Tourist town. Weekends up 40%, weekdays down 15%',we:1.4,wd:.85},
  ahmedabad:{t:'Mostly vegetarian, and discounts work twice as well',meat:.45,disc:2},
  kochi:{t:'Heavy monsoon, but fish costs 40% less',fish:.6,heavy:.45},
  chandigarh:{t:'Fewer orders, much bigger bills'},
  indore:{t:'Night food city. Quiet by day, up 70% after 9.30 pm',late:1.7,early:.88},
  guwahati:{t:'Ingredients cost 12% more, and rain cuts deliveries by half',far:1.12,cut:.5,heavy:.35},
  bhubaneswar:{t:'The best cooks to hire, at the lowest wages',skill:14,heavy:.3},
  varanasi:{t:'Meat sells a third as well. Festivals double your orders',meat:.35,fest:2}
};
/* Areas you can open in. The first is where a city starts. */
const AREAS={kolkata:['Gariahat','Salt Lake','Park Street','New Town','Behala'],bengaluru:['Koramangala','Indiranagar','HSR Layout','Whitefield','Jayanagar'],mumbai:['Andheri','Bandra','Powai','Lower Parel','Thane'],delhi:['Gurugram','Saket','Noida','Rajouri Garden','Dwarka'],hyderabad:['Gachibowli','Banjara Hills','Madhapur','Kukatpally','Secunderabad'],chennai:['Adyar','T Nagar','Velachery','Anna Nagar','OMR'],lucknow:['Hazratganj','Gomti Nagar','Aliganj','Indira Nagar','Chowk'],pune:['Baner','Koregaon Park','Kothrud','Viman Nagar','Hinjawadi'],jaipur:['C-Scheme','Malviya Nagar','Vaishali Nagar','Mansarovar','Raja Park'],ahmedabad:['Navrangpura','Satellite','Bopal','Maninagar','Naroda'],kochi:['Kakkanad','Edappally','MG Road','Fort Kochi','Vyttila'],chandigarh:['Sector 17','Sector 35','Mohali','Panchkula','Zirakpur'],indore:['Vijay Nagar','Palasia','Sarafa','Bhawarkua','Annapurna'],guwahati:['Christian Basti','Paltan Bazaar','Beltola','Zoo Road','Maligaon'],bhubaneswar:['Saheed Nagar','Patia','Jaydev Vihar','Old Town','Khandagiri'],varanasi:['Lanka','Godowlia','Sigra','Cantonment','Sarnath']};
/* how much of a normal kitchen's market each area has, and its rent */
const AREA_REACH=[1,.95,.88,.78,.7],AREA_RENT=[1,1.1,1.05,.85,.75];

/* Ingredient price is per portion. cold = needs a fridge, life = days before it spoils */
const ING = {
  rice:{n:'Rice',c:8,life:60},flour:{n:'Flour & buns',c:7,life:20},spice:{n:'Oil & spices',c:5,life:60},sugar:{n:'Sugar & sauces',c:6,life:60},
  veg:{n:'Vegetables',c:9,cold:1,life:3},chicken:{n:'Chicken',c:30,cold:1,life:3},mutton:{n:'Mutton',c:72,cold:1,life:3},fish:{n:'Fish & prawns',c:62,cold:1,life:2},
  egg:{n:'Eggs',c:7,cold:1,life:7},dairy:{n:'Paneer & dairy',c:21,cold:1,life:4},gourmet:{n:'Premium patties & cheese',c:88,cold:1,life:3}
};
const GRADES=[{n:'Market',m:.85,q:0},{n:'Good',m:1,q:12},{n:'Premium',m:1.4,q:25}];

/* prep, act and cook are minutes: chopping, hands-on cooking, then unattended cooking */
const DISHES = {};
[
 ['chkbir','Chicken biryani','biryani','handi',2.5,2,9,230,{rice:2,chicken:1.6,spice:2,egg:1},'bowl'],
 ['mutbir','Mutton biryani','biryani','handi',3,2.2,11,360,{rice:2,mutton:1.4,spice:2},'bowl'],
 ['eggbir','Egg biryani','biryani','handi',2,1.8,8,170,{rice:2,egg:2.5,spice:2,veg:1},'bowl'],
 ['chaap','Chicken chaap','biryani','range',2,3,7,190,{chicken:1.5,spice:2,dairy:.5},'curry'],
 ['firni','Firni','biryani','cold',1,1.5,2,80,{dairy:.8,rice:.5,sugar:1},'cup'],
 ['eggroll','Egg roll','rolls','tawa',1,2,2,75,{flour:1,egg:1.5,spice:1},'roll'],
 ['chkroll','Chicken roll','rolls','tawa',1.5,2.5,2,130,{flour:1,chicken:.9,veg:.5,spice:1},'roll'],
 ['panroll','Paneer roll','rolls','tawa',1.5,2.5,2,125,{flour:1,dairy:1.2,veg:.5,spice:1},'roll'],
 ['mughlai','Mughlai paratha','rolls','tawa',2,3,4,150,{flour:2,egg:2,chicken:.5,spice:1},'flat'],
 ['fishfry','Fish fry','rolls','fryer',1.5,1,5,160,{fish:.7,flour:.5,spice:1},'fry'],
 ['thali','Dal bhaat thali','bengali','range',3,3,8,160,{rice:2,veg:2.5,spice:2},'thali'],
 ['kosha','Kosha mangsho','bengali','range',3,3.5,10,370,{mutton:1.5,spice:3,veg:.5},'curry'],
 ['ilish','Shorshe ilish','bengali','range',2,3,8,420,{fish:2.1,spice:2},'curry'],
 ['chingri','Chingri malai curry','bengali','range',2,3,8,380,{fish:1.8,dairy:.6,spice:2},'curry'],
 ['luchi','Luchi alur dom','bengali','fryer',2,2,4,130,{flour:2,veg:1.5,spice:1},'flat'],
 ['hakka','Hakka noodles','chinese','wok',2,2.5,2,170,{flour:2,veg:2,spice:1.5},'bowl'],
 ['frice','Mixed fried rice','chinese','wok',2,2.5,2,200,{rice:2,chicken:.7,egg:1,veg:1,spice:1},'bowl'],
 ['chilli','Chilli chicken','chinese','wok',2,3,3,230,{chicken:1.7,veg:1,spice:2,sugar:1},'curry'],
 ['manch','Veg manchurian','chinese','fryer',2,2,4,170,{veg:2.5,flour:1,spice:2},'curry'],
 ['soup','Hot & sour soup','chinese','range',1,1.5,5,120,{veg:1.5,egg:.5,spice:1.5},'cup'],
 ['chkmomo','Chicken momo','momo','steamer',2,.8,8,120,{flour:1,chicken:.8,spice:1},'momo'],
 ['vegmomo','Veg momo','momo','steamer',2,.8,7,95,{flour:1,veg:1.5,spice:1},'momo'],
 ['frymomo','Fried momo','momo','fryer',2,1,5,140,{flour:1,chicken:.8,spice:1.5},'momo'],
 ['thukpa','Thukpa','momo','range',2,2,6,160,{flour:1.5,chicken:.6,veg:1,spice:1},'cup'],
 ['masdosa','Masala dosa','south','tawa',1.5,2.5,2,120,{rice:1.5,veg:1.5,spice:1.5},'roll'],
 ['idli','Idli sambar','south','steamer',1,.8,8,85,{rice:1.5,veg:1,spice:1},'momo'],
 ['vada','Medu vada','south','fryer',1,1,4,90,{flour:1.5,spice:1.5,veg:.5},'fry'],
 ['uttapam','Onion uttapam','south','tawa',1.5,2.5,3,130,{rice:1.5,veg:2,spice:1},'flat'],
 ['butchk','Butter chicken','north','range',2,3,8,310,{chicken:1.8,dairy:1,spice:2},'curry'],
 ['dalmak','Dal makhani','north','range',1.5,2.5,8,210,{veg:2,dairy:1,spice:2},'curry'],
 ['naan','Butter naan','north','tandoor',.8,1,3,55,{flour:1,dairy:.2},'flat'],
 ['tandchk','Tandoori chicken','north','tandoor',2,1.5,11,320,{chicken:2.6,dairy:.4,spice:2},'fry'],
 ['pantik','Paneer tikka','north','tandoor',2,1.5,7,240,{dairy:2.4,veg:1,spice:1.5},'fry'],
 ['marg','Margherita','pizza','oven',2,1,8,260,{flour:2,dairy:2.5,sugar:1.5},'pizza'],
 ['tikpiz','Chicken tikka pizza','pizza','oven',2.5,1,8,360,{flour:2,dairy:2.5,chicken:1.1,spice:1},'pizza'],
 ['farmpiz','Farmhouse pizza','pizza','oven',2.5,1,8,320,{flour:2,dairy:2.5,veg:2.5},'pizza'],
 ['garlic','Garlic bread','pizza','oven',1,.8,5,130,{flour:1.5,dairy:1},'flat'],
 ['smash','Double smash burger','burger','tawa',2.5,3.5,2,340,{gourmet:1.35,flour:1.5,veg:1,sugar:1},'burger'],
 ['truffle','Truffle mushroom burger','burger','tawa',2.5,3.5,3,390,{gourmet:1.4,dairy:1,veg:1.5,flour:1.5},'burger'],
 ['frychk','Fried chicken burger','burger','fryer',2.5,2,6,310,{chicken:1.7,gourmet:.4,flour:2,veg:.5,spice:1.5},'burger'],
 ['loaded','Loaded fries','burger','fryer',1.5,1,5,200,{veg:2,gourmet:.3,spice:1.5},'fry'],
 ['shake','Thick shake','burger','cold',.8,1.5,1,190,{dairy:2.4,sugar:1.5},'cup'],
 ['grain','Grilled chicken grain bowl','bowls','tawa',2.5,3,3,330,{chicken:1.7,rice:1,veg:3},'bowl'],
 ['falafel','Falafel hummus bowl','bowls','fryer',2.5,1.5,4,290,{veg:3.5,flour:1,spice:2,dairy:.8},'bowl'],
 ['caesar','Garden salad','bowls','cold',2.5,1.5,1,260,{veg:4.5,dairy:1.2},'bowl'],
 ['smoothie','Fruit smoothie bowl','bowls','cold',1.5,1.5,1,240,{veg:3,dairy:1.6,sugar:.5},'cup'],
 ['mishti','Mishti doi','dessert','cold',.8,1,2,90,{dairy:1.2,sugar:1},'cup'],
 ['nolen','Nolen gur ice cream','dessert','cold',1,1.5,2,170,{dairy:2,sugar:2},'cup'],
 ['brownie','Baked brownie','dessert','oven',1.5,1,8,190,{flour:1.5,dairy:1.5,sugar:2,egg:1},'cake'],
 ['cheese','Baked rosogolla cheesecake','dessert','oven',2,1,10,260,{dairy:3.2,sugar:2,egg:1},'cake']
].forEach(a=>DISHES[a[0]]={id:a[0],n:a[1],cu:a[2],st:a[3],prep:a[4],act:a[5],cook:a[6],price:a[7],ing:a[8],icon:a[9]});
const MENU = c => Object.values(DISHES).filter(d=>d.cu===c);
const STATION = {handi:'dum pot stove',range:'gas range',tawa:'tawa griddle',wok:'wok burner',tandoor:'tandoor',fryer:'deep fryer',steamer:'steamer',oven:'deck oven',cold:'cold counter'};

/* Equipment. does = stations it serves, slots = portions at once, heat/cool = effect on nearby tiles */
const EQ = {
  tawa:{n:'Tawa griddle',cat:'cook',w:1,d:1,p:14000,does:['tawa'],slots:3,heat:3,pw:1,t:'Rolls, dosas, burger patties.'},
  range:{n:'Gas range',cat:'cook',w:2,d:1,p:26000,does:['range'],slots:5,heat:4,pw:1,t:'Four burners for curries and soups.'},
  handi:{n:'Dum pot stove',cat:'cook',w:1,d:1,p:20000,does:['handi'],slots:8,heat:3,pw:1,t:'One sealed handi holds eight portions of biryani. Made for volume.'},
  wok:{n:'Wok burner',cat:'cook',w:1,d:1,p:18000,does:['wok'],slots:2,heat:5,pw:1,t:'Very hot, very fast, needs a cook the whole time.'},
  fryer:{n:'Deep fryer',cat:'cook',w:1,d:1,p:16000,does:['fryer'],slots:4,heat:4,pw:3,t:'Fries, momos, luchi. Greases the floor.'},
  steamer:{n:'Momo steamer',cat:'cook',w:1,d:1,p:15000,does:['steamer'],slots:6,heat:3,pw:2,t:'Stacked baskets for momos and idlis.'},
  tandoor:{n:'Clay tandoor',cat:'cook',w:1,d:1,p:28000,does:['tandoor'],slots:5,heat:6,pw:0,t:'Naan, tikka and a lot of heat.'},
  oven:{n:'Deck oven',cat:'cook',w:2,d:1,p:62000,does:['oven'],slots:6,heat:4,pw:6,t:'Pizza and baking.'},
  cold:{n:'Cold counter',cat:'cook',w:2,d:1,p:24000,does:['cold'],slots:4,heat:0,pw:2,t:'Salads, shakes and desserts.'},
  megahandi:{n:'Giant degh',cat:'cook',w:2,d:2,p:85000,does:['handi'],slots:30,heat:5,pw:1,res:'bulk',t:'Thirty portions in one go. How the big biryani houses do it.'},
  combi:{n:'Combi oven',cat:'cook',w:1,d:1,p:98000,does:['oven','steamer'],slots:8,heat:2,pw:5,fast:.75,res:'smart',t:'Bakes and steams, 25% faster, barely heats the room.'},
  autowok:{n:'Robot wok',cat:'cook',w:1,d:1,p:120000,does:['wok','range'],slots:3,heat:2,pw:4,auto:1,res:'smart',t:'Tosses by itself. Frees the cook after loading.'},
  prep:{n:'Prep table',cat:'work',w:2,d:1,p:8000,prep:2,t:'Two people can chop here.'},
  prep1:{n:'Small prep table',cat:'work',w:1,d:1,p:4500,prep:1,t:'Room for one.'},
  pack:{n:'Packing station',cat:'work',w:2,d:1,p:9000,pack:2,t:'Boxes, labels, tape. Two packers.'},
  kds:{n:'Order screen',cat:'work',w:1,d:1,p:18000,kds:1,pw:1,res:'kds',t:'Everyone sees the queue. Hands-on work is 12% faster. One is enough.'},
  rack:{n:'Dry store rack',cat:'store',w:1,d:1,p:5000,dry:350,t:'350 portions of rice, flour, spices.'},
  fridge:{n:'Upright fridge',cat:'store',w:1,d:1,p:22000,coldS:260,pw:3,t:'260 cold portions.'},
  coldroom:{n:'Walk-in cold room',cat:'store',w:2,d:2,p:95000,coldS:1500,pw:7,t:'1,500 cold portions. Volume brands need it.'},
  hood:{n:'Exhaust unit',cat:'care',w:1,d:1,p:12000,cool:5,pw:2,t:'Pulls heat out of the tiles around it.'},
  ac:{n:'Tower cooler',cat:'care',w:1,d:1,p:30000,cool:8,pw:6,t:'Stronger and wider than an exhaust.'},
  bench:{n:'Rest bench',cat:'care',w:2,d:1,p:3500,rest:2,t:'Tired staff recover here. Without one they slow down and quit.'},
  water:{n:'Water cooler',cat:'care',w:1,d:1,p:6000,mood:2,pw:1,t:'Lifts mood for everyone.'},
  sink:{n:'Wash sink',cat:'care',w:2,d:1,p:9000,wash:1,t:'Floors get dirty 35% slower.'},
  genset:{n:'Diesel generator',cat:'care',w:2,d:1,p:42000,gen:1,heat:1,t:'Keeps the kitchen running in a power cut.'},
  plant:{n:'Tulsi plant',cat:'deco',w:1,d:1,p:900,mood:.6,t:'Small and hard to dislike.'},
  radio:{n:'Radio',cat:'deco',w:1,d:1,p:2500,mood:1.4,t:'Old film songs all shift.'},
  lamp:{n:'Paper lantern',cat:'deco',w:1,d:1,p:1500,mood:.8,t:'Tangra style.'},
  wall:{n:'Award shelf',cat:'deco',w:1,d:1,p:7000,mood:1.8,t:'Reminds the team what good looks like.'}
};
const CATS={cook:'Cooking',work:'Prep & pack',store:'Storage',care:'Comfort',deco:'Decor'};

const ROLES={
  cook:{n:'Cook',w:'wageCook',c:'#f4f1e6',d:'Cooks at stations, and preps when nothing is on the fire.'},
  helper:{n:'Prep helper',w:'wageHelper',c:'#e8a72c',d:'Chops and portions. Packs when prep is clear.'},
  packer:{n:'Packer',w:'wagePacker',c:'#c8352e',d:'Collects dishes, packs them, takes them to the counter.'},
  cleaner:{n:'Cleaner',w:'wageCleaner',c:'#2a9d9a',d:'Mops. A dirty kitchen loses stars and fails inspections.'},
  mechanic:{n:'Mechanic',w:'wageMechanic',c:'#3b62ad',d:'Services and repairs equipment.'}
};
/* used to pick clothes that suit the name */
const WOMEN=new Set('Sumitra,Lakshmi,Moumita,Anjali,Rekha,Meera,Pinky,Noor,Sandhya,Rina,Shabnam,Kavita,Asha,Deepa,Malati,Zoya,Puja,Champa,Ruksana'.split(','));
/* days when much of a city eats vegetarian */
const VEGDAYS={kolkata:'Ekadashi',mumbai:'Shravan',delhi:'Navratri',hyderabad:'Karthika Masam',chennai:'Purattasi',bengaluru:'Karthika Masam',lucknow:'Navratri',pune:'Shravan',jaipur:'Navratri',ahmedabad:'Navratri',kochi:'Karkidakam',chandigarh:'Navratri',indore:'Shravan',guwahati:'Ekadashi',bhubaneswar:'Kartika',varanasi:'Sawan'};
const NONVEG=new Set(['chicken','mutton','fish','egg','gourmet']);
const isVeg=d=>!Object.keys(d.ing).some(i=>NONVEG.has(i));
const NAMES='Bikash,Sumitra,Raju,Lakshmi,Imran,Tapan,Moumita,Joseph,Anjali,Farhan,Gopal,Rekha,Subho,Meera,Karthik,Pinky,Dinesh,Noor,Prakash,Sandhya,Tenzin,Rina,Manoj,Shabnam,Vijay,Kavita,Biswajit,Asha,Salim,Deepa,Rohit,Malati,Harish,Zoya,Suresh,Puja,Arif,Champa,Naveen,Ruksana'.split(',');
const LAST='Das,Mondal,Sheikh,Kumar,Rao,Lama,Ghosh,Singh,Reddy,Khan,Paul,Naidu,Yadav,D\'Souza,Sharma,Begum'.split(',');

/* Kitchen sizes [w,d], upgrade price, rent multiplier */
const LEVELS=[{w:8,h:6,p:0,r:1},{w:10,h:7,p:90000,r:1.45},{w:12,h:8,p:190000,r:2},{w:14,h:10,p:380000,r:2.9},{w:16,h:12,p:700000,r:4}];

const RESEARCH={
  spill:{n:'Spill-proof packaging',c:9000,t:'Unlocks sealed boxes. Fewer leaks, better reviews.'},
  kds:{n:'Order screens',c:15000,t:'Unlocks the order screen for the kitchen.'},
  prem:{n:'Premium packaging',c:22000,need:'spill',t:'Boxes people photograph. Builds brand love faster.'},
  recipes:{n:'Standard recipes',c:26000,t:'Every dish scores 5 quality points higher.'},
  forecast:{n:'Demand forecasting',c:30000,t:'Stock orders follow the weekday and weather. Far less waste.'},
  bulk:{n:'Bulk cooking',c:40000,t:'Unlocks the giant degh for volume brands.'},
  own:{n:'Your own ordering app',c:60000,need:'spill',t:'Take orders without commission. Works best for loved brands.'},
  smart:{n:'Smart equipment',c:85000,need:'kds',t:'Unlocks the combi oven and robot wok.'},
  fleet:{n:'Rider priority deal',c:70000,need:'forecast',t:'Rides take 15% less time in every city.'}
};

/* Modes. goal(stats) is read by sim.js. */
const MODES={
  scale:{n:'Scale it',tag:'Mass market',cash:450000,loan:250000,cu:'biryani',city:'kolkata',days:60,
    d:'One biryani brand, thin margins, many kitchens. Money comes only with volume.',
    goals:[['units',4,'Run 4 kitchens'],['perDay',900,'Deliver 900 orders in one day'],['rating',4,'Hold a 4.0 rating'],['cost',22,'Get bulk savings to 22%']]},
  premium:{n:'Brand it',tag:'Premium',cash:520000,loan:250000,cu:'burger',city:'bengaluru',days:40,
    d:'Gourmet burgers cost a lot to make. Get loved, then raise the price.',
    goals:[['love',70,'Reach 70 brand love'],['aov',650,'Average order worth ₹650'],['profit',20000,'Earn ₹20,000 profit in one day']]},
  cities:{n:'City by city',tag:'Expansion',cash:700000,loan:400000,cu:null,city:null,days:75,
    d:'Pick a city and a category, then grow into a national chain.',
    goals:[['kitchens',4,'Run kitchens in 4 cities'],['perDay',700,'Deliver 700 orders in one day'],['value',6000000,'Company worth ₹60 lakh']]},
  week:{n:'Weekly challenge',tag:'Same for everyone',cash:600000,loan:200000,cu:null,city:null,days:14,d:'',goals:[]},
  free:{n:'Free play',tag:'Sandbox',cash:5000000,loan:0,cu:null,city:null,days:0,
    d:'₹50 lakh in the bank, everything unlocked, no deadline.',goals:[]}
};

/* Rival brands. Names are invented. Each city starts with two. */
const RIVALS=[['Zafrani Box','biryani','#8f5bd0'],['Nawabi Nights','biryani','#3a8f8a'],['Roll Junction','rolls','#d0a020'],['Bun Theory','burger','#3f7fd0'],['Steam Lane','momo','#48a0b8'],['Curry Quarter','north','#b04a80'],['Slice Depot','pizza','#4c9a50'],['Red Lantern Wok','chinese','#d05a8a'],['Dosa District','south','#6a8f3a'],['Leaf & Grain','bowls','#58b070'],['Sugar Ghat','dessert','#d080b0'],['Machh Bhaat Co','bengali','#4a70c0']];
/* The big food week in each city */
const FEST={kolkata:'Durga Puja',mumbai:'Ganeshotsav',pune:'Ganeshotsav',delhi:'Diwali',hyderabad:'Ramzan',lucknow:'Eid',chennai:'Pongal',bengaluru:'Dasara',jaipur:'Teej',ahmedabad:'Uttarayan',kochi:'Onam',chandigarh:'Baisakhi',indore:'Ganeshotsav',guwahati:'Rongali Bihu',bhubaneswar:'Rath Yatra',varanasi:'Dev Deepawali'};
/* Funding rounds: company value needed, share sold, premium investors pay */
const ROUNDS=[{n:'Angel round',at:2500000,pct:10,x:1.5},{n:'Seed round',at:8000000,pct:12,x:1.6},{n:'Series A',at:25000000,pct:15,x:1.7},{n:'Series B',at:80000000,pct:15,x:1.8}];
const AWARDS={
  funded:['Other people’s money','Close a funding round'],
  board:['The board is smiling','Hit an investor target on time'],
  puja:['Festival legends','Deliver 200 orders in a day during a festival'],
  rival:['Bought the competition','Take over a rival brand'],
  top:['Biggest in town','Outgrow every rival in a city'],
  first:['First order out','Deliver your first order'],
  hundred:['Hundred boxes','Deliver 100 orders'],
  thousand:['A thousand dinners','Deliver 1,000 orders'],
  tenk:['Ten thousand','Deliver 10,000 orders'],
  loved:['People ask for it by name','Any brand reaches 60 brand love'],
  multi:['House of brands','Run 3 brands from one kitchen'],
  five:['A real chain','Run 5 kitchens'],
  hub:['One big kitchen behind them all','Open a central kitchen'],
  city2:['Second city','Open a kitchen in another city'],
  spotless:['Spotless','Pass a food safety inspection with a top grade'],
  rush:['Survived the rush','Deliver 100 orders in one day'],
  lakh:['Lakh day','Sell ₹1,00,000 in one day'],
  debt:['Debt free','Repay the whole loan'],
  dry:['Through the dry spell','End a slow week with a day in profit'],
  calm:['Nobody waits','A 60-order day with no late delivery']
};
if(typeof module!=='undefined')module.exports={};

/* Weekly challenge: the city, food, conditions and event calendar all come from the week number, so everyone gets the same one */
const weekId=(t=Date.now())=>Math.floor((t/864e5+3)/7);
const WEEK_TWISTS=[['Heatwave','Orders up 15%, food spoils a day sooner',{demand:1.15,spoil:1}],['Cook shortage','Wages 30% higher',{wage:1.3}],['Price war','Rivals start 40% stronger',{rivals:1.4}],['Tight budget','Start with ₹4 lakh',{cash:400000}],['Monsoon week','It rains almost every day',{rain:.8}],['Festival season','A festival starts on day 5',{festDay:5}],['Critics in town','Bad food costs twice the stars',{critic:1}],['Easy money','Start with ₹9 lakh, but rent is doubled',{cash:900000,rent:2}]];
function weekPlan(w=weekId()){let a=(w*2654435761)>>>0;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<4;i++)r();
  const cs=Object.keys(CITIES),city=cs[(w*7+3)%cs.length],top=Object.entries(CITIES[city].taste).filter(x=>CUISINES[x[0]]&&!['dessert','south','momo'].includes(x[0])).sort((a,b)=>b[1]-a[1]).slice(0,3),cu=top[Math.floor(r()*top.length)][0],t=Math.floor(r()*WEEK_TWISTS.length),t2=(t+1+Math.floor(r()*(WEEK_TWISTS.length-1)))%WEEK_TWISTS.length;
  const cal={};const at=(d,k)=>(cal[d]=cal[d]||[]).push(k);at(3+Math.floor(r()*2),'bulk');at(6+Math.floor(r()*2),'cut');at(8,'inspect');at(9+Math.floor(r()*2),'match');at(11,'bulk');at(12,'onion');
  return{w,city,cu,tw:[WEEK_TWISTS[t],WEEK_TWISTS[t2]],cal}}
const weekEnds=w=>new Date(((w+1)*7-3)*864e5);
