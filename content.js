const TH=[
['Violet night',1,'#0e0b1a','#181327','#221b38','#2b2344','#f3effc','#9d94b9','#b79cf8','#1b1233','#5fd3a0','#f5b861','Outfit'],
['Ocean',1,'#08141c','#0f202b','#162c3a','#1f3a4b','#eaf6fb','#8fb0c0','#5cc8e8','#06222d','#5fd3a0','#f5b861','Manrope'],
['Forest',1,'#0a150f','#112019','#182d23','#223b2f','#ecf7ef','#92b09c','#6fd08c','#0a2415','#8be0a8','#f2c45e','Fraunces'],
['Ember',1,'#170c0a','#231411','#301c17','#40271f','#fbefe9','#b79a90','#ff8a5c','#2a0f06','#6fd7a2','#ffc766','Outfit'],
['Rose',1,'#170a12','#241120','#321829','#43203a','#fcedf6','#b998ab','#ff7eb6','#2b0a1c','#6fd7a2','#ffc766','Playfair Display'],
['Slate',1,'#0f1115','#181b21','#21252d','#2c313b','#eef1f5','#9aa3b2','#9db4ff','#101a3a','#5fd3a0','#f5b861','IBM Plex Sans'],
['Gold',1,'#12100a','#1c1910','#27231a','#352f20','#f8f2e3','#b3a98b','#e9c46a','#2b2108','#7fd8a6','#f4a261','DM Serif Display'],
['Cocoa',1,'#150f0c','#201714','#2c201b','#3b2c25','#f6ece6','#b39d92','#d9a273','#2a160a','#8bd5a5','#f2c45e','Fraunces'],
['Mint',0,'#f2f8f5','#ffffff','#e6f1ec','#d3e4db','#10231b','#5b7468','#2a9a73','#ffffff','#1e8e5a','#a8620a','Manrope'],
['Sky',0,'#f2f6fb','#ffffff','#e5edf7','#d2deec','#10202f','#5b6f84','#3b82d6','#ffffff','#1e8e5a','#a8620a','IBM Plex Sans'],
['Lavender',0,'#f6f3fd','#ffffff','#ebe5f8','#d9d0ee','#1b1233','#6a6086','#7c5cd6','#ffffff','#1e8e5a','#a8620a','Fraunces'],
['Peach',0,'#fdf5f0','#ffffff','#f9e8de','#efd5c5','#2b1810','#80675a','#e2683c','#ffffff','#1e8e5a','#a8620a','Playfair Display'],
['Sage',0,'#f3f5ef','#ffffff','#e8ede0','#d7dfc9','#1c2417','#69755c','#5f8a4a','#ffffff','#1e8e5a','#a8620a','Manrope'],
['Sand',0,'#f8f3ea','#ffffff','#f0e7d6','#e2d6bf','#2a2218','#7d6f58','#b0742b','#ffffff','#1e8e5a','#a8620a','DM Serif Display'],
['Mono',0,'#f4f4f5','#ffffff','#e9e9eb','#d8d8dc','#111113','#68686f','#111113','#ffffff','#1e8e5a','#a8620a','DM Serif Display']
];
const HINT={seed:'A small handful. Give it 8 to 12 weeks.',fen:'Drink the soaked water and chew the seeds.',pow:'Just 1 teaspoon in a glass of water.',oil:'Massage 3 minutes, then set a 30 minute timer on your phone.',bath:'Lukewarm water, never hot.',sm:'Towel-dry your scalp first.',sn:'Spray, rub in gently, then sleep.',bf:'Add an egg, paneer or sprouts for protein.',lu:'Dal, soya, egg or chicken gives your protein.',din:'Protein again tonight.',tea:'No sugar, and an hour away from meals.',roll:'Soak the roller in alcohol for 10 minutes first.',mas:'Fingertips only, small slow circles.',soak:'1 teaspoon of seeds in a glass of water.',bed:'Phone away. Aim for 7 to 8 hours.',scan:'Same light, same place, dry hair.'};
const ART={
why:['Why male pattern hair loss happens',[
['Genes',['It runs in families. You inherit scalp follicles that are sensitive to DHT, a hormone made from testosterone.'],'p'],
['What DHT does',['An enzyme called 5-alpha reductase turns testosterone into DHT. In sensitive follicles, DHT shortens the growth phase of every new hair.'],'p'],
['Shrinking follicles',['Each cycle the hair grows back thinner and shorter. After months or years the follicle makes only tiny, almost invisible hairs. This is called miniaturization.'],'p'],
['Where it shows',['The hairline at the temples first, then the crown. The sides and back are not sensitive, so that hair stays.'],'p'],
['Hormone level is usually normal',['Most men with this pattern have normal testosterone. The difference is how sensitive the follicle is.'],'p'],
['Other things that add shedding',['Low iron, protein or vitamin D, crash diets, poor sleep, heavy stress, thyroid problems, tight hairstyles and harsh products. These can be fixed.'],'p'],
['See a doctor if',['Hair falls in patches, the scalp is painful or very itchy, or the loss is sudden. That is not the usual pattern.'],'p']]],
cycle:['The hair growth cycle',[
['Growth (anagen)',['Lasts 2 to 7 years. About 9 in 10 hairs are in this phase at any time.'],'p'],
['Transition (catagen)',['About 2 weeks. The follicle shrinks and the hair stops growing.'],'p'],
['Rest (telogen)',['About 3 months. The old hair sits in the scalp, then falls out while a new one starts.'],'p'],
['What goes wrong',['In pattern loss the growth phase gets shorter with each cycle, so hairs end up thin and short, and more of them sit in rest.'],'p'],
['Normal shedding',['Losing 50 to 100 hairs a day is normal.'],'p'],
['Why results take months',['A full cycle is slow. Judge any routine by photos after 3 to 6 months, not by the mirror each day.'],'p'],
['Can it be cured?',['There is no cure. You can slow it, and sometimes thicken weak hairs that are still alive. Follicles that have fully stopped usually do not come back, so starting early matters.'],'p']]],
slow:['How to slow it down',[
['Layer 1: Foundation',['Protein at every meal, enough iron, zinc and vitamin D, 7 to 8 hours of sleep, stress control, no crash diets.'],'u'],
['Layer 2: Scalp care',['Wash on a schedule, ketoconazole 2% shampoo, gentle massage, no harsh heat or tight styles.'],'u'],
['Layer 3: Natural helpers',['Rosemary oil, pumpkin seed oil, green tea, microneedling at 0.5 mm. The evidence is small, so expect to slow the loss, not stop it.'],'u'],
['Layer 4: Medicines',['Minoxidil and finasteride have the best proof. They need a doctor. See the Meds tab.'],'u'],
['Honest summary',['Natural methods support the scalp. They do not block DHT the way medicines do. Take photos every 14 days to see if your routine works.'],'p']]]
};
const HOW=[
['Five steps',['Set Day 1 in Settings, or when you first open the app.','Open Plan every day and do the tasks in order. Tap the circle, or Mark, to tick them.','Tap the ? on a task for the exact steps: before, during and after.','Set phone alarms for 6:00 AM, and 8:00 PM on Day 7 and 13. A web app cannot ring when it is closed.','Every 14 days take photos in Progress. Check your routine chart and sleep each week.'],'o'],
['Good to know',['The plan repeats every 14 days.','Missed a task? Skip it and carry on. Do not double up.','Your routine is saved on this phone. Sign in from Account to keep a private cloud backup.','See a dermatologist in the first month.'],'u']];
const FINAL=[
['In your routine',['Rosemary and pumpkin seed oil with vitamin E','Ketoconazole 2% shampoo','Dermaroller 0.5 mm, twice per 14 days','Scalp massage and Cuticapil serum','Fenugreek water, leaf powder and green tea','Protein at every meal, 7 to 8 hours of sleep, less stress'],'u'],
['Left out on purpose',['Stinging nettle: no human proof, may affect hormones','Saw palmetto: ask a doctor first at your age','Biotin and tea tree oil: mostly marketing','Onion juice, aloe, black seed oil: no solid proof for pattern loss','Red light cap: not checked yet'],'u'],
['Later, with a doctor',['Minoxidil and finasteride. See the Meds tab.'],'u']];
const PROD=[
['Rosemary oil','Moderate','May improve hair count and calms the scalp.','Mix with a carrier oil, 30 min before wash, 2 to 3 times a week. Patch test first.'],
['Pumpkin seed oil','Small studies','Plant compounds that may lower the DHT effect.','1 tsp in the oil mix. Seeds in food help too.'],
['Ketoconazole 2%','Moderate','Clears scalp yeast and may lower DHT locally.','Leave 3 to 5 min, twice per 14 days.'],
['Microneedling 0.5 mm','Small studies','Boosts what you apply and may wake follicles.','Twice per 14 days, clean roller, nothing on the scalp for 24 hours after.'],
['Green tea','Early','EGCG may help the follicle.','1 cup a day, no sugar, away from meals.'],
['Fenugreek','Weak','Protein, iron and plant compounds.','Soak overnight, drink the water, chew the seeds.'],
['Drumstick leaf powder','Nutrition','Iron, vitamins and minerals.','1 tsp in a glass of water.'],
['Curry and hibiscus leaf','Weak','Traditional hair tonics, antioxidants.','Part of the leaf powder.'],
['Amla','Small trial','Vitamin C, may support the growth cycle.','A small amount daily, as juice or powder.'],
['Vitamin E','Weak','Antioxidant for the scalp skin.','Contents of 1 capsule in the oil mix.'],
['Seeds: pumpkin, flax, chia, sunflower, sesame','Nutrition','Zinc, omega-3, vitamin E and minerals that feed the scalp. They do not block DHT.','1 handful or 1 tbsp a day with breakfast. Give it 8 to 12 weeks.'],
['Cuticapil serum','Weak','Apple stem cell extract, a cosmetic.','Twice a day, follow the leaflet. Do not rebuy hoping for results.']];
const GD={
seeds:['Seeds for hair','Pumpkin, flax, chia, sunflower, sesame',[
['Before',['Seeds feed your hair with zinc, omega-3 and vitamin E. They do not block DHT.','Allow 8 to 12 weeks of daily use before judging.','Allergic to any seed or nut? Skip it and ask a doctor.'],'u'],
['What, how much, when',['Pumpkin seeds: a small handful (about 30 g) with breakfast. Zinc and magnesium.','Flaxseeds: 1 tbsp ground fresh, mixed in curd or water. Whole seeds pass through undigested. Omega-3.','Chia seeds: 1 tbsp soaked 10 minutes in water or curd. Omega-3 and protein.','Sunflower seeds: 1 tbsp as a snack. Vitamin E.','Sesame seeds, black or white: 1 tbsp roasted over food or in chutney. Iron, calcium, copper.','Fenugreek is already in your plan as the soaked water.'],'o'],
['After and care',['Start with 2 or 3 seeds, not all together, so your stomach adjusts.','Seeds are high in calories, stick to the amounts above.','Drink water with chia and flax.','Store dry in an airtight jar. If they smell bitter, throw them away.'],'u']]],
oil:['Oil session','Rosemary + pumpkin seed oil',[
['Before',['Wash your hands.','Patch test any new oil behind the ear for 24 hours.','Mix: 1 tsp pumpkin seed oil + 2 tsp rosemary-hibiscus oil + the contents of 1 vitamin E capsule.'],'u'],
['Steps',['Part the hair into 4 sections.','Dab the oil on the scalp with fingertips, not on the hair lengths.','Massage gently for 3 minutes in small circles.','Wait 30 minutes. Set a phone timer.','Wash twice with mild shampoo.'],'o'],
['After',['Rinse until the water runs clear. Pat dry.','Never sleep with oil on.','Not on a roller night. Nothing goes on the scalp for 24 hours after rolling.'],'u']]],
wash:['Mild shampoo wash','Shampoo days',[
['Before',['Use lukewarm water, never hot.','Oil days: you will wash twice.'],'u'],
['Steps',['Wet hair for 1 minute.','Mix 1 tsp shampoo with 2 tbsp water in a mug.','Pour on the scalp and massage 1 minute with fingertips. No nails.','Leave 1 to 2 minutes, then rinse 2 minutes.','Oil days: repeat with half the amount.'],'o'],
['After',['Pat dry. Do not rub hard.','Skip the hot hairdryer.','Serum goes on only when the scalp is towel-dry.'],'u']]],
keto:['Ketoconazole 2% wash','Day 3 and Day 9',[
['Before',['Use on wet hair. No oil on the scalp.','Do not use on a sore or broken scalp.'],'u'],
['Steps',['Wet hair for 1 minute.','Take 1 tsp, do not dilute unless the bottle says so.','Massage on the whole scalp for 1 minute.','Leave 3 to 5 minutes with a timer.','Rinse 2 minutes.'],'o'],
['After',['No second shampoo today.','Stop and see a doctor if it burns, turns red or itches more.'],'u']]],
roller:['Dermaroller 0.5 mm','Day 7 and Day 13, 8:00 PM',[
['Before',['Use a NEW roller, not the old one.','Soak the head in 70% isopropyl alcohol for 10 minutes. Air dry on a clean tissue.','Wash your hands with soap.','Scalp must be clean: no oil or serum since the morning wash.','Skip today if there is a cut, pimple, rash, sunburn or irritation.'],'u'],
['Steps',['Divide the scalp into 4 areas: front, top, crown, sides.','In each area roll 5 times up-down, 5 left-right and 5 along each diagonal.','Use light pressure, like rolling over paper. Total 3 to 5 minutes.','Pink skin is normal. Bleeding means too much pressure: stop.'],'o'],
['After',['Nothing on the scalp for 24 hours: no oil, serum, massage or shampoo.','Soak the roller in alcohol 10 minutes, dry it, keep it in its case. Never share it.','Avoid sun and heavy sweating tonight.','Replace the roller after about 10 uses.'],'u']]],
massage:['Scalp massage','5 minutes, evening',[
['Before',['Clean hands and short nails.'],'u'],
['Steps',['Use fingertips only.','Make small slow circles, moving the scalp over the bone.','Work the front, sides and crown, about 5 minutes.'],'o'],
['After',['Wash your hands.','Skip on roller days.'],'u']]],
serum:['Cuticapil serum','Morning and bedtime',[
['Before',['Towel-dry the scalp.','First use: press the pump 3 to 4 times in the air to prime it.'],'u'],
['Steps',['Part the hair over the thinning areas.','Spray. The box does not give a spray count, so check the leaflet or ask a pharmacist.','Rub in gently with your fingers.'],'o'],
['After',['Wash your hands. Do not rinse.','Skip on Day 7 and 13, and the morning after.'],'u']]],
fen:['Fenugreek water','Night before, morning drink',[
['Before',['Night: put 1 tsp fenugreek seeds in a glass of water and cover it.'],'u'],
['Steps',['Morning: drink the water.','Chew the soaked seeds.'],'o'],
['After',['Eat breakfast after 15 minutes.','Stop if it upsets your stomach.'],'u']]],
powder:['Leaf powder drink','Drumstick, curry and hibiscus leaf',[
['Before',['Dry the leaves fully in shade, grind fine and keep the powder dry in a jar.'],'u'],
['Steps',['Add 1 tsp powder to a glass of water.','Stir well and drink.'],'o'],
['After',['Do not take more than 1 tsp a day.','Stop if it upsets your stomach.'],'u']]],
tea:['Green tea','Afternoon, 1 cup',[
['Before',['Keep it an hour away from meals so iron is absorbed.'],'u'],
['Steps',['Add 1 tea bag or 1 tsp leaves to hot, not boiling, water.','Steep 2 to 3 minutes.','Drink without sugar.'],'o'],
['After',['One cup a day.','Not at night, it has caffeine.'],'u']]],
rwater:['Rosemary water','Optional, when your plant is ready',[
['Before',['Wash fresh rosemary leaves.'],'u'],
['Steps',['Boil 2 tbsp leaves in 2 cups water for 15 minutes.','Cool, strain and keep in a clean bottle in the fridge.','Spray on the scalp, massage 2 minutes, wait 10 minutes.'],'o'],
['After',['Use within 1 week.','Not on Day 7, 8, 13 or 14.'],'u']]],
photos:['Progress photos','Day 1 of every loop',[
['Before',['Dry hair, same place, same light, before the oil.'],'u'],
['Steps',['Take 4 photos: front hairline, top, crown, side.','Hold the phone at the same distance each time.','Save them in Progress.'],'o'],
['After',['Compare after 3 to 6 months, not every day.'],'u']]]
};
const MED=[
['Minoxidil 5% on the scalp','Doctor first at 18',[
['What it does',['Helps hairs grow longer and thicker on the top and crown. It does not block DHT. Results take 3 to 6 months.'],'p'],
['Before',['Ask a dermatologist if it suits you.','Patch test on the inner arm.','Do not use on a cut, sunburned or irritated scalp.','Do not use with other scalp products at the same time.'],'u'],
['Steps',['Wash and fully dry your scalp and hands.','Take the dose on the label or from your doctor, usually twice a day.','Part the hair and apply on the thinning areas.','Spread with fingertips, then wash your hands.'],'o'],
['After',['Do not wash for 4 hours.','Keep it off your face and neck.','More shedding in weeks 2 to 8 can happen and settles.','If you stop, the gain fades.'],'u'],
['Stop and see a doctor if',['You get chest pain, a fast heartbeat, dizziness, swollen hands or feet, or strong scalp irritation.'],'p']]],
['Finasteride tablet','Prescription only',[
['What it does',['Lowers DHT in the body so follicles shrink less. It is the strongest proven option for men.'],'p'],
['Before',['Do not buy or start it on your own. A doctor must decide if it suits you at 18.','Tell the doctor about mood, liver problems and plans for children.'],'u'],
['Steps with your doctor',['Take it exactly as prescribed, at the same time each day.','Do not stop or change it without telling your doctor.','Go to the follow-up visits.'],'o'],
['Possible side effects',['Lower sex drive, erection problems, low mood or depression, breast tenderness. Tell your doctor early.','A woman who is or may be pregnant must not touch crushed or broken tablets.'],'u']]],
['Other options','Through a specialist only',[
['Ask your doctor about',['Dutasteride: a stronger DHT blocker, prescription.','Oral minoxidil: low-dose tablet, prescription.','PRP: injections at a clinic.','Red light devices: some evidence, quality varies.','Hair transplant: surgery, needs medicine to protect the rest of your hair.'],'u'],
['Questions for the doctor',['What stage is my hair loss?','Are minoxidil or finasteride right for me now?','Is my routine, including the dermaroller, safe with them?','Which blood tests do I need?'],'u']]]];

