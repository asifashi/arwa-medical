{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOVER = matchMedia('(hover: hover)').matches;
const WA = '966510381069';
const API = 'https://erppluss.com/api/method/arwa_quote_request';   // erppluss guest endpoint: saves the request as a CRM Opportunity for the sales team
const PREVIEW = !!self.claude || location.protocol === 'file:';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {get(k, d){try{const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v)}catch(e){return d}}, set(k, v){try{localStorage.setItem(k, JSON.stringify(v))}catch(e){}}};
/* where the visitor came from: ?src=<erppluss Campaign name> (ads; the medical e-mail uses ?src=email) or utm_campaign;
   kept 30 days, sent with a quote request so erppluss files it under that campaign */
const SRC = (() => {
  const u = new URLSearchParams(location.search), p = (u.get('src') || u.get('utm_campaign') || '').toLowerCase();
  if (/^[a-z0-9_-]{1,20}$/.test(p)) { store.set('arwa_src', {v: p, t: Date.now()}); return p; }
  const s = store.get('arwa_src', null);
  return s && s.v && Date.now() - s.t < 30 * 864e5 ? s.v : '';
})();
const L = (en, ar) => ({en, ar});
const IMG = (n, s) => `img/${n}-${s}.webp`;

/* ---------- data (stock from erppluss, MEDICAL WAREHOUSE - SB, checked 19 Dec 2026) ---------- */
const PACK100 = L('100 tubes per rack', '100 أنبوب في الحامل');
const IVD = ['ivd', L('For professional in-vitro diagnostic use', 'للاستخدام التشخيصي المخبري المهني')];
const P = [
 {id:'gel-clot', cat:'tubes', brand:'TRUSTMOMED', cap:'#F2B200', sell:'tube', tube:'gel', lv:'58%',
  n:L('Gel & Clot Activator Tubes','أنابيب جل ومنشط التخثر'), ln:L('PET · 100 tubes per rack','PET · 100 أنبوب في الحامل'),
  sp:[['add',L('Clot activator and separating gel','منشط تخثر وجل فاصل')],['mat',L('PET','PET')],['cap',L('Yellow','أصفر')],['pack',PACK100],['use',L('Serum for clinical chemistry, immunology and serology','مصل لتحاليل الكيمياء السريرية والمناعة والأمصال')]],
  v:[{s:'5',c:'TM201-008-5ML',i:'gel-clot-5',d:'13 × 100 mm',ok:1},{s:'6',c:'TM201-008-6ML',i:'gel-clot-6',d:'13 × 100 mm',ok:1}]},
 {id:'clot', cat:'tubes', brand:'TRUSTMOMED', cap:'#E0262B', sell:'tube', tube:'std', lv:'62%', def:1,
  n:L('Clot Activator Tubes','أنابيب منشط التخثر'), ln:L('PET · 100 tubes per rack','PET · 100 أنبوب في الحامل'),
  sp:[['add',L('Clot activator','منشط تخثر')],['mat',L('PET','PET')],['cap',L('Red','أحمر')],['pack',PACK100],['use',L('Serum for chemistry, serology and blood bank tests','مصل لتحاليل الكيمياء والأمصال وبنك الدم')]],
  v:[{s:'4',c:'TM201-002-4ML AR',i:'clot-6',ok:1},{s:'6',c:'TM201-002-6ML',i:'clot-6',d:'13 × 100 mm',ok:1},{s:'9',c:'TM201-002-9ML',i:'clot-6',ok:1}]},
 {id:'edta', cat:'tubes', brand:'TRUSTMOMED', cap:'#8E44AD', sell:'tube', tube:'std', lv:'48%', def:1,
  n:L('EDTA K3 Tubes','أنابيب EDTA K3'), ln:L('PET · 100 tubes per rack','PET · 100 أنبوب في الحامل'),
  sp:[['add',L('K3 EDTA','EDTA K3')],['mat',L('PET','PET')],['cap',L('Purple','بنفسجي')],['pack',PACK100],['use',L('Whole blood for haematology and complete blood count (CBC)','دم كامل لتحاليل الدم وصورة الدم الكاملة (CBC)')]],
  v:[{s:'3',c:'TM201-003-3ML',i:'edta-4',ok:1},{s:'4',c:'TM201-003-4ML',i:'edta-4',d:'13 × 75 mm',ok:1}]},
 {id:'heparin', cat:'tubes', brand:'TRUSTMOMED', cap:'#1E9E5A', sell:'tube', tube:'std', lv:'50%', def:1,
  n:L('Lithium Heparin Tubes','أنابيب هيبارين الليثيوم'), ln:L('PET · 100 tubes per rack','PET · 100 أنبوب في الحامل'),
  sp:[['add',L('Lithium heparin','هيبارين الليثيوم')],['mat',L('PET','PET')],['cap',L('Green','أخضر')],['pack',PACK100],['use',L('Plasma for clinical chemistry','بلازما لتحاليل الكيمياء السريرية')]],
  v:[{s:'3',c:'TM201-007-3ML',i:'heparin-4',ok:0},{s:'4',c:'TM201-007-4ML',i:'heparin-4',d:'13 × 75 mm',ok:1}]},
 {id:'citrate', cat:'tubes', brand:'TRUSTMOMED', cap:'#38B6E8', sell:'tube', tube:'std', lv:'34%',
  n:L('Sodium Citrate PT Tubes','أنابيب سترات الصوديوم PT'), ln:L('PET · 100 tubes per rack','PET · 100 أنبوب في الحامل'),
  sp:[['add',L('Sodium citrate','سترات الصوديوم')],['mat',L('PET','PET')],['cap',L('Light blue','أزرق فاتح')],['pack',PACK100],['use',L('Coagulation tests such as PT and APTT','تحاليل التخثر مثل PT و APTT')]],
  v:[{s:'1.8',c:'TM201-005-1.8ML',i:'pt-1-8',d:'13 × 75 mm',ok:1},{s:'4',c:'TM201-005-4ML',i:'pt-1-8',ok:1}]},
 {id:'glucose', cat:'tubes', brand:'TRUSTMOMED', cap:'#98A2AE', sell:'tube', tube:'std', lv:'42%',
  n:L('Glucose Tubes','أنابيب الجلوكوز'), ln:L('PET · 100 tubes per rack','PET · 100 أنبوب في الحامل'),
  sp:[['add',L('Glycolysis inhibitor','مثبط لتحلل الجلوكوز')],['mat',L('PET','PET')],['cap',L('Grey','رمادي')],['pack',PACK100],['use',L('Blood glucose tests','تحاليل سكر الدم')]],
  v:[{s:'3',c:'TM201-006-3ML',i:'glucose-3',d:'13 × 75 mm',ok:1}]},
 {id:'esr', cat:'tubes', brand:'TRUSTMOMED', cap:'#22262B', sell:'tube', tube:'esr', lv:'64%',
  n:L('ESR Tubes, Glass','أنابيب ESR زجاجية'), ln:L('Glass · 100 tubes per rack','زجاج · 100 أنبوب في الحامل'),
  sp:[['add',L('Sodium citrate','سترات الصوديوم')],['mat',L('Glass','زجاج')],['cap',L('Black','أسود')],['pack',PACK100],['use',L('Erythrocyte sedimentation rate (ESR)','سرعة ترسيب كريات الدم الحمراء (ESR)')]],
  v:[{s:'1.8',c:'TM201-004-1.8 G',i:'esr-1-8',d:'8 × 120 mm',ok:1}]},
 {id:'micro-edta', cat:'tubes', brand:'TRUSTMOMED', cap:'#8E44AD', sell:'micro',
  n:L('Micro EDTA K3 Tubes','أنابيب ميكرو EDTA K3'), ln:L('PP · 100 tubes per pack','PP · 100 أنبوب في العبوة'),
  sp:[['add',L('K3 EDTA','EDTA K3')],['mat',L('PP','PP')],['cap',L('Purple','بنفسجي')],['pack',L('100 tubes per pack','100 أنبوب في العبوة')],['use',L('Small blood samples from infants and finger-prick collection','عينات الدم الصغيرة من الرضّع والوخز بالإصبع')]],
  v:[{s:'0.5',c:'TM203-001-0.5 ML',i:'micro-edta',d:'10 × 45 mm',ok:1}]},
 {id:'slides-7101', cat:'micro', brand:'TRUSTMOMED', cap:'#5A7184', sell:'box',
  n:L('Microscope Slides 7101, Plain','شرائح مجهر 7101 سادة'), ln:L('25.4 × 76.2 mm · 1.0–1.2 mm · 45° corners','25.4 × 76.2 مم · 1.0–1.2 مم · زوايا 45°'),
  sp:[['dims',L('25.4 × 76.2 mm','25.4 × 76.2 مم')],['thick',L('1.0–1.2 mm','1.0–1.2 مم')],['corner',L('45° ground corners','زوايا مشطوفة 45°')]],
  v:[{c:'TM206-7101',i:'slides-7101',ok:1}]},
 {id:'slides-7105', cat:'micro', brand:'TRUSTMOMED', cap:'#5A7184', sell:'slide',
  n:L('Microscope Slides 7105, Frosted','شرائح مجهر 7105 بطرف مصنفر'), ln:L('25.4 × 76.2 mm · 90° corners · 50 slides','25.4 × 76.2 مم · زوايا 90° · 50 شريحة'),
  sp:[['dims',L('25.4 × 76.2 mm','25.4 × 76.2 مم')],['thick',L('1.0–1.2 mm','1.0–1.2 مم')],['corner',L('90° corners','زوايا 90°')],['pack',L('50 slides per box','50 شريحة في العلبة')]],
  v:[{c:'TM206-7105',i:'slides-7105',ok:1}]},
 {id:'cover-glass', cat:'micro', brand:'TRUSTMOMED', cap:'#5A7184', sell:'cover',
  n:L('Microscope Cover Glass 22 × 22 mm','أغطية شرائح المجهر 22 × 22 مم'), ln:L('Economical grade · 10 boxes per bag','درجة اقتصادية · 10 علب في الكيس'),
  sp:[['dims',L('22 × 22 mm','22 × 22 مم')],['grade',L('Economical','اقتصادية')],['pack',L('10 boxes per bag','10 علب في الكيس')]],
  v:[{c:'TM206-2222C',i:'cover-glass',ok:1}]},
 {id:'hcg-c23', cat:'tests', brand:'ECOTEST', cap:'#1F5FD6', sell:'test',
  n:L('hCG Rapid Test Device','جهاز اختبار الحمل السريع hCG'), ln:L('HCG-C23 · urine or serum · 25 tests','HCG-C23 · بول أو مصل · 25 اختبار'),
  sp:[['ref',L('HCG-C23','HCG-C23')],['sample',L('Urine or serum','بول أو مصل')],['tests',L('25 tests per box','25 اختبار في العلبة')],['use',L('Detection of hCG for pregnancy testing','الكشف عن هرمون hCG لاختبار الحمل')],IVD],
  v:[{c:'HCG-C23',i:'hcg-c23',ok:1}]},
 {id:'hcg-u35', cat:'tests', brand:'ECOTEST', cap:'#1F5FD6', sell:'single',
  n:L('hCG Midstream Pregnancy Test','اختبار الحمل بطريقة القلم hCG'), ln:L('HCG-U35 · urine · 1 test','HCG-U35 · بول · اختبار واحد'),
  sp:[['ref',L('HCG-U35','HCG-U35')],['sample',L('Urine','بول')],['tests',L('1 test','اختبار واحد')],['use',L('Detection of hCG for pregnancy testing','الكشف عن هرمون hCG لاختبار الحمل')]],
  v:[{c:'HCG-U35',i:'hcg-u35',ok:1}]},
 {id:'hp-f23', cat:'tests', brand:'ECOTEST', cap:'#1F5FD6', sell:'test',
  n:L('H. pylori Antigen Rapid Test','اختبار جرثومة المعدة السريع (مستضد)'), ln:L('HP-F23 · faeces · 25 tests','HP-F23 · براز · 25 اختبار'),
  sp:[['ref',L('HP-F23','HP-F23')],['sample',L('Faeces','براز')],['tests',L('25 tests per box','25 اختبار في العلبة')],['use',L('Detection of H. pylori antigen','الكشف عن مستضد جرثومة المعدة')],IVD],
  v:[{c:'HP-F23',i:'hp-f23',ok:1}]},
 {id:'hp-w23', cat:'tests', brand:'ECOTEST', cap:'#1F5FD6', sell:'test',
  n:L('H. pylori Antibody Rapid Test','اختبار جرثومة المعدة السريع (أجسام مضادة)'), ln:L('HP-W23 · whole blood, serum or plasma · 25 tests','HP-W23 · دم كامل أو مصل أو بلازما · 25 اختبار'),
  sp:[['ref',L('HP-W23','HP-W23')],['sample',L('Whole blood, serum or plasma','دم كامل أو مصل أو بلازما')],['tests',L('25 tests per box','25 اختبار في العلبة')],['use',L('Detection of H. pylori antibodies','الكشف عن الأجسام المضادة لجرثومة المعدة')],IVD],
  v:[{c:'HP-W23',i:'hp-w23',ok:1}]},
 {id:'fob-f23', cat:'tests', brand:'ECOTEST', cap:'#1F5FD6', sell:'test',
  n:L('Faecal Occult Blood Rapid Test','اختبار الدم الخفي في البراز السريع'), ln:L('FOB-F23 · faeces · 25 tests','FOB-F23 · براز · 25 اختبار'),
  sp:[['ref',L('FOB-F23','FOB-F23')],['sample',L('Faeces','براز')],['tests',L('25 tests per box','25 اختبار في العلبة')],['use',L('Detection of hidden blood in stool','الكشف عن الدم الخفي في البراز')],IVD],
  v:[{c:'FOB-F23',i:'fob-f23',ok:1}]},
 {id:'tro-w23', cat:'tests', brand:'ECOTEST', cap:'#1F5FD6', sell:'test',
  n:L('Cardiac Troponin I Rapid Test','اختبار تروبونين القلب I السريع'), ln:L('TRO-W23 · whole blood, serum or plasma · 25 tests','TRO-W23 · دم كامل أو مصل أو بلازما · 25 اختبار'),
  sp:[['ref',L('TRO-W23','TRO-W23')],['sample',L('Whole blood, serum or plasma','دم كامل أو مصل أو بلازما')],['tests',L('25 tests per box','25 اختبار في العلبة')],['use',L('Detection of cardiac troponin I','الكشف عن تروبونين القلب I')],IVD],
  v:[{c:'TRO-W23',i:'tro-w23',ok:1}]},
];
const NB = s => s.replace(/ × /g, '\u00a0×\u00a0').replace(/(\d) (?=(?:mm|mL|tests?|tubes?|slides?|boxes|مم|مل|اختبار|أنبوب|شريحة|علب)(?![\w\u0600-\u06ff]))/g, '$1\u00a0');
const tidy = o => { if (Array.isArray(o)) o.forEach(tidy); else if (o && typeof o === 'object') { if (typeof o.en === 'string' && typeof o.ar === 'string') { o.en = NB(o.en); o.ar = NB(o.ar); } else for (const k in o) { if (k === 'd' && typeof o[k] === 'string') o[k] = NB(o[k]); else tidy(o[k]); } } };
tidy(P);
const F = Object.fromEntries(P.map(f => [f.id, f]));
const M = {}; P.forEach(f => f.v.forEach((v, i) => M[v.c] = {f, i}));
const CATS = [{id:'tubes', n:L('Blood Collection Tubes','أنابيب سحب الدم'), p:L('Vacuum tubes from 0.5 to 9 mL in seven cap colours.','أنابيب مفرغة من 0.5 إلى 9 مل بسبعة ألوان للأغطية.'), im:['gel-clot-5','pt-1-8','edta-4']},
  {id:'micro', n:L('Microscopy','مستلزمات المجهر'), p:L('Plain and frosted slides, and cover glass.','شرائح سادة وبطرف مصنفر، وأغطية شرائح.'), im:['slides-7101','slides-7105']},
  {id:'tests', n:L('Rapid Tests','الاختبارات السريعة'), p:L('hCG, H. pylori, faecal occult blood and troponin I.','الحمل، جرثومة المعدة، الدم الخفي في البراز، والتروبونين I.'), im:['hcg-c23','tro-w23']}];
tidy(CATS);
const TICK = [['Gel & Clot Activator','جل ومنشط تخثر','#F2B200'],['Clot Activator','منشط تخثر','#E0262B'],['EDTA K3','EDTA K3','#8E44AD'],['Lithium Heparin','هيبارين الليثيوم','#1E9E5A'],['Sodium Citrate','سترات الصوديوم','#38B6E8'],['Glucose','الجلوكوز','#98A2AE'],['ESR','ESR','#22262B'],['Micro Tubes','أنابيب ميكرو','#8E44AD'],['Microscope Slides','شرائح المجهر','#5A7184'],['Cover Glass','أغطية الشرائح','#5A7184'],['hCG Pregnancy Tests','اختبارات الحمل hCG','#1F5FD6'],['H. pylori Tests','اختبارات جرثومة المعدة','#1F5FD6'],['Faecal Occult Blood','الدم الخفي في البراز','#1F5FD6'],['Troponin I','التروبونين I','#1F5FD6']];
const TUBES = ['gel-clot','clot','edta','heparin','citrate','glucose','esr'];
const HERO = [['gel-clot',0],['edta',1],['clot',1],['citrate',0],['heparin',1],['hp-w23',0],['slides-7105',0],['glucose',0]];
/* Selling units = the UOM each item is sold in on erppluss (tubes RACK, slides/cover glass/tests Box; HCG-U35 is stocked per single test).
   per = what one unit holds. Customers order from 1 unit (owner, 17 Dec 2026: 1 rack is fine, never pieces). */
const SELL = {
  tube:  {u:'rack', per:100, of:'tube',  lot:1},
  micro: {u:'pack', per:100, of:'tube',  lot:1},
  slide: {u:'box',  per:50,  of:'slide', lot:1},
  box:   {u:'box',  per:0,               lot:1},
  cover: {u:'box',  per:0,               lot:1},
  test:  {u:'box',  per:25,  of:'test',  lot:1},
  single:{u:'test', per:0,               lot:1, note:L('Single-Test Pack','عبوة اختبار منفرد')}};
const WORD = {rack:{en:['rack','racks'],ar:['حامل','حوامل']}, pack:{en:['pack','packs'],ar:['عبوة','عبوات']}, box:{en:['box','boxes'],ar:['علبة','علب']},
  tube:{en:['tube','tubes'],ar:['أنبوب','أنابيب']}, slide:{en:['slide','slides'],ar:['شريحة','شرائح']}, test:{en:['test','tests'],ar:['اختبار','اختبارات']}};
const AR_BY = {rack:'بالحامل', pack:'بالعبوة', box:'بالعلبة', test:'بالاختبار'};