const SHOP=[
['oil','Oils','Rosemary-hibiscus oil',1,'Oil sessions, 5 times per 14 days'],
['pso','Oils','Pumpkin seed oil',0,'1 tsp in the oil mix'],
['vite','Oils','Vitamin E capsules',0,'1 capsule per oil session'],
['mild','Shampoo','Mild shampoo',1,'Shampoo days'],
['keto','Shampoo','Ketoconazole 2% shampoo',0,'Day 3 and Day 9'],
['serum','Shampoo','Cuticapil serum',1,'After bath and before bed'],
['roller','Tools','New dermaroller 0.5 mm',0,'Day 7 and 13. Do not reuse the old one'],
['alc','Tools','Isopropyl alcohol 70%',0,'For cleaning the roller'],
['mass','Tools','Soft silicone scalp massager',0,'Optional, gentler than a hard one'],
['cup','Tools','Steel cup and measuring spoons',0,'Oil mix and shampoo dilution'],
['fen','Kitchen','Fenugreek seeds',1,'Soak overnight'],
['pow','Kitchen','Leaf powder: drumstick, curry, hibiscus',1,'1 tsp a day'],
['tea','Kitchen','Green tea',0,'1 cup a day'],
['seeds','Kitchen','Seeds: pumpkin, flax, chia, sunflower, sesame',1,'1 handful or 1 tbsp a day'],
['prot','Kitchen','Protein foods: eggs, dal, paneer, soya',1,'60 to 80 g of protein a day'],
['rose','Kitchen','Rosemary plant',0,'Optional, for rosemary water'],
['test','Health','Blood test: iron, zinc, vitamin D',0,'Before taking any supplement']];
const TIPS=['Photos beat the mirror. Take them every 14 days.','Lukewarm water only. Hot water dries the scalp.','Protein at every meal. Hair is made of protein.','Sleep is part of the routine. Aim for 7 to 8 hours.','Never start a medicine without asking a doctor.'];
const IC={oil:'drop',wash:'bottle',keto:'bottle',roller:'roller',massage:'spark',serum:'spray',fen:'seeds',powder:'leaf',tea:'leaf',rwater:'sprig',photos:'camera',seeds:'seeds'};
const SV={drop:'<path d="M60 10c-14 18-24 30-24 42a24 24 0 0 0 48 0c0-12-10-24-24-42z"/>',bottle:'<rect x="42" y="30" width="36" height="44" rx="8"/><rect x="50" y="16" width="20" height="14" rx="3"/>',roller:'<rect x="28" y="26" width="64" height="22" rx="6"/><path d="M38 26v-6M50 26v-6M62 26v-6M74 26v-6M86 26v-6M60 48v26"/>',spray:'<rect x="44" y="34" width="32" height="40" rx="8"/><path d="M52 34V22h18v6M84 24l8-3M84 30h9M84 36l8 3"/>',seeds:'<ellipse cx="44" cy="44" rx="9" ry="16" transform="rotate(-30 44 44)"/><ellipse cx="70" cy="36" rx="9" ry="16" transform="rotate(20 70 36)"/><ellipse cx="80" cy="60" rx="9" ry="16" transform="rotate(-50 80 60)"/>',leaf:'<path d="M28 62C28 32 58 16 94 16c0 34-16 54-46 54-8 0-14-3-20-8z"/><path d="M28 62L76 34"/>',sprig:'<path d="M60 74V12M60 28l-14-8M60 28l14-8M60 44l-16-8M60 44l16-8M60 60l-18-8M60 60l18-8"/>',camera:'<rect x="26" y="26" width="68" height="44" rx="8"/><circle cx="60" cy="48" r="12"/><path d="M48 26l4-8h16l4 8"/>',spark:'<circle cx="60" cy="42" r="22"/><path d="M48 42h24M60 30v24"/>'};
const ILL=k=>`<svg class="ic" viewBox="0 0 120 80" aria-hidden="true">${SV[k]||SV.drop}</svg>`;

window.SHOP=SHOP;