const T = {
en:{brand:'ARWA',tag:'Medical & Laboratory Supplies',nav_products:'Products',nav_guide:'Tube Guide',nav_order:'How to Order',nav_about:'About',nav_contact:'Contact',lang_btn:'العربية',quote:'Quote List',menu:'Menu',
 kick:'Wholesale Laboratory Supplies in Saudi Arabia',h1:['Blood Collection Tubes,','Slides and Rapid Tests','for Labs and Clinics'],
 lead:'Original TRUSTMOMED and ECOTEST products for hospitals, laboratories, clinics and pharmacies. Pick what you need, send us your list and get a quotation.',
 cta1:'Browse Products',cta2:'Request a Quotation',st1:'Products',st2:'In Stock Today',st3:'Tube Types',
 range_h:'Product Range',range_p:'Three ranges from two manufacturers, ready for laboratories, hospitals and clinics.',prods:'Products',
 guide_h:'Choose the Tube by Cap Colour',guide_p:'Tap a tube to see what it is for and which sizes we stock.',
 prod_h:'Products',search:'Search by name or code',all:'All',instock:'In Stock Only',pdf:'Print Catalogue PDF',pdf_f:'Catalogue PDF',cnt:'{n} Products · {s} Sizes',none:'No products match your search.',clear:'Clear Filters',
 in:'In Stock',out:'Out of Stock',add:'Add',add_long:'Add to Quote List',added:'Added',ml:'mL',qty:'Quantity',ask:'Ask About This Product on WhatsApp',rel:'Related Products',code:'Code',view:'View Product',
 order_h:'How to Order',s1h:'Choose Products',s1p:'Add products and quantities to your quote list.',s2h:'Send Your Request',s2p:'Send it from the quote list with your company or personal details, or on WhatsApp.',s3h:'Get Your Quotation',s3p:'Our team replies with prices and delivery details.',
 about_h:'Arwa Abdullah Mohammed Alraba Trading Establishment',about_p:'A Riyadh-based supplier of laboratory consumables and rapid diagnostic tests for hospitals, laboratories, clinics and pharmacies across Saudi Arabia.',
 cr:'Commercial Registration',vat:'VAT Number',addr:'Address',addr_v:'3926 Zahr Al Lulu, Al Rayan District, Riyadh 14212',brands:'Brands',brands_v:'TRUSTMOMED by Ningbo Trustmomed Medical, China · ECOTEST by Assure Tech, China',r1:'Partners Trust Us',r2:'Orders in 2026',r3:'Cities in Saudi Arabia',
 cta_h:'Send Us Your List and Get a Quotation',cta_p:'Add products to your quote list and send it to us, or message us directly on WhatsApp.',wa:'WhatsApp Us',open_quote:'Open Quote List',
 foot_stock:'Stock status comes from our system. Updated 19 December 2026.',
 q_title:'Quote List',q_empty:'Your quote list is empty.',q_empty2:'Add products from the catalogue, then send us the list.',q_browse:'Browse Products',
 f_name:'Your Name',f_org:'Hospital, Lab or Clinic',f_city:'City',f_phone:'Mobile Number',f_notes:'Notes (Optional)',q_send:'Send on WhatsApp',q_copy:'Copy List',q_copied:'List Copied',q_clear:'Clear List',q_remove:'Remove',
 m_title:'Quotation Request',m_name:'Name',m_org:'Facility',m_city:'City',m_phone:'Phone',m_notes:'Notes',m_hello:'Hello, I would like a quotation for laboratory supplies.',m_ask:'Hello, I would like a price for',
 toast:'Added to your quote list',items:'{n} items',
 q_go:'Send Quotation Request',q_sending:'Sending…',ok_h:'Request Sent',ok_p:'Our sales team has your list and will contact you with prices and delivery details.',ok_ref:'Reference',ok_wa:'Send a Copy on WhatsApp',ok_done:'Done',
 e_name:'Please enter your name.',e_org:'Please enter the company name as in the CR.',e_city:'Please enter your city.',e_phone:'Please enter a mobile number we can call or message.',e_items:'Please check the products and quantities in your list.',
 e_vat:'Please enter the 15-digit VAT number (it starts and ends with 3), or tick Not Registered for VAT.',e_cr:'Please enter the 10-digit CR number.',e_bno:'Please enter the 4-digit building number.',e_street:'Please enter the street.',e_district:'Please enter the district.',e_zip:'Please enter the 5-digit postal code.',e_email:'Please enter a valid e-mail address.',e_msg:'Please write your question.',e_type:'Please choose Company or Individual.',
 bt_l:'Request As',bt_co:'Company',bt_in:'Individual',zn:'We require these details for ZATCA e-invoicing of companies: the name as in the CR, VAT number, CR number and national address.',
 f_co:'Company Name (as in CR)',f_vat:'VAT Number',f_cr:'CR Number',f_novat:'Not Registered for VAT',f_addr:'National Address',f_bno:'Building No.',f_street:'Street',f_district:'District',f_zip:'Postal Code',f_email:'E-mail',
 ph_vat:'15 digits, starts and ends with 3',ph_cr:'10 digits',ph_bno:'4 digits',ph_zip:'5 digits',m_type:'Request as',m_novat:'Not registered for VAT',
 eq_h:'Send an Enquiry',eq_p:'Not ready for a quotation? Ask us anything and we will reply by phone or e-mail.',f_eorg:'Company (Optional)',f_msg:'Your Question',eq_go:'Send Enquiry',
 eq_ok:'Thank you. Your enquiry {ref} has reached our team. We will reply by phone or e-mail.',eq_already:'This enquiry has been sent. Change your question to send another one.',
 eq_fail:'We could not send the enquiry online just now. Please send it on WhatsApp.',eq_wa:'Hello, I have a question about your laboratory supplies:',
 e_net:'We could not send the request online just now. Please send the same list on WhatsApp.',e_prev:'This preview cannot connect to erppluss. On the live website the request goes straight into erppluss. You can still send it on WhatsApp.',
 k:{add:'Additive',mat:'Material',cap:'Cap Colour',pack:'Pack',use:'Used For',dim:'Tube Size',vol:'Volume',dims:'Size',thick:'Thickness',corner:'Corners',grade:'Grade',ref:'REF',sample:'Sample',tests:'Tests',ivd:'Intended Use'}},
ar:{brand:'أروى',tag:'للمستلزمات الطبية والمخبرية',nav_products:'المنتجات',nav_guide:'دليل الأنابيب',nav_order:'طريقة الطلب',nav_about:'من نحن',nav_contact:'تواصل معنا',lang_btn:'English',quote:'قائمة عرض السعر',menu:'القائمة',
 kick:'توريد مستلزمات المختبرات بالجملة في السعودية',h1:['أنابيب سحب الدم،','الشرائح والاختبارات السريعة','للمختبرات والعيادات'],
 lead:'منتجات TRUSTMOMED و ECOTEST الأصلية للمستشفيات والمختبرات والعيادات والصيدليات. اختر ما تحتاجه، وأرسل لنا القائمة، واحصل على عرض السعر.',
 cta1:'تصفح المنتجات',cta2:'اطلب عرض سعر',st1:'منتجات',st2:'متوفرة اليوم',st3:'أنواع من الأنابيب',
 range_h:'مجموعة المنتجات',range_p:'ثلاث فئات من مصنّعَين، جاهزة للمختبرات والمستشفيات والعيادات.',prods:'منتجات',
 guide_h:'اختر الأنبوب حسب لون الغطاء',guide_p:'اضغط على الأنبوب لمعرفة استخدامه والمقاسات المتوفرة لدينا.',
 prod_h:'المنتجات',search:'ابحث بالاسم أو الرمز',all:'الكل',instock:'المتوفر فقط',pdf:'طباعة كتالوج PDF',pdf_f:'كتالوج PDF',cnt:'المنتجات: {n} · المقاسات: {s}',none:'لا توجد منتجات مطابقة لبحثك.',clear:'مسح الفلاتر',
 in:'متوفر',out:'غير متوفر',add:'أضف',add_long:'أضف إلى قائمة عرض السعر',added:'تمت الإضافة',ml:'مل',qty:'الكمية',ask:'اسأل عن هذا المنتج عبر واتساب',rel:'منتجات ذات صلة',code:'الرمز',view:'عرض المنتج',
 order_h:'طريقة الطلب',s1h:'اختر المنتجات',s1p:'أضف المنتجات والكميات إلى قائمة عرض السعر.',s2h:'أرسل طلبك',s2p:'أرسله من قائمة عرض السعر مع بيانات منشأتك أو بياناتك الشخصية، أو عبر واتساب.',s3h:'استلم عرض السعر',s3p:'يرد فريقنا بالأسعار وتفاصيل التوصيل.',
 about_h:'مؤسسة أروى عبدالله محمد الربع للتجارة',about_p:'مورّد في الرياض لمستلزمات المختبرات والاختبارات التشخيصية السريعة للمستشفيات والمختبرات والعيادات والصيدليات في جميع أنحاء المملكة.',
 cr:'السجل التجاري',vat:'الرقم الضريبي',addr:'العنوان',addr_v:'3926 زهر اللؤلؤ، حي الريان، الرياض 14212',brands:'العلامات التجارية',brands_v:'TRUSTMOMED من Ningbo Trustmomed Medical، الصين · ECOTEST من Assure Tech، الصين',r1:'شريك يثق بنا',r2:'طلب في 2026',r3:'مدن في المملكة',
 cta_h:'أرسل لنا قائمتك واحصل على عرض السعر',cta_p:'أضف المنتجات إلى قائمة عرض السعر وأرسلها لنا، أو راسلنا مباشرة عبر واتساب.',wa:'راسلنا عبر واتساب',open_quote:'افتح قائمة عرض السعر',
 foot_stock:'حالة التوفر من نظامنا. آخر تحديث 19 ديسمبر 2026.',
 q_title:'قائمة عرض السعر',q_empty:'قائمة عرض السعر فارغة.',q_empty2:'أضف المنتجات من الكتالوج، ثم أرسل لنا القائمة.',q_browse:'تصفح المنتجات',
 f_name:'الاسم',f_org:'المستشفى أو المختبر أو العيادة',f_city:'المدينة',f_phone:'رقم الجوال',f_notes:'ملاحظات (اختياري)',q_send:'أرسل عبر واتساب',q_copy:'نسخ القائمة',q_copied:'تم نسخ القائمة',q_clear:'مسح القائمة',q_remove:'حذف',
 m_title:'طلب عرض سعر',m_name:'الاسم',m_org:'المنشأة',m_city:'المدينة',m_phone:'الجوال',m_notes:'ملاحظات',m_hello:'مرحبًا، أرغب في عرض سعر لمستلزمات المختبر.',m_ask:'مرحبًا، أرغب في معرفة سعر',
 toast:'تمت الإضافة إلى قائمة عرض السعر',items:'عدد الأصناف: {n}',
 q_go:'أرسل طلب عرض السعر',q_sending:'جارٍ الإرسال…',ok_h:'تم إرسال الطلب',ok_p:'وصلت قائمتك إلى فريق المبيعات، وسنتواصل معك بالأسعار وتفاصيل التوصيل.',ok_ref:'الرقم المرجعي',ok_wa:'أرسل نسخة عبر واتساب',ok_done:'تم',
 e_name:'يرجى إدخال الاسم.',e_org:'يرجى إدخال اسم المنشأة كما في السجل التجاري.',e_city:'يرجى إدخال المدينة.',e_phone:'يرجى إدخال رقم جوال للتواصل معك.',e_items:'يرجى مراجعة المنتجات والكميات في القائمة.',
 e_vat:'يرجى إدخال الرقم الضريبي المكوّن من 15 رقمًا (يبدأ وينتهي بالرقم 3)، أو اختيار «غير مسجلة في ضريبة القيمة المضافة».',e_cr:'يرجى إدخال رقم السجل التجاري المكوّن من 10 أرقام.',e_bno:'يرجى إدخال رقم المبنى المكوّن من 4 أرقام.',e_street:'يرجى إدخال اسم الشارع.',e_district:'يرجى إدخال اسم الحي.',e_zip:'يرجى إدخال الرمز البريدي المكوّن من 5 أرقام.',e_email:'يرجى إدخال بريد إلكتروني صحيح.',e_msg:'يرجى كتابة سؤالك.',e_type:'يرجى اختيار شركة أو فرد.',
 bt_l:'نوع الطلب',bt_co:'شركة أو مؤسسة',bt_in:'فرد',zn:'نحتاج هذه البيانات لإصدار الفاتورة الإلكترونية للشركات حسب متطلبات هيئة الزكاة والضريبة والجمارك (زاتكا): الاسم كما في السجل التجاري، والرقم الضريبي، ورقم السجل التجاري، والعنوان الوطني.',
 f_co:'اسم المنشأة (كما في السجل التجاري)',f_vat:'الرقم الضريبي',f_cr:'رقم السجل التجاري',f_novat:'غير مسجلة في ضريبة القيمة المضافة',f_addr:'العنوان الوطني',f_bno:'رقم المبنى',f_street:'الشارع',f_district:'الحي',f_zip:'الرمز البريدي',f_email:'البريد الإلكتروني',
 ph_vat:'15 رقمًا، يبدأ وينتهي بالرقم 3',ph_cr:'10 أرقام',ph_bno:'4 أرقام',ph_zip:'5 أرقام',m_type:'نوع الطلب',m_novat:'غير مسجلة في ضريبة القيمة المضافة',
 eq_h:'أرسل استفسارًا',eq_p:'لست جاهزًا لطلب عرض سعر؟ اسألنا عن أي شيء، وسنرد عليك هاتفيًا أو عبر البريد الإلكتروني.',f_eorg:'المنشأة (اختياري)',f_msg:'سؤالك',eq_go:'أرسل الاستفسار',
 eq_ok:'شكرًا لك. وصل استفسارك {ref} إلى فريقنا، وسنرد عليك هاتفيًا أو عبر البريد الإلكتروني.',eq_already:'تم إرسال هذا الاستفسار. غيّر سؤالك لإرسال استفسار آخر.',
 eq_fail:'تعذّر إرسال الاستفسار عبر الموقع الآن. يرجى إرساله عبر واتساب.',eq_wa:'مرحبًا، لدي سؤال عن مستلزمات المختبر لديكم:',
 e_net:'تعذّر إرسال الطلب عبر الموقع الآن. يرجى إرسال القائمة نفسها عبر واتساب.',e_prev:'هذه المعاينة لا تتصل بنظام erppluss. في الموقع الفعلي يصل الطلب مباشرة إلى erppluss. ويمكنك إرساله عبر واتساب.',
 k:{add:'المادة المضافة',mat:'المادة',cap:'لون الغطاء',pack:'العبوة',use:'الاستخدام',dim:'مقاس الأنبوب',vol:'الحجم',dims:'المقاس',thick:'السماكة',corner:'الزوايا',grade:'الدرجة',ref:'الرمز المرجعي',sample:'العينة',tests:'عدد الاختبارات',ivd:'الاستخدام المقصود'}}
};

/* ---------- state ---------- */
let lang = store.get('arwa_lang', 'en'); if (!T[lang]) lang = 'en';
let quote = store.get('arwa_quote', []).filter(q => M[q.c] && q.q > 0);
const sel = {}; P.forEach(f => sel[f.id] = f.def || 0);
const filt = {q:'', cat:'all', inOnly:false};
let tubeSel = 'gel-clot', modalId = null, heroI = 0, heroTimer = 0;
const t = k => T[lang][k];
const vol = s => s ? `${s} ${t('ml')}` : '';
const dm = d => d ? (lang === 'ar' ? d.replace('mm', 'مم') : d) : '';
const fname = (f, v) => f.n[lang] + (v.s ? ` ${vol(v.s)}` : '');
const nf = n => Number(n).toLocaleString('en-US');
const wd = (k, n) => { const w = WORD[k][lang]; return lang === 'ar' ? w[n >= 3 && n <= 10 ? 1 : 0] : w[n === 1 ? 0 : 1]; };
const SL = f => SELL[f.sell];
const unitW = (f, n) => wd(SL(f).u, n);
const holds = (f, n) => { const s = SL(f); return s.per ? `${nf(n * s.per)} ${wd(s.of, n * s.per)}` : ''; };
const qtyW = (f, n) => `${nf(n)} ${unitW(f, n)}` + (SL(f).per ? ` (${holds(f, n)})` : '');
const unitLine = (f, n) => unitW(f, n) + (SL(f).per ? ` = ${holds(f, n)}` : '');
const soldTxt = f => { const s = SL(f);
  const by = s.note ? s.note[lang] : lang === 'ar' ? `البيع ${AR_BY[s.u]}` + (s.per ? ` (${s.per} ${wd(s.of, s.per)} لكل ${wd(s.u, 1)})` : '')
    : `Sold by the ${wd(s.u, 1)}` + (s.per ? ` of ${s.per} ${wd(s.of, s.per)}` : '');
  return by; };
const stepQ = (f, v, dir) => { const l = SL(f).lot; return dir > 0 ? (Math.floor(v / l) + 1) * l : (v > l ? (Math.ceil(v / l) - 1) * l : v); };
const spv = (f, k) => (f.sp.find(x => x[0] === k) || [0, {}])[1][lang];
const famOk = f => f.v.some(v => v.ok);
const ICON = {
 plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
 check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 wa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .9c-1-.4-1.9-1.3-2.3-2.3l.9-1-1-2z"/></svg>',
 send:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12L20 4l-6 16-2.5-6.5z"/><path d="M11.5 13.5L20 4"/></svg>'};
const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

/* ---------- static text ---------- */
function applyText(){
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-t]').forEach(el => { const v = t(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
  $('#h1').innerHTML = t('h1').map(x => `<span class="ln"><span>${esc(x)}</span></span>`).join(' ');
  $('#q').placeholder = t('search'); $('#q').setAttribute('aria-label', t('search'));
  $$('[data-ph]').forEach(el => el.placeholder = t(el.dataset.ph));
  $('#wa-main').href = $('#fab').href = waLink(t('m_hello'));
  $('#pdfb').href = $('#pdff').href = `pdf/Arwa-Medical-Catalogue-${lang === 'ar' ? 'AR' : 'EN'}.pdf`;   // printable A4 catalogue (tools/make_catalogue_pdf.py)
  $('#sprev').setAttribute('aria-label', lang === 'ar' ? 'السابق' : 'Previous');
  $('#snext').setAttribute('aria-label', lang === 'ar' ? 'التالي' : 'Next');
  $('#drx').setAttribute('aria-label', lang === 'ar' ? 'إغلاق' : 'Close');
  $('#st-in').textContent = $('#st-in').dataset.count = P.reduce((a, f) => a + f.v.filter(v => v.ok).length, 0);
}

/* ---------- ticker ---------- */
function renderTicker(){
  const one = TICK.map(x => `<span><i style="--c:${x[2]}"></i>${esc(lang === 'ar' ? x[1] : x[0])}</span>`).join('');
  $('#tk').innerHTML = one + one;
}

/* ---------- categories ---------- */
function renderCats(){
  $('#cats').innerHTML = CATS.map((c, i) => {
    const n = P.filter(f => f.cat === c.id).reduce((a, f) => a + f.v.length, 0);
    return `<button type="button" class="cat rv${i === 0 ? ' big' : ''}" style="--d:${i}" data-cat="${c.id}">
      <span class="pl">${c.im.map(m => `<img src="${IMG(m, 480)}" alt="" loading="lazy">`).join('')}</span>
      <span class="ct"><span><span class="h3">${esc(c.n[lang])}</span><span class="p">${esc(c.p[lang])}</span><span class="n">${n} ${esc(t('prods'))}</span></span><span class="go">${ICON.arrow}</span></span>
    </button>`;
  }).join('');
}

/* ---------- tube guide ---------- */
function renderRack(){
  $('#rack').innerHTML = TUBES.map(id => { const f = F[id];
    return `<button type="button" class="tube${f.tube === 'gel' ? ' gelt' : ''}${f.tube === 'esr' ? ' esr' : ''}" style="--c:${f.cap};--lv:${tubeSel === id ? f.lv : '22%'}" data-tube="${id}" aria-pressed="${tubeSel === id}" aria-label="${esc(f.n[lang])}">
      <span class="cp"></span><span class="gb"><span class="gel"></span><span class="fl"></span><span class="lb"></span></span></button>`; }).join('');
  $('#rack').classList.add('has');
  renderGP(false);
}
function renderGP(anim){
  const f = F[tubeSel], k = T[lang].k;
  const gp = $('#gp');
  gp.innerHTML = `<div class="gt"><span class="sw8" style="--c:${f.cap}"></span><div><small style="color:#9fb3c8">${esc(spv(f, 'cap'))}</small><h3>${esc(f.n[lang])}</h3></div></div>
    <dl><div><dt>${esc(k.add)}</dt><dd>${esc(spv(f, 'add'))}</dd></div><div><dt>${esc(k.use)}</dt><dd>${esc(spv(f, 'use'))}</dd></div>
    <div><dt>${esc(k.vol)}</dt><dd class="sz">${f.v.map(v => `<span class="${v.ok ? '' : 'oos'}">${esc(vol(v.s))}</span>`).join('')}</dd></div></dl>
    <button type="button" class="btn" data-open="${f.id}">${esc(t('view'))}${ICON.arrow}</button>`;
  if (anim && !RM){ gp.classList.remove('swap'); void gp.offsetWidth; gp.classList.add('swap'); }
}
function pickTube(id){
  tubeSel = id;
  $$('#rack .tube').forEach(b => { const on = b.dataset.tube === id; b.setAttribute('aria-pressed', on); b.style.setProperty('--lv', on ? F[b.dataset.tube].lv : '22%'); });
  renderGP(true);
}

/* ---------- catalogue ---------- */
function renderChips(){
  const all = [{id:'all', n:L(T.en.all, T.ar.all)}, ...CATS];
  $('#chips').innerHTML = '<span class="pill" id="pill"></span>' + all.map(c => {
    const n = c.id === 'all' ? P.length : P.filter(f => f.cat === c.id).length;
    return `<button type="button" data-chip="${c.id}" aria-pressed="${filt.cat === c.id}">${esc(c.n[lang])}<span class="k">${n}</span></button>`; }).join('');
  requestAnimationFrame(movePill);
}
function movePill(){
  const b = $(`#chips [data-chip="${filt.cat}"]`), p = $('#pill');
  if (!b || !p) return;
  p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px';
}
function matches(f){
  if (filt.cat !== 'all' && f.cat !== filt.cat) return false;
  if (filt.inOnly && !famOk(f)) return false;
  const q = filt.q.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q) return true;
  const hay = [f.n.en, f.n.ar, f.brand, f.ln.en, f.ln.ar, ...f.v.map(v => v.c + ' ' + (v.s || '') + 'ml')].join(' ').replace(/\u00a0/g, ' ').toLowerCase();
  return q.split(' ').every(w => hay.includes(w));
}
function cardHTML(f, i){
  const vi = sel[f.id], v = f.v[vi], inQ = quote.find(q => q.c === v.c);
  return `<article class="card" style="--cap:${f.cap};--d:${i % 4}" data-id="${f.id}">
    <button type="button" class="pic" data-open="${f.id}" aria-label="${esc(fname(f, v))}"><img src="${IMG(v.i, 480)}" srcset="${IMG(v.i, 480)} 480w, ${IMG(v.i, 800)} 800w" sizes="(max-width:600px) 92vw, 300px" alt="${esc(fname(f, v))}" loading="lazy"><span class="capd"></span>${v.s ? `<span class="vol">${esc(vol(v.s))}</span>` : ''}</button>
    <div class="info">
      <div class="meta"><span class="brand">${f.brand}</span><span class="st${v.ok ? '' : ' no'}">${esc(t(v.ok ? 'in' : 'out'))}</span></div>
      <h3><button type="button" data-open="${f.id}">${esc(f.n[lang])}</button></h3>
      <p class="spec">${esc([dm(v.d), f.ln[lang]].filter(Boolean).join(' · '))}</p>
      ${f.v.length > 1 ? `<div class="sizes" role="group" aria-label="${esc(T[lang].k.vol)}">${f.v.map((x, j) => `<button type="button" class="${x.ok ? '' : 'oos'}" data-size="${f.id}:${j}" aria-pressed="${j === vi}">${esc(vol(x.s))}</button>`).join('')}</div>` : ''}
      <div class="cf"><span class="code">${esc(v.c)}</span><button type="button" class="add${inQ ? ' in' : ''}" data-add="${f.id}">${inQ ? ICON.check + esc(t('added')) : ICON.plus + esc(t('add'))}</button></div>
    </div></article>`;
}
function renderGrid(anim){
  const list = P.filter(matches);
  const grid = $('#grid');
  grid.innerHTML = list.map(cardHTML).join('');
  $('#empty').hidden = list.length > 0;
  $('#cnt').textContent = t('cnt').replace('{n}', list.length).replace('{s}', list.reduce((a, f) => a + f.v.length, 0));
  if (anim && !RM) $$('.card', grid).forEach((c, i) => c.animate([{opacity:0, transform:'translateY(22px) scale(.97)'}, {opacity:1, transform:'none'}], {duration:600, delay:Math.min(i, 12) * 45, easing:'cubic-bezier(.2,.8,.2,1)', fill:'backwards'}));
}
function refreshCard(id){
  const old = $(`#grid .card[data-id="${id}"]`); if (!old) return;
  const i = [...old.parentNode.children].indexOf(old);
  old.insertAdjacentHTML('afterend', cardHTML(F[id], i)); old.remove();
  const nc = $(`#grid .card[data-id="${id}"]`);
  if (!RM) nc.querySelector('.pic img').animate([{opacity:.2, transform:'scale(.94)'}, {opacity:1, transform:'none'}], {duration:450, easing:'cubic-bezier(.2,.8,.2,1)'});
}

/* ---------- product modal ---------- */
function modalHTML(f){
  const vi = sel[f.id], v = f.v[vi], k = T[lang].k;
  const rows = [];
  if (v.s) rows.push([k.vol, vol(v.s)]);
  if (v.d) rows.push([k.dim, dm(v.d)]);
  f.sp.forEach(([key, val]) => rows.push([k[key], val[lang]]));
  const rel = P.filter(x => x.cat === f.cat && x.id !== f.id).slice(0, 6);
  const ask = `${t('m_ask')}: ${fname(f, v)} (${v.c})`;
  return `<button type="button" class="mx" data-close aria-label="${lang === 'ar' ? 'إغلاق' : 'Close'}">${ICON.close}</button>
   <div class="mpic" id="mpic"><img id="mimg" src="${IMG(v.i, 800)}" alt="${esc(fname(f, v))}"><span class="lens" id="lens" style="background-image:url('${IMG(v.i, 800)}')"></span><span class="capd" style="--cap:${f.cap};background:${f.cap}"></span></div>
   <div class="minfo">
     <div class="meta"><span class="brand">${f.brand}</span><span class="st${v.ok ? '' : ' no'}">${esc(t(v.ok ? 'in' : 'out'))}</span></div>
     <h2 id="mname">${esc(f.n[lang])}</h2>
     <span class="code">${esc(t('code'))}: ${esc(v.c)}</span>
     ${f.v.length > 1 ? `<div class="sizes" role="group" aria-label="${esc(k.vol)}">${f.v.map((x, j) => `<button type="button" class="${x.ok ? '' : 'oos'}" data-msize="${j}" aria-pressed="${j === vi}">${esc(vol(x.s))}</button>`).join('')}</div>` : ''}
     <dl class="specs">${rows.map(r => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>
     <div class="buy"><div class="stp"><button type="button" data-mq="-1" aria-label="-">−</button><input id="mqty" type="number" inputmode="numeric" min="1" step="1" value="${SL(f).lot}" aria-label="${esc(t('qty'))}"><button type="button" data-mq="1" aria-label="+">+</button></div><span class="unit" id="munit">${esc(unitLine(f, SL(f).lot))}</span>
       <button type="button" class="btn" data-madd>${ICON.plus}<span>${esc(t('add_long'))}</span></button>
       <p class="sold">${esc(soldTxt(f))}</p></div>
     <a class="ask" href="${waLink(ask)}" target="_blank" rel="noopener">${ICON.wa}${esc(t('ask'))}</a>
   </div>
   ${rel.length ? `<div class="rel"><h3>${esc(t('rel'))}</h3><div class="rl">${rel.map(r => { const rv = r.v[sel[r.id]]; return `<button type="button" data-open="${r.id}"><img src="${IMG(rv.i, 480)}" alt="" loading="lazy"><span>${esc(r.n[lang])}</span></button>`; }).join('')}</div></div>` : ''}`;
}
function openModal(id, fromEl){
  const f = F[id]; if (!f) return;
  const ov = $('#ov'), mod = $('#mod');
  const swap = () => { mod.innerHTML = modalHTML(f); mod.scrollTop = 0; bindLens(); };
  const already = ov.classList.contains('open');
  modalId = id;
  if (location.hash !== '#p-' + id) history.replaceState(null, '', '#p-' + id);
  const img = fromEl && fromEl.querySelector ? (fromEl.querySelector('img.on') || fromEl.querySelector('img')) : null;
  if (!already && img && document.startViewTransition && !RM){
    img.style.viewTransitionName = 'pimg';
    document.startViewTransition(() => { img.style.viewTransitionName = ''; swap(); $('#mimg').style.viewTransitionName = 'pimg'; ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false'); })
      .finished.finally(() => { const m = $('#mimg'); if (m) m.style.viewTransitionName = ''; });
  } else {
    if (already && !RM){ mod.animate([{opacity:1}, {opacity:0}], {duration:140}).onfinish = () => { swap(); mod.animate([{opacity:0, transform:'translateY(10px)'}, {opacity:1, transform:'none'}], {duration:320, easing:'cubic-bezier(.2,.8,.2,1)'}); }; }
    else swap();
    ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false');
  }
  document.body.style.overflow = 'hidden';
  setTimeout(() => mod.focus({preventScroll:true}), 60);
}
function closeModal(){
  const ov = $('#ov'); if (!ov.classList.contains('open')) return;
  ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true'); modalId = null;
  if (!$('#dr').classList.contains('open')) document.body.style.overflow = '';
  if (location.hash.startsWith('#p-')) history.replaceState(null, '', location.pathname + location.search);
}
function bindLens(){
  const pic = $('#mpic'), lens = $('#lens'); if (!pic || !HOVER) return;
  pic.addEventListener('pointermove', e => { const r = pic.getBoundingClientRect(); lens.style.backgroundPosition = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; });
}

/* ---------- quote ---------- */
function saveQuote(){ store.set('arwa_quote', quote); }
function addQuote(code, n, fromImg){
  const it = quote.find(q => q.c === code);
  if (it) it.q += n; else quote.push({c:code, q:n});
  saveQuote(); renderQuote(); badge(true);
  if (fromImg) fly(fromImg);
  toast(`${t('toast')}: ${fname(M[code].f, M[code].f.v[M[code].i])} × ${qtyW(M[code].f, n)}`);
}
function badge(bump){
  const n = quote.length, b = $('#qn');
  b.hidden = n === 0; b.textContent = n;
  if (bump && !RM){ b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}
function quoteText(){
  const val = id => $('#' + id).value.trim(), co = btype === 'company', lines = [`*${t('m_title')}*`];
  const add = (k, v) => { if (v) lines.push(`${t(k)}: ${v}`); };
  add('m_type', t(co ? 'bt_co' : 'bt_in'));
  if (co){
    add('f_co', val('q-org'));
    add('f_vat', $('#q-novat').checked ? t('m_novat') : val('q-vat'));
    add('f_cr', val('q-cr'));
    add('f_addr', ['q-bno', 'q-street', 'q-district', 'q-city', 'q-zip'].map(val).filter(Boolean).join(lang === 'ar' ? '، ' : ', '));
  }
  add('m_name', val('q-name')); add('m_phone', val('q-phone'));
  if (co) add('f_email', val('q-email'));
  lines.push('');
  quote.forEach((q, i) => { const {f, i: vi} = M[q.c], v = f.v[vi]; lines.push(`${i + 1}. ${fname(f, v)} (${v.c}) × ${qtyW(f, q.q)}`); });
  if (val('q-notes')) lines.push('', `${t('m_notes')}: ${val('q-notes')}`);
  return lines.join('\n');
}
function updateSend(){
  const a = $('#q-send');
  a.href = waLink(quoteText());
  a.setAttribute('aria-disabled', quote.length ? 'false' : 'true');
  if ($('#q-go').getAttribute('aria-busy') !== 'true') $('#q-go').disabled = !quote.length;
}
function renderQuote(){
  const empty = quote.length === 0;
  $('#qe').hidden = !empty || sentView; $('#qf').hidden = empty || sentView;
  $('#dn').textContent = empty ? '' : `(${quote.length})`;
  $('#ql').innerHTML = quote.map(q => { const {f, i} = M[q.c], v = f.v[i];
    return `<li data-c="${esc(q.c)}"><img src="${IMG(v.i, 480)}" alt=""><div><b>${esc(fname(f, v))}</b><small>${esc(v.c)}</small>${v.ok ? '' : `<small class="no">${esc(t('out'))}</small>`}</div>
      <div class="qr"><div class="stp"><button type="button" data-qq="-1" aria-label="-">−</button><input type="number" min="1" inputmode="numeric" value="${q.q}" data-qi aria-label="${esc(t('qty'))}"><button type="button" data-qq="1" aria-label="+">+</button></div>
      <small>${esc(unitLine(f, q.q))}</small><button type="button" class="rm" data-rm>${esc(t('q_remove'))}</button></div></li>`; }).join('');
  updateSend(); badge(false);
  $$('#grid .card').forEach(c => { const f = F[c.dataset.id], v = f.v[sel[f.id]], inQ = quote.some(q => q.c === v.c), b = c.querySelector('.add');
    if (b && b.classList.contains('in') !== inQ){ b.classList.toggle('in', inQ); b.innerHTML = inQ ? ICON.check + esc(t('added')) : ICON.plus + esc(t('add')); } });
}
function openDrawer(){
  $('#dr').classList.add('open'); $('#dbk').classList.add('open'); $('#dr').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden'; setTimeout(() => $('#drx').focus(), 80);
}
function closeDrawer(){
  $('#dr').classList.remove('open'); $('#dbk').classList.remove('open'); $('#dr').setAttribute('aria-hidden', 'true');
  if (!$('#ov').classList.contains('open')) document.body.style.overflow = '';
  setTimeout(resetSent, 560);
}

/* ---------- send the request to erppluss ---------- */
/* 22 Dec 2026 (owner): a quotation request is made as a Company - everything a ZATCA standard tax invoice needs, all
   mandatory (name as in the CR, VAT number or "not registered for VAT", CR number, national address, e-mail) - or as an
   Individual (name + mobile only). erppluss checks the same rules and keeps the details on the Lead for the customer. */
let sentView = false, btype = 'company';
const QF = ['q-org', 'q-vat', 'q-cr', 'q-bno', 'q-street', 'q-district', 'q-city', 'q-zip', 'q-name', 'q-phone', 'q-email', 'q-notes'];
const FIELD = {org:'q-org', vat:'q-vat', cr:'q-cr', bno:'q-bno', street:'q-street', district:'q-district', city:'q-city', zip:'q-zip', name:'q-name', phone:'q-phone', email:'q-email'};
const ERRK = {'q-org':'e_org', 'q-vat':'e_vat', 'q-cr':'e_cr', 'q-bno':'e_bno', 'q-street':'e_street', 'q-district':'e_district', 'q-city':'e_city', 'q-zip':'e_zip', 'q-name':'e_name', 'q-phone':'e_phone', 'q-email':'e_email'};
/* digits typed on any keyboard (Arabic-Indic, Persian) -> 0-9, everything else dropped */
const digitsOf = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '');
const emailOk = s => /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z0-9][a-z0-9-]*[a-z0-9]$/i.test(s);
function saveForm(){ const o = {type:btype, novat:$('#q-novat').checked}; QF.forEach(id => o[id.slice(2)] = $('#' + id).value); store.set('arwa_form', o); }
function novatSync(){ const n = $('#q-novat').checked; $('#q-vat').disabled = n; $('#q-vatw').classList.toggle('off', n); if (n) $('#q-vat').removeAttribute('aria-invalid'); }
function setBt(v, boot){
  btype = v === 'individual' ? 'individual' : 'company';
  const co = btype === 'company';
  $$('#q-bt [data-bt]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.bt === btype)));
  $('#q-co').hidden = $('#q-zn').hidden = $('#q-emw').hidden = !co;
  if (!boot){ qErr(''); saveForm(); updateSend(); }
}
function qErr(msg, field, hl){
  const p = $('#q-err'); p.textContent = msg || ''; p.hidden = !msg;
  $$('#qf [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  if (field){ const el = $('#' + field); el.setAttribute('aria-invalid', 'true'); el.focus(); }
  $('#q-send').classList.toggle('hl', !!hl);
}
function busy(on){
  const b = $('#q-go'); b.setAttribute('aria-busy', on ? 'true' : 'false'); b.disabled = on || !quote.length;
  b.innerHTML = on ? `<span class="spin" aria-hidden="true"></span><span>${esc(t('q_sending'))}</span>` : `${ICON.send}<span data-t="q_go">${esc(t('q_go'))}</span>`;
}
function showSent(ref, text){
  sentView = true;
  $('#qe').hidden = $('#ql').hidden = $('#qf').hidden = $('#df').hidden = true;
  $('#ok-ref').hidden = !ref; $('#ok-refv').textContent = ref || '';
  $('#ok-wa').href = waLink((ref ? `${t('ok_ref')}: ${ref}\n` : '') + text);
  $('#qok').hidden = false; $('#dn').textContent = '';
  setTimeout(() => $('#ok-done').focus(), 60);
}
function resetSent(){
  if (!sentView || $('#dr').classList.contains('open')) return;
  sentView = false; $('#qok').hidden = true; $('#ql').hidden = false; $('#df').hidden = false; renderQuote();
}
async function sendQuote(){
  if (!quote.length) return;
  const v = id => $('#' + id).value.trim(), co = btype === 'company', nv = $('#q-novat').checked, ph = digitsOf(v('q-phone'));
  let bad = '';
  if (co){
    if (v('q-org').length < 2) bad = 'q-org';
    else if (!nv && !/^3\d{13}3$/.test(digitsOf(v('q-vat')))) bad = 'q-vat';
    else if (digitsOf(v('q-cr')).length !== 10) bad = 'q-cr';
    else if (digitsOf(v('q-bno')).length !== 4) bad = 'q-bno';
    else if (v('q-street').length < 2) bad = 'q-street';
    else if (v('q-district').length < 2) bad = 'q-district';
    else if (v('q-city').length < 2) bad = 'q-city';
    else if (digitsOf(v('q-zip')).length !== 5) bad = 'q-zip';
  }
  if (!bad && v('q-name').length < 2) bad = 'q-name';
  if (!bad && (ph.length < 9 || ph.length > 15)) bad = 'q-phone';
  if (!bad && co && !emailOk(v('q-email'))) bad = 'q-email';
  if (bad){ qErr(t(ERRK[bad]), bad); return; }
  qErr('');
  busy(true);
  const text = quoteText();
  const fd = {kind:'quote', ctype:btype, name:v('q-name'), phone:v('q-phone'), notes:v('q-notes'), lang, src:SRC,
    website:$('#q-web').value, items:JSON.stringify(quote.map(q => ({c:q.c, q:q.q})))};
  if (co) Object.assign(fd, {org:v('q-org'), vat:nv ? '' : v('q-vat'), novat:nv ? '1' : '', cr:v('q-cr'), bno:v('q-bno'), street:v('q-street'),
    district:v('q-district'), city:v('q-city'), zip:v('q-zip'), email:v('q-email')});
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(API, {method:'POST', body:new URLSearchParams(fd), credentials:'omit', signal:ctl.signal});
    const m = (await r.json()).message;
    if (m && m.ok){ quote = []; saveQuote(); busy(false); renderQuote(); showSent(m.ref, text); return; }
    if (m && FIELD[m.err]) qErr(t(ERRK[FIELD[m.err]]), FIELD[m.err]);
    else if (m && m.err === 'items') qErr(t('e_items'));
    else if (m && m.err === 'ctype') qErr(t('e_type'));
    else qErr(t(PREVIEW ? 'e_prev' : 'e_net'), null, true);
  } catch (err) { qErr(t(PREVIEW ? 'e_prev' : 'e_net'), null, true); }
  finally { clearTimeout(tm); if ($('#q-go').getAttribute('aria-busy') === 'true') busy(false); }
}

/* ---------- enquiry (22 Dec 2026): no quotation, just a question -> a Lead in erppluss for the sales team.
   Name, mobile, e-mail and the question are required, so the team can call or write back. ---------- */
const EF = ['e-name', 'e-phone', 'e-email', 'e-org', 'e-msg'];
const EFIELD = {name:'e-name', phone:'e-phone', email:'e-email', notes:'e-msg'};
const EERR = {'e-name':'e_name', 'e-phone':'e_phone', 'e-email':'e_email', 'e-msg':'e_msg'};
let eBusy = false, eLast = null;
const eSig = () => JSON.stringify(EF.map(id => $('#' + id).value.trim()));
function eSay(k, ref, c){ eLast = k ? [k, ref, c] : null; eDraw(); }
function eDraw(){
  const p = $('#e-out'); if (!p) return;
  p.hidden = !eLast; p.className = 'eqm' + (eLast && eLast[2] ? ' ' + eLast[2] : '');
  p.textContent = eLast ? t(eLast[0]).replace('{ref}', eLast[1] ? `\u2066${eLast[1]}\u2069` : '') : '';
}
function eBtn(on){
  const b = $('#e-go'); b.setAttribute('aria-busy', on ? 'true' : 'false');
  b.innerHTML = on ? `<span class="spin" aria-hidden="true"></span><span>${esc(t('q_sending'))}</span>` : `${ICON.send}<span data-t="eq_go">${esc(t('eq_go'))}</span>`;
}
function eState(){
  const sent = store.get('arwa_esent', '') === eSig();
  $('#e-go').disabled = eBusy || sent;
  if (sent && !eLast) eSay('eq_already', '', 'ok');
}
function enqText(){
  const v = id => $('#' + id).value.trim();
  return [t('eq_wa'), v('e-msg'), '', ...[['m_name', 'e-name'], ['m_org', 'e-org'], ['f_email', 'e-email']].filter(x => v(x[1])).map(x => `${t(x[0])}: ${v(x[1])}`)].join('\n');
}
async function sendEnq(){
  if (eBusy || $('#e-go').disabled) return;
  const v = id => $('#' + id).value.trim(), ph = digitsOf(v('e-phone'));
  let bad = '';
  if (v('e-name').length < 2) bad = 'e-name';
  else if (ph.length < 9 || ph.length > 15) bad = 'e-phone';
  else if (!emailOk(v('e-email'))) bad = 'e-email';
  else if (v('e-msg').length < 2) bad = 'e-msg';
  $$('#eq [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  $('#e-wa').hidden = true;
  if (bad){ const el = $('#' + bad); el.setAttribute('aria-invalid', 'true'); el.focus(); eSay(EERR[bad], '', 'bad'); return; }
  const sig = eSig();
  eBusy = true; eState(); eBtn(true); eSay(null);
  let m = null;
  try {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 20000);
    const r = await fetch(API, {method:'POST', credentials:'omit', signal:ctl.signal, body:new URLSearchParams({kind:'enquiry', name:v('e-name'),
      phone:v('e-phone'), email:v('e-email'), org:v('e-org'), notes:v('e-msg'), lang, src:SRC, website:$('#e-web').value})});
    clearTimeout(tm);
    m = r.ok ? (await r.json()).message : null;
  } catch (err) { m = null; }
  eBusy = false; eBtn(false);
  if (m && m.ok){ store.set('arwa_esent', sig); eSay('eq_ok', m.ref, 'ok'); }
  else if (m && EFIELD[m.err]){ const el = $('#' + EFIELD[m.err]); el.setAttribute('aria-invalid', 'true'); el.focus(); eSay(EERR[EFIELD[m.err]], '', 'bad'); }
  else { eSay(PREVIEW ? 'e_prev' : 'eq_fail', '', 'bad'); $('#e-wa').href = waLink(enqText()); $('#e-wa').hidden = false; }
  eState();
}

/* ---------- small effects ---------- */
let toastT = 0;
function toast(msg){ const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2400); }
function fly(img){
  if (RM) return;
  const r = img.getBoundingClientRect(), tgt = $('#qbtn').getBoundingClientRect();
  if (!r.width) return;
  const c = document.createElement('img'); c.src = img.currentSrc || img.src; c.className = 'flyer'; c.alt = '';
  const s = Math.min(r.width, r.height, 220);
  Object.assign(c.style, {left:(r.left + r.width / 2 - s / 2) + 'px', top:(r.top + r.height / 2 - s / 2) + 'px', width:s + 'px', height:s + 'px'});
  document.body.appendChild(c);
  const dx = tgt.left + tgt.width / 2 - (r.left + r.width / 2), dy = tgt.top + tgt.height / 2 - (r.top + r.height / 2);
  c.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${dx * .45}px,${dy * .45 - 90}px) scale(.55)`, opacity:1, offset:.5}, {transform:`translate(${dx}px,${dy}px) scale(.08)`, opacity:.3}], {duration:850, easing:'cubic-bezier(.45,0,.25,1)'}).onfinish = () => c.remove();
}

/* ---------- hero showcase ---------- */
function heroDots(){
  $('#sdots').innerHTML = HERO.map((h, i) => `<button type="button" data-hero="${i}" aria-label="${esc(F[h[0]].n[lang])}" aria-current="${i === heroI}"><i style="--c:${F[h[0]].cap}"></i></button>`).join('');
  $('#odots').innerHTML = HERO.map((h, i) => { const a = (i / HERO.length) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${(50 + 48.5 * Math.cos(a)).toFixed(2)}" cy="${(50 + 48.5 * Math.sin(a)).toFixed(2)}" r="1.5" fill="${F[h[0]].cap}"/>`; }).join('');
}
function heroChips(f, v){
  const k = T[lang].k, ok = v.ok;
  let a, b;
  if (f.cat === 'tubes'){ a = [v.d ? k.dim : k.vol, v.d ? dm(v.d) : vol(v.s)]; b = [k.pack, spv(f, 'pack')]; }
  else if (f.cat === 'tests'){ a = [k.sample, spv(f, 'sample')]; b = [k.tests, spv(f, 'tests')]; }
  else { a = [k.dims, spv(f, 'dims')]; b = [spv(f, 'pack') ? k.pack : k.corner, spv(f, 'pack') || spv(f, 'corner')]; }
  $('#c1k').textContent = a[0]; $('#c1v').textContent = a[1]; $('#c2k').textContent = b[0]; $('#c2v').textContent = b[1];
  const c3 = $('#c3v'); c3.textContent = t(ok ? 'in' : 'out'); c3.className = 'st' + (ok ? '' : ' no');
}
function heroShow(i, first){
  heroI = (i + HERO.length) % HERO.length;
  const [id, vi] = HERO[heroI], f = F[id], v = f.v[vi];
  $('#stage').style.setProperty('--cap', f.cap);
  const plate = $('#plate');
  $$('img', plate).forEach(im => { if (im.dataset.k !== id){ im.classList.remove('on'); im.classList.add('out'); setTimeout(() => im.remove(), 1000); } });
  const im = document.createElement('img'); im.src = IMG(v.i, 800); im.alt = fname(f, v); im.dataset.k = id; plate.appendChild(im);
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add('on')));
  if (im.complete) go(); else im.onload = go;
  const slab = $('#slab');
  const setLab = () => { $('#sbrand').textContent = f.brand; $('#sname').textContent = fname(f, v); heroChips(f, v); slab.classList.remove('fade'); };
  if (first || RM) setLab(); else { slab.classList.add('fade'); setTimeout(setLab, 280); }
  $$('#sdots button').forEach((b, j) => b.setAttribute('aria-current', j === heroI));
  $('#plate').dataset.id = id;
}
function heroPlay(){ clearInterval(heroTimer); if (!RM) heroTimer = setInterval(() => { if (!document.hidden) heroShow(heroI + 1); }, 4200); }

/* ---------- language ---------- */
function renderAll(){
  applyText(); renderTicker(); renderCats(); renderRack(); renderChips(); renderGrid(false); renderQuote(); heroDots();
  const [id, vi] = HERO[heroI]; const f = F[id]; $('#sbrand').textContent = f.brand; $('#sname').textContent = fname(f, f.v[vi]); heroChips(f, f.v[vi]);
  if (modalId) $('#mod').innerHTML = modalHTML(F[modalId]), bindLens();
  observeReveal(); fitHeader(); eDraw();
}
/* header (2026-12-19): the quote list's name stays on one line; when the bar is too narrow for it (small phones, long
   Arabic words) the button shows its icon only, so nothing wraps or runs off the screen */
function fitHeader(){
  const hd = document.querySelector('.hd'); if (!hd) return;
  hd.classList.remove('tight');
  const cs = getComputedStyle(hd), room = hd.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const kids = [...hd.children].filter(e => { const s = getComputedStyle(e); return s.display !== 'none' && s.position !== 'absolute'; });
  const need = kids.reduce((t, e) => t + Math.max(e.getBoundingClientRect().width, e.scrollWidth), 0) + (parseFloat(cs.columnGap) || 0) * (kids.length - 1);
  hd.classList.toggle('tight', need > room + 0.5);
}
function setLang(l){
  if (l === lang) return;
  const run = () => { lang = l; store.set('arwa_lang', l); renderAll(); };
  if (RM){ run(); return; }
  document.body.classList.add('lsw');
  setTimeout(() => { run(); document.body.classList.remove('lsw'); }, 220);
}

/* ---------- reveal + counters ---------- */
let io = null;
function observeReveal(){
  if (!io) return;
  $$('.rv:not(.in)').forEach(el => io.observe(el));
}
function countUp(el){
  const n = +el.dataset.count; if (RM || !n) return;
  const t0 = performance.now(), d = 1400;
  const step = now => { const p = Math.min(1, (now - t0) / d), e = 1 - (1 - p) ** 3; el.textContent = Math.round(n * e); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const tg = e.target.closest('button, a'); if (!tg) { if (e.target === $('#ov')) closeModal(); return; }
  const d = tg.dataset;
  if ('open' in d){ e.preventDefault(); openModal(d.open, tg.closest('.card') || tg); return; }
  if ('close' in d){ closeModal(); return; }
  if (d.size){ const [id, j] = d.size.split(':'); sel[id] = +j; refreshCard(id); return; }
  if (d.add){ const f = F[d.add], v = f.v[sel[f.id]]; const card = tg.closest('.card'); addQuote(v.c, SL(f).lot, card && card.querySelector('.pic img')); return; }
  if ('msize' in d){ sel[modalId] = +d.msize; const f = F[modalId]; $('#mod').innerHTML = modalHTML(f); bindLens(); refreshCard(f.id); return; }
  if (d.mq){ const inp = $('#mqty'), f = F[modalId]; inp.value = Math.max(1, stepQ(f, Math.max(1, Math.round(+inp.value) || 1), +d.mq)); $('#munit').textContent = unitLine(f, +inp.value); return; }
  if ('madd' in d){ const f = F[modalId], v = f.v[sel[f.id]]; addQuote(v.c, Math.max(1, Math.round(+$('#mqty').value) || SL(f).lot), $('#mimg')); refreshCard(f.id); return; }
  if (d.cat){ filt.cat = d.cat; $$('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.chip === d.cat)); movePill(); renderGrid(true); $('#products').scrollIntoView({behavior:RM ? 'auto' : 'smooth'}); return; }
  if (d.chip){ filt.cat = d.chip; $$('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.chip === d.chip)); movePill(); renderGrid(true); return; }
  if (d.tube){ pickTube(d.tube); return; }
  if (d.hero){ heroShow(+d.hero); heroPlay(); return; }
  if ('qopen' in d){ openDrawer(); return; }
  if (d.bt){ setBt(d.bt); return; }
  if (d.qq){ const li = tg.closest('li'), q = quote.find(x => x.c === li.dataset.c); q.q = Math.max(1, stepQ(M[q.c].f, q.q, +d.qq)); saveQuote(); renderQuote(); return; }
  if ('rm' in d){ const li = tg.closest('li'), c = li.dataset.c; const done = () => { quote = quote.filter(x => x.c !== c); saveQuote(); renderQuote(); };
    if (RM) done(); else { li.classList.add('gone'); setTimeout(done, 330); } return; }
  if (tg.id === 'qbrowse'){ closeDrawer(); return; }
  if (tg.closest('#nav') && tg.tagName === 'A'){ $('#top').classList.remove('mopen'); $('#mbtn').setAttribute('aria-expanded', 'false'); }
});
$('#ov').addEventListener('click', e => { if (e.target.id === 'ov') closeModal(); });
$('#dbk').addEventListener('click', closeDrawer);
$('#drx').addEventListener('click', closeDrawer);
$('#lang').addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));
$('#mbtn').addEventListener('click', () => { const o = $('#top').classList.toggle('mopen'); $('#mbtn').setAttribute('aria-expanded', o); });
$('#sprev').addEventListener('click', () => { heroShow(heroI - (lang === 'ar' ? -1 : 1)); heroPlay(); });
$('#snext').addEventListener('click', () => { heroShow(heroI + (lang === 'ar' ? -1 : 1)); heroPlay(); });
$('#plate').addEventListener('click', () => { const [id, vi] = HERO[heroI]; sel[id] = vi; refreshCard(id); openModal(id, $('#plate')); });
$('#plate').style.cursor = 'pointer';
$('#q').addEventListener('input', e => { filt.q = e.target.value; renderGrid(false); });
$('#onlyin').addEventListener('change', e => { filt.inOnly = e.target.checked; renderGrid(true); });
$('#clr').addEventListener('click', () => { filt.q = ''; filt.cat = 'all'; filt.inOnly = false; $('#q').value = ''; $('#onlyin').checked = false; renderChips(); renderGrid(true); });
$('#qf').addEventListener('input', e => { if (!$('#q-err').hidden) qErr(''); e.target.removeAttribute && e.target.removeAttribute('aria-invalid'); updateSend(); saveForm(); });
$('#q-novat').addEventListener('change', () => { novatSync(); qErr(''); updateSend(); saveForm(); });
$('#q-bt').addEventListener('keydown', e => { if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return; e.preventDefault(); setBt(btype === 'company' ? 'individual' : 'company'); $(`#q-bt [data-bt="${btype}"]`).focus(); });
$('#eq').addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); const o = {}; EF.slice(0, 4).forEach(id => o[id] = $('#' + id).value); store.set('arwa_enq', o); $('#e-wa').hidden = true; eSay(null); eState(); });
$('#eq').addEventListener('submit', e => { e.preventDefault(); sendEnq(); });
$('#e-go').addEventListener('click', sendEnq);
$('#qf').addEventListener('submit', e => e.preventDefault());
$('#ql').addEventListener('change', e => { if (!e.target.matches('[data-qi]')) return; const c = e.target.closest('li').dataset.c, q = quote.find(x => x.c === c); q.q = Math.max(1, Math.round(+e.target.value) || 1); saveQuote(); renderQuote(); });
$('#mod').addEventListener('input', e => { if (e.target.id === 'mqty' && modalId) $('#munit').textContent = unitLine(F[modalId], Math.max(1, Math.round(+e.target.value) || 1)); });
$('#q-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(quoteText()); toast(t('q_copied')); } catch (err) { toast(quoteText().split('\n')[0]); } });
$('#q-clear').addEventListener('click', () => { quote = []; saveQuote(); renderQuote(); qErr(''); });
$('#q-go').addEventListener('click', sendQuote);
$('#ok-done').addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape'){ if ($('#ov').classList.contains('open')) closeModal(); else closeDrawer(); $('#top').classList.remove('mopen'); }
  if (e.target.closest && e.target.closest('#rack') && /Arrow(Left|Right)/.test(e.key)){
    const i = TUBES.indexOf(tubeSel), dir = (e.key === 'ArrowRight' ? 1 : -1) * (lang === 'ar' ? -1 : 1);
    const n = TUBES[(i + dir + TUBES.length) % TUBES.length]; pickTube(n); $(`#rack [data-tube="${n}"]`).focus();
  }
});
addEventListener('hashchange', () => { const h = location.hash; if (h.startsWith('#p-') && F[h.slice(3)]) openModal(h.slice(3)); else if (modalId) closeModal(); });
addEventListener('resize', () => { movePill(); fitHeader(); });
if (document.fonts) document.fonts.ready.then(fitHeader);

/* header state + progress + spotlight + tilt + magnetic */
let tick = false;
addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  $('#top').classList.toggle('sc', y > 10);
  $('#prog').style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  tick = false; }); }, {passive:true});
if (HOVER && !RM){
  $('#grid').addEventListener('pointermove', e => { const c = e.target.closest('.card'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  const hero = $('.hero'), tilt = $('#tilt');
  hero.addEventListener('pointermove', e => { const r = $('#stage').getBoundingClientRect(); const x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
    tilt.style.transform = `rotateY(${Math.max(-1, Math.min(1, x)) * 9}deg) rotateX(${Math.max(-1, Math.min(1, -y)) * 9}deg)`; });
  hero.addEventListener('pointerleave', () => tilt.style.transform = '');
  $$('.mag').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; }); b.addEventListener('pointerleave', () => b.style.transform = ''); });
}
const stage = $('#stage');
stage.addEventListener('pointerenter', () => clearInterval(heroTimer));
stage.addEventListener('pointerleave', heroPlay);
let sx = null;
stage.addEventListener('touchstart', e => sx = e.touches[0].clientX, {passive:true});
stage.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40){ heroShow(heroI + (dx < 0 ? 1 : -1) * (lang === 'ar' ? -1 : 1)); heroPlay(); } sx = null; }, {passive:true});

/* export for the viewer */
addEventListener('claude:export', e => e.detail.setRows('#grid', P.flatMap(f => f.v.map(v => ({Code:v.c, Product:f.n.en, Size:v.s ? v.s + ' mL' : '', Category:CATS.find(c => c.id === f.cat).n.en, Brand:f.brand, Stock:v.ok ? 'In stock' : 'Out of stock'})))));

/* ---------- boot ---------- */
/* details kept in this browser: the quote form (older pages kept 5 fields in a list) and the enquiry form */
let saved = store.get('arwa_form', null);
if (Array.isArray(saved)) saved = {name:saved[0], org:saved[1], city:saved[2], phone:saved[3], notes:saved[4]};
if (saved && typeof saved === 'object'){ QF.forEach(id => { const x = saved[id.slice(2)]; if (x) $('#' + id).value = x; }); $('#q-novat').checked = !!saved.novat; }
setBt(saved && saved.type, true); novatSync();
const esaved = store.get('arwa_enq', null) || {};
EF.slice(0, 4).forEach(id => { $('#' + id).value = esaved[id] || ''; });
[['e-name', 'q-name'], ['e-phone', 'q-phone'], ['e-email', 'q-email']].forEach(([a, b]) => { if (!$('#' + a).value) $('#' + a).value = $('#' + b).value; });
eState();
if ('IntersectionObserver' in window && !RM){
  document.documentElement.classList.add('js');
  io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; en.target.classList.add('in'); io.unobserve(en.target); }), {rootMargin:'0px 0px -8% 0px', threshold:.08});
  const io2 = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; countUp(en.target); io2.unobserve(en.target); }), {threshold:.6});
  $$('[data-count]').forEach(el => io2.observe(el));
}
document.documentElement.classList.add('ld');
renderAll();
heroShow(0, true); heroPlay();
if (document.fonts) document.fonts.ready.then(movePill);
P.forEach(f => f.v.forEach(v => { const im = new Image(); im.src = IMG(v.i, 800); }));
if (location.hash.startsWith('#p-') && F[location.hash.slice(3)]) openModal(location.hash.slice(3));
setTimeout(() => $$('.rv:not(.in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('in'); }), 120);
}
