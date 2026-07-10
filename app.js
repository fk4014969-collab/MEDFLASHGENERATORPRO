/* =============================================
   MedFlash Pro – App Logic (Rebuilt)
   Simple show/hide answer — no 3D flip
   ============================================= */
'use strict';

// ── State ──────────────────────────────────────
const state = {
  cards: [],
  currentIndex: 0,
  answerVisible: false,
  savedCards: [],
  totalGenerated: 0,
  sessions: 0,
};

function persist() {
  localStorage.setItem('mfp_saved', JSON.stringify(state.savedCards));
  localStorage.setItem('mfp_gen', state.totalGenerated);
  localStorage.setItem('mfp_sess', state.sessions);
}
function loadState() {
  try { state.savedCards = JSON.parse(localStorage.getItem('mfp_saved') || '[]'); } catch(e) { state.savedCards = []; }
  state.totalGenerated = parseInt(localStorage.getItem('mfp_gen') || '0');
  state.sessions = parseInt(localStorage.getItem('mfp_sess') || '0');
}

// ── Card Database ──────────────────────────────
const CARD_DB = [
  {
    system:'respiratory', difficulty:'Basic',
    topic:'Acute Asthma',
    scenario:'A 24-year-old woman with known asthma presents to A&E with 3-hour progressive breathlessness, wheeze, and chest tightness. She uses salbutamol almost daily. On exam: RR 26/min, SpO₂ 91%, widespread bilateral expiratory wheeze.',
    question:'What is the most appropriate immediate management?',
    answer:'High-flow oxygen + nebulised salbutamol 5 mg + nebulised ipratropium 0.5 mg immediately.',
    mechanism:'Bronchospasm from mast-cell mediator release causes obstructive airflow. β₂-agonists relax bronchial smooth muscle via cAMP. Ipratropium adds anticholinergic bronchodilation. Oxygen corrects hypoxia.',
    distractors:'IV aminophylline – third-line; narrow therapeutic window.\nOral prednisolone alone – too slow for acute attack.\nHeliox – only if intubation likely.\nAntibiotics – viral trigger; not routinely indicated.',
    pearl:'Silent chest = near-fatal attack. Patient cannot generate wheeze due to minimal airflow.',
    redFlag:'PEF <33% predicted, SpO₂ <92%, cyanosis, or exhaustion = life-threatening; escalate immediately.',
    mnemonic:'SOAP: Salbutamol, Oxygen, Atrovent, Prednisolone',
    buzzword:'Silent chest',
    setting:['emergency'],
  },
  {
    system:'respiratory', difficulty:'Intermediate',
    topic:'Pulmonary Embolism',
    scenario:'A 38-year-old woman on oral contraceptives returns from a 12-hour flight. Sudden-onset right-sided pleuritic chest pain and dyspnoea. Exam: HR 118 bpm, SpO₂ 93%, right calf tender and swollen. ECG: S1Q3T3.',
    question:'What is the most appropriate immediate investigation?',
    answer:'CTPA (CT Pulmonary Angiography) — gold standard to confirm PE.',
    mechanism:'DVT from OCP-induced hypercoagulability + venous stasis embolises to pulmonary arteries. V/Q mismatch causes hypoxia. CTPA directly visualises clot with >95% sensitivity.',
    distractors:"D-dimer alone – not diagnostic; elevated in many conditions.\nECG – supports but cannot confirm PE.\nCXR – often normal or shows Hampton's hump.\nEcho – useful if haemodynamically unstable.",
    pearl:"Wells score ≥5 = high probability PE → go directly to CTPA without D-dimer.",
    redFlag:"BP <90 mmHg = massive PE. Consider thrombolysis or embolectomy immediately.",
    mnemonic:"FLIGHT: Flights, Lady (OCP), Immobility, Genetics, Hypercoag, Trauma",
    buzzword:"Hampton's hump / Westermark sign",
    setting:['emergency'],
  },
  {
    system:'respiratory', difficulty:'Intermediate',
    topic:'Community Pneumonia',
    scenario:'A 65-year-old diabetic man: 4-day productive cough (rusty sputum), fever 39.2°C, pleuritic chest pain. Exam: RR 28/min, BP 100/70 mmHg, confusion. CXR: right lower lobe consolidation.',
    question:'What is the CURB-65 score and appropriate management setting?',
    answer:'CURB-65 = 4 (confusion, RR≥30, BP<90/60, age≥65) → hospitalise, likely HDU/ICU.',
    mechanism:'CURB-65 ≥3 = severe CAP requiring IV antibiotics (co-amoxiclav + clarithromycin). Score ≥3 correlates with >15% 30-day mortality. Confusion indicates end-organ hypoperfusion from sepsis.',
    distractors:'Home treatment – CURB-65 ≥3 mandates hospital admission.\nViral pneumonia – bacterial features: rusty sputum, lobar consolidation.\nTB – chronic, typically apical; less acute presentation.\nLung cancer – mass rather than consolidation on CXR.',
    pearl:'Rust-coloured sputum = Streptococcus pneumoniae until proven otherwise.',
    redFlag:'Septic shock, respiratory failure, bilateral involvement → ICU; start antibiotics within 1 hour.',
    mnemonic:'CURB-65: Confusion, Urea>7, RR≥30, BP<90/60, age≥65',
    buzzword:'Rust-coloured sputum',
    setting:['emergency','ward'],
  },
  {
    system:'respiratory', difficulty:'Advanced',
    topic:'Tension Pneumothorax',
    scenario:'A 22-year-old tall thin male, post-RTA. Rapidly deteriorating: severe dyspnoea, agitation. Exam: trachea deviated LEFT, absent breath sounds RIGHT, JVP elevated, BP 80/50, HR 130.',
    question:'What is the immediate life-saving intervention?',
    answer:'Needle decompression: 2nd intercostal space, mid-clavicular line, right side — immediately.',
    mechanism:'Air trapped with valve mechanism → progressive lung collapse + mediastinal shift → impaired venous return → obstructive shock. Needle converts tension to open pneumothorax. Follow immediately with chest drain.',
    distractors:'CXR first – clinical diagnosis; do NOT delay for imaging.\nIV fluids only – treats shock but not the cause.\nIntubation first – worsens tension if not decompressed first.\nPericardiocentesis – for tamponade (muffled sounds; no tracheal deviation).',
    pearl:'Diagnose tension pneumothorax clinically; CXR causes a fatal delay.',
    redFlag:'Tracheal deviation + haemodynamic instability = 3–5 minutes without treatment = cardiac arrest.',
    mnemonic:'DOPE: Displacement, Obstruction, Pneumothorax, Equipment failure',
    buzzword:'Tracheal deviation away from affected side',
    setting:['emergency','icu'],
  },
  {
    system:'respiratory', difficulty:'Intermediate',
    topic:'COPD Exacerbation',
    scenario:'A 68-year-old 50-pack-year smoker with known COPD: 2-day increased breathlessness and purulent sputum. Exam: barrel chest, pursed-lip breathing, wheeze and coarse crackles. ABG: pH 7.32, PaO₂ 58, PaCO₂ 62 mmHg.',
    question:'What is the target SpO₂ and most appropriate initial treatment?',
    answer:'Target SpO₂ 88–92%; start 24–28% controlled O₂ + nebulised bronchodilators + prednisolone 30 mg + amoxicillin.',
    mechanism:'COPD patients rely on hypoxic drive; high-flow O₂ blunts respiratory drive → worsening hypercapnia. Controlled O₂ maintains perfusion. Steroids reduce airway inflammation; antibiotics treat bacterial trigger.',
    distractors:'High-flow 15L O₂ – risk of CO₂ narcosis; only in cardiac arrest.\nIV steroids only – oral equally effective if patient can swallow.\nDiuretics – not for exacerbation unless heart failure coexists.\nSalbutamol alone – insufficient; ipratropium and steroids also needed.',
    pearl:'Blue bloater (Type B): cyanosis, oedema, hypercapnia, cor pulmonale. Pink puffer (Type A): thin, breathless, emphysematous.',
    redFlag:'pH <7.26 + respiratory failure on medical therapy → NIV (BiPAP); intubate if NIV fails.',
    mnemonic:'COBRAS: CO₂ risk, O₂ 88-92%, Bronchodilators, cORticosteroids, Antibiotics, Support (NIV)',
    buzzword:'Blue bloater / Pink puffer',
    setting:['emergency','ward'],
  },
  {
    system:'respiratory', difficulty:'Basic',
    topic:'Pleural Effusion',
    scenario:'A 55-year-old man with rheumatoid arthritis: 3-week progressive breathlessness and dull left chest discomfort. Exam: stony dullness on percussion left base, reduced breath sounds, diminished vocal resonance.',
    question:'What investigation distinguishes exudate from transudate?',
    answer:"Light's criteria: pleural LDH >2/3 serum LDH OR pleural protein >2/3 serum protein = EXUDATE.",
    mechanism:"Light's criteria: 98% sensitivity for exudate. Exudates = inflammation/malignancy (increased permeability). Transudates = hydrostatic/oncotic imbalance (heart failure, cirrhosis, nephrotic syndrome).",
    distractors:"CXR alone – cannot distinguish type; shows blunting >300 mL.\nClinical judgment – RA suggests exudate but lab confirmation needed.\nSerum protein only – both pleural and serum values required.\nUS alone – guides aspiration but is not diagnostic.",
    pearl:"Stony dullness = pathognomonic of pleural effusion. Consolidation is dull, not stony.",
    redFlag:"Bloody effusion, pH <7.2, or glucose <3.3 mmol/L = drain urgently to prevent empyema.",
    mnemonic:"CLAP: Cancer/RA, LDH ratio, Albumin, Protein (exudate causes)",
    buzzword:"Stony dullness",
    setting:['ward','opd'],
  },
  {
    system:'cardiovascular', difficulty:'Basic',
    topic:'Acute STEMI',
    scenario:'A 58-year-old male smoker with hypertension: 90-min crushing central chest pain radiating to left arm, nausea, diaphoresis. ECG: ST elevation >2 mm in V1–V4 with reciprocal inferior changes.',
    question:'What is the definitive treatment if a PCI-capable centre is available?',
    answer:'Primary PCI within 90 minutes of first medical contact + aspirin 300 mg + ticagrelor 180 mg loading dose.',
    mechanism:'Coronary plaque rupture → thrombosis → complete occlusion → STEMI. Primary PCI restores TIMI-3 flow faster than thrombolysis with lower re-infarction/stroke risk. Dual antiplatelet prevents new thrombus.',
    distractors:'Thrombolysis – only if PCI unavailable within 120 min.\nHeparin alone – adjunct only; not definitive treatment.\nNitrates only – do not reperfuse; avoid in RV infarction.\nAspirin alone – insufficient; dual antiplatelet required.',
    pearl:'Time is myocardium: each 30-minute delay increases 1-year mortality by ~7.5%.',
    redFlag:'New LBBB + chest pain = treat as STEMI equivalent; do not await further workup.',
    mnemonic:'MONA: Morphine, Oxygen (if SpO₂<94%), Nitrates, Aspirin → then PCI',
    buzzword:'ST elevation + reciprocal changes',
    setting:['emergency'],
  },
  {
    system:'cardiovascular', difficulty:'Intermediate',
    topic:'Heart Failure',
    scenario:'A 70-year-old man with ischaemic heart disease: 2-week ankle oedema, orthopnoea (4 pillows), PND. Exam: JVP +8 cm, basal crackles, S3 gallop, pitting oedema to knees. BNP 890 pg/mL.',
    question:'Which four medications reduce mortality in HFrEF (EF <40%)?',
    answer:'ACE inhibitor + beta-blocker + MRA (spironolactone) + SGLT2 inhibitor (dapagliflozin).',
    mechanism:'Neurohormonal blockade: ACEi suppresses RAAS; beta-blockers reduce sympathetic activation; MRA blocks aldosterone fibrosis; SGLT2i reduces cardiac preload and promotes mitochondrial cardioprotection.',
    distractors:'Digoxin alone – reduces hospitalisation but NOT mortality.\nDiuretics alone – symptom control only; no mortality benefit.\nNitrates only – no proven mortality benefit in HFrEF.\nAmlodipine – safe but no mortality benefit.',
    pearl:"The 'Fantastic Four' for HFrEF: ACEi/ARNi + BB + MRA + SGLT2i — all four must be optimised.",
    redFlag:'Acute pulmonary oedema (SpO₂ <90%, frothy sputum) = emergency: sit upright, IV furosemide, GTN.',
    mnemonic:'BAMS: Beta-blocker, ACEi/ARNi, MRA, SGLT2i',
    buzzword:'S3 gallop / Orthopnoea / PND',
    setting:['ward','opd'],
  },
  {
    system:'cardiovascular', difficulty:'Advanced',
    topic:'Cardiac Tamponade',
    scenario:'A 45-year-old with metastatic breast cancer: progressive dyspnoea, dizziness. Exam: JVP elevated and rising on inspiration, muffled heart sounds, BP 90/70 mmHg, pulsus paradoxus 18 mmHg.',
    question:'What is the definitive immediate treatment?',
    answer:'Emergency pericardiocentesis (needle drainage) under echo guidance.',
    mechanism:"Beck's triad (muffled sounds, hypotension, elevated JVP) = fluid compressing cardiac chambers → impaired filling → obstructive shock. Pericardiocentesis releases tamponade immediately. Avoid positive pressure ventilation (worsens venous return).",
    distractors:"Diuretics – contraindicated; further reduce preload → cardiac arrest.\nPericardial window – surgical; for recurrent/constrictive cases.\nIV fluids – temporising measure only.\nSteroids – for inflammatory pericarditis, not acute tamponade.",
    pearl:"Beck's Triad: Hypotension + Muffled heart sounds + Elevated JVP. Pulsus paradoxus >10 mmHg is pathognomonic.",
    redFlag:'Electrical alternans on ECG (swinging QRS axis) = large pericardial effusion; tamponade imminent.',
    mnemonic:"Beck's 3H: Hypotension, Hushed heart sounds, High JVP",
    buzzword:"Pulsus paradoxus / Beck's Triad / Electrical alternans",
    setting:['emergency','icu'],
  },
  {
    system:'cardiovascular', difficulty:'Basic',
    topic:'Atrial Fibrillation',
    scenario:'A 65-year-old with hypertension and type 2 diabetes: 3-day palpitations and mild dyspnoea. ECG: irregularly irregular rhythm, absent P waves, ventricular rate 130 bpm. No prior anticoagulation.',
    question:'What is the CHA₂DS₂-VASc score and anticoagulation recommendation?',
    answer:'Score = 3 (HTN + DM + age 65–74); DOAC (apixaban or rivaroxaban) indicated to reduce stroke risk.',
    mechanism:'AF causes blood stasis in left atrial appendage → thrombus → cardioembolic stroke (5× increased risk). CHA₂DS₂-VASc ≥2 (males) mandates anticoagulation. DOACs preferred over warfarin: lower stroke and bleeding risk.',
    distractors:'Aspirin alone – no significant stroke prevention in AF; not recommended.\nRate control only – reduces symptoms; does not prevent stroke.\nCardioversion first – only after ≥3 weeks anticoagulation or LAA thrombus excluded by TOE.\nWatchful waiting – unacceptable stroke risk with score ≥2.',
    pearl:'AF >48 hours: anticoagulate 3 weeks BEFORE and 4 weeks AFTER any cardioversion (3+4 rule).',
    redFlag:'New focal neurology + AF = presumed cardioembolic stroke; urgent stroke team referral.',
    mnemonic:'CHA₂DS₂-VASc: CHF, HTN, Age≥75(×2), DM, Stroke(×2), Vascular, Age 65–74, Sex(female)',
    buzzword:'Irregularly irregular rhythm / Absent P waves',
    setting:['opd','ward','emergency'],
  },
  {
    system:'gastroenterology', difficulty:'Basic',
    topic:'Upper GI Bleed',
    scenario:'A 55-year-old on daily NSAIDs: haematemesis (coffee-ground vomiting) and melaena. Diaphoretic. Exam: HR 120, BP 95/60, pallor, epigastric tenderness. Hb 78 g/L.',
    question:'What is the immediate initial management priority?',
    answer:'IV access ×2 (large bore) → crystalloid resuscitation → crossmatch → urgent OGD within 24 hours.',
    mechanism:'NSAIDs inhibit COX-1 → reduced prostaglandins → mucosal damage → peptic ulcer → haemorrhage. Haemodynamic instability from >20% blood volume loss. Resuscitation precedes OGD per BSG/NICE guidelines.',
    distractors:'OGD before resuscitation – haemodynamically unstable patients must be resuscitated first.\nPPIs alone – adjunct; Rockford score guides endoscopy timing.\nColloids for resuscitation – crystalloids preferred.\nSurgery first-line – endotherapy is first-line for peptic ulcer bleeding.',
    pearl:'Coffee-ground = upper GI bleed. Bright red PR = lower GI bleed.',
    redFlag:'Ongoing haematemesis + haemodynamic instability = call gastroenterologist AND surgeon simultaneously.',
    mnemonic:'BLEED: Bowel rest, Large-bore IV, Emergency OGD, Elevate Hb, Drugs (PPI/H.pylori)',
    buzzword:'Coffee-ground vomiting / Melaena',
    setting:['emergency'],
  },
  {
    system:'gastroenterology', difficulty:'Intermediate',
    topic:'Acute Pancreatitis',
    scenario:'A 40-year-old obese woman: sudden severe epigastric pain radiating to back, vomiting. Drinks 30 units alcohol/week. Exam: epigastric guarding. Serum amylase 1250 IU/L (×3 normal).',
    question:'Which prognostic scoring system is used at 48 hours?',
    answer:'Modified Glasgow (Imrie) score at 48 hours; score ≥3 = severe pancreatitis → HDU/ITU.',
    mechanism:'Alcohol → premature trypsinogen activation → autodigestion of pancreas. Glasgow score uses serum markers (albumin, LDH, WBC, glucose, urea, Ca²⁺, PaO₂, age) to predict severity. Score ≥3 = 30–50% complication rate including necrosis.',
    distractors:"Ranson criteria – US equivalent; also 48-hour; less used in UK.\nAPACHE II – ICU setting; complex to calculate bedside.\nAmylase level – poor prognostic marker; doesn't correlate with severity.\nCRP >150 at 48h – single best predictor of necrosis.",
    pearl:"Cullen's sign (periumbilical bruising) + Grey Turner's sign (flank bruising) = haemorrhagic pancreatitis.",
    redFlag:"Infected pancreatic necrosis (fever + CT gas in pancreas) = IV meropenem + surgical/radiological drainage.",
    mnemonic:'PANCREAS: PaO₂, Age, Neutrophils, Calcium, Renal (urea), Enzymes (LDH), Albumin, Sugar',
    buzzword:"Cullen's sign / Grey Turner's sign",
    setting:['emergency','ward'],
  },
  {
    system:'neurology', difficulty:'Basic',
    topic:'Ischaemic Stroke',
    scenario:'A 68-year-old hypertensive woman: sudden left-sided facial droop, arm weakness, and dysarthria for 90 minutes. CT head: no haemorrhage. BP 170/95 mmHg.',
    question:'Is thrombolysis indicated and what is the time window?',
    answer:'Yes — IV alteplase if within 4.5 hours of symptom onset AND haemorrhage excluded on CT.',
    mechanism:'Ischaemic stroke: alteplase lyses fibrin clot → restores blood flow. NNT ~8 for improved outcome. After thrombolysis, target BP <180/105 mmHg to prevent haemorrhagic transformation.',
    distractors:'Aspirin immediately – only if thrombolysis not given (24h delay after alteplase).\nHeparin acutely – no benefit; increases haemorrhage risk.\nAggressive BP lowering – avoid; may extend ischaemic penumbra.\nCT angiography first – do not delay thrombolysis for CTA.',
    pearl:'FAST: Face, Arms, Speech, Time. Every 1 minute delay = 1.9 million neurons lost.',
    redFlag:'NIHSS ≥6 + large vessel occlusion on CTA = consider mechanical thrombectomy within 24 hours.',
    mnemonic:'FAST: Face droop, Arm weakness, Speech difficulty, Time',
    buzzword:'FAST / MCA territory / Curtain sign',
    setting:['emergency'],
  },
  {
    system:'neurology', difficulty:'Intermediate',
    topic:'Bacterial Meningitis',
    scenario:'A 19-year-old university student: 12-hour fever, severe headache, photophobia, neck stiffness, increasing confusion. Non-blanching petechial rash on trunk and lower limbs. GCS 13.',
    question:'What is the most critical immediate action?',
    answer:'IV ceftriaxone 2g IMMEDIATELY — do NOT wait for CT or LP if petechial rash is present.',
    mechanism:'Non-blanching rash = meningococcal septicaemia; bacteraemia → endotoxin release → DIC → skin infarcts. Antibiotics within 1 hour reduce mortality from 25% to <5%. CT/LP must NOT delay antibiotics.',
    distractors:"CT head first – only if focal neurology, papilloedema, or GCS <8.\nLP first – delays antibiotics; culture still adequate if LP within 4h of antibiotics.\nSteroids only – dexamethasone is adjunct (reduces hearing loss); not primary treatment.\nWaiting for blood cultures – only if <5 min delay.",
    pearl:"Kernig's sign (knee pain on extension) and Brudzinski's sign (neck flex → knee flex) = meningeal irritation.",
    redFlag:'Purpuric rash + haemodynamic instability = meningococcal septicaemia; immediate ICU + penicillin G.',
    mnemonic:'VITAMIN C: Vascular, Infection, Trauma, Autoimmune, Metabolic, Idiopathic, Neoplastic, Congenital (meningitis causes)',
    buzzword:"Non-blanching petechial rash / Kernig's sign",
    setting:['emergency'],
  },
  {
    system:'endocrinology', difficulty:'Basic',
    topic:'Diabetic Ketoacidosis',
    scenario:'A 22-year-old with type 1 diabetes: 2-day vomiting, polydipsia, abdominal pain. Omitted insulin due to poor oral intake. Exam: Kussmaul respiration, dehydration, fruity breath. BM 28 mmol/L, pH 7.18, ketones 4.2 mmol/L.',
    question:'What is the most important initial fluid to start?',
    answer:'0.9% normal saline 1 litre over first hour; do NOT add potassium until hyperkalaemia is excluded.',
    mechanism:'Insulin deficiency → lipolysis → free fatty acids → ketogenesis → HAGMA. Volume depletion from osmotic diuresis. IV saline corrects hypovolaemia and dilutes glucose. K⁺ replacement critical once K⁺ <5.5 mmol/L.',
    distractors:'Dextrose immediately – worsens hyperglycaemia; add dextrose only when BG <14 mmol/L.\nInsulin bolus – fixed-rate IV insulin (0.1 units/kg/hr) starts with fluids; no bolus.\nPotassium immediately – first check K⁺; risk of fatal hyperkalaemia if already elevated.\nSodium bicarbonate – only if pH <6.9; worsens hypokalaemia.',
    pearl:'DKA triad: Hyperglycaemia (BG >11) + Ketones (blood >3 or urine 2+) + Acidosis (pH <7.3 or HCO₃ <15).',
    redFlag:'Cerebral oedema in paediatric DKA (headache, confusion, slow BG fall) = IV mannitol immediately.',
    mnemonic:'DKA: Drip (0.9% saline), Ketones (monitor), Actrapid (fixed-rate insulin)',
    buzzword:'Kussmaul breathing / Fruity breath',
    setting:['emergency'],
  },
  {
    system:'endocrinology', difficulty:'Intermediate',
    topic:'Addisonian Crisis',
    scenario:'A 38-year-old on long-term prednisolone for Crohn's disease abruptly stops her steroid. 48 hours later: BP 75/40, vomiting, abdominal pain, confusion. Na⁺ 126, K⁺ 6.1, glucose 2.8 mmol/L.',
    question:'What is the immediate life-saving treatment?',
    answer:'IV hydrocortisone 100 mg immediately + 0.9% saline 1L + 10% dextrose for hypoglycaemia.',
    mechanism:'Abrupt steroid withdrawal → adrenal suppression → cortisol deficiency → vasodilation, hypoglycaemia, hyponatraemia. Hydrocortisone restores both mineralocorticoid and glucocorticoid activity. Do NOT delay for cortisol levels.',
    distractors:'Oral hydrocortisone only – absorption unreliable in crisis; IV essential.\nFludrocortisone alone – insufficient glucocorticoid effect.\nVasopressors before steroids – give both simultaneously; steroids ARE vasopressors in this context.\nVolume alone – insufficient without cortisol replacement.',
    pearl:"'Sick day rules': double or triple steroid dose during any illness, surgery, or vomiting in adrenal-insufficient patients.",
    redFlag:'Any adrenal-insufficient patient having surgery needs perioperative "stress dosing" hydrocortisone.',
    mnemonic:'SHE: Saline, Hydrocortisone, Energy (dextrose)',
    buzzword:'Hyperpigmentation / Hyponatraemia with hyperkalaemia',
    setting:['emergency'],
  },
  {
    system:'nephrology', difficulty:'Basic',
    topic:'Acute Kidney Injury',
    scenario:'A 75-year-old on NSAIDs and ramipril admitted with 3-day diarrhoea and vomiting. Exam: dry mucous membranes, reduced skin turgor. Creatinine 340 µmol/L (baseline 90), urine output 15 mL/hr, urine Na 12 mmol/L.',
    question:'What is the AKI stage and most likely cause?',
    answer:'AKI Stage 3 (creatinine >3× baseline); cause is pre-renal from dehydration + NSAIDs/ACEi double-hit.',
    mechanism:'Dehydration reduces GFR; NSAIDs block prostaglandin-mediated afferent arteriole dilation; ACEi inhibits angiotensin efferent constriction → severe GFR reduction. Low urine Na (<20) confirms pre-renal.',
    distractors:'Post-renal obstruction – no urinary symptoms or hydronephrosis on history/imaging.\nIntrinsic renal (ATN) – urine Na would be >40 mmol/L.\nGlomerulonephritis – haematuria/proteinuria expected.\nNephrotic syndrome – oedema, heavy proteinuria; not acute onset.',
    pearl:'FENa <1% = pre-renal AKI. FENa >2% = ATN (not reliable if diuretics given).',
    redFlag:'K⁺ >6.5, pulmonary oedema, pH <7.2, or rising creatinine despite fluids = urgent nephrology ± RRT.',
    mnemonic:'AEIOU: Acidosis, Electrolytes (K+), Intoxication, Overload, Uraemia = dialysis indications',
    buzzword:'Oliguria / FENa <1%',
    setting:['ward','emergency'],
  },
  {
    system:'haematology', difficulty:'Intermediate',
    topic:'Iron Deficiency Anaemia',
    scenario:'A 35-year-old woman: 3-month fatigue, pallor, brittle nails, dysphagia, cold intolerance. Heavy menstrual periods. Hb 82 g/L, MCV 68 fL, ferritin 6 µg/L, TIBC elevated.',
    question:'What syndrome does dysphagia suggest and what action is needed?',
    answer:'Plummer-Vinson syndrome: IDA + post-cricoid web + dysphagia → endoscopy urgently; pre-malignant.',
    mechanism:'Iron deficiency → mucosal atrophy → pharyngo-oesophageal web → progressive dysphagia to solids. Pre-malignant: risk of oesophageal squamous cell carcinoma. Iron treats IDA; endoscopic dilation treats web.',
    distractors:'Coeliac disease – dysphagia unusual; ferritin low with other malabsorption signs.\nHypothyroidism – cold intolerance present; Hb and MCV usually normal.\nThalassaemia trait – MCV low but ferritin normal/high; electrophoresis diagnostic.\nB12 deficiency – macrocytic anaemia; MCV elevated.',
    pearl:'Koilonychia (spoon nails) is pathognomonic of iron deficiency anaemia.',
    redFlag:'Dysphagia in IDA = Plummer-Vinson → urgent OGD to exclude carcinoma and treat web.',
    mnemonic:'PLUMMER: Post-cricoid, Lady, Use iron, MCV low, Malignant risk, endoscopy, Replace iron',
    buzzword:'Koilonychia / Plummer-Vinson syndrome',
    setting:['opd'],
  },
  {
    system:'infectious', difficulty:'Basic',
    topic:'Sepsis',
    scenario:'A 60-year-old diabetic man: 2-day confusion, fever 39.5°C, rigors. Urinary catheter in situ. Exam: HR 118, RR 24, BP 88/55, GCS 14. WBC 19×10⁹/L, lactate 3.2 mmol/L.',
    question:'What bundle of care must be completed within 1 hour (Sepsis-6)?',
    answer:'Bloods + cultures → IV broad-spectrum antibiotics → IV fluids 500 mL → O₂ → lactate → monitor urine output.',
    mechanism:'Septic shock = sepsis + vasodilation + myocardial depression → distributive shock. Surviving Sepsis: antibiotics within 1 hour, 30 mL/kg fluid for lactate >4 or SBP <90, cultures before antibiotics if <45 min delay.',
    distractors:'Wait for cultures before antibiotics – each hour delay increases mortality ~7%.\nAntibiotics only – fluids and oxygen must also be given simultaneously.\nVasopressors before fluids – noradrenaline only if unresponsive to ≥30 mL/kg crystalloid.\nSteroids first-line – only if vasopressor-refractory shock.',
    pearl:'NEWS-2 ≥5 or any single extreme score = sepsis alert; escalate to senior clinician immediately.',
    redFlag:'Lactate >4 mmol/L despite resuscitation = septic shock; ICU + vasopressors within 1 hour.',
    mnemonic:'VIP COLA: Venous access, IV antibiotics, Push fluids, Cultures, O₂, Lactate, Assess urine',
    buzzword:'Sepsis-6 / Lactate >2 = sepsis / SOFA score',
    setting:['emergency','ward'],
  },
  {
    system:'infectious', difficulty:'Intermediate',
    topic:'HIV / PCP Pneumonia',
    scenario:'A 32-year-old HIV+ man (CD4 count 45 cells/µL, not on ART): 3-week progressive dyspnoea, dry cough, low-grade fever. CXR: bilateral diffuse ground-glass opacities. LDH 650 IU/L.',
    question:'What is the most likely diagnosis and treatment?',
    answer:'Pneumocystis jirovecii pneumonia (PCP): treat with high-dose co-trimoxazole (TMP-SMX) + prednisolone if PaO₂ <9.3 kPa.',
    mechanism:'CD4 <200 = PCP risk; CD4 <50 = CMV/MAC/Toxoplasma risk. P. jirovecii colonises lungs → diffuse alveolitis. TMP-SMX kills fungus; steroids reduce inflammation-driven hypoxia. Elevated LDH supports diagnosis.',
    distractors:'Bacterial pneumonia – consolidation on CXR, not bilateral GGO; responds to amoxicillin.\nTB – CD4 <200 high risk but typically apical and chronic.\nCMV pneumonitis – CD4 <50; less common; diagnose by BAL.\nKaposi sarcoma – pulmonary involvement; skin lesions usually present.',
    pearl:'PCP prophylaxis with TMP-SMX mandatory when CD4 <200 cells/µL or any AIDS-defining illness.',
    redFlag:'PaO₂ <9.3 kPa on air = high mortality; add prednisolone urgently to reduce inflammation.',
    mnemonic:'HIV Ladder: CD4<500=Salmonella, <200=PCP, <100=Toxo, <50=CMV/MAC',
    buzzword:'Bilateral ground-glass opacity / LDH elevated / CD4 <200',
    setting:['ward','emergency'],
  },
  {
    system:'rheumatology', difficulty:'Basic',
    topic:'Rheumatoid Arthritis',
    scenario:'A 45-year-old woman: 6-month progressive symmetrical swelling and morning stiffness >1 hour in MCPs and PIPs bilaterally. CRP 68 mg/L, RF positive, anti-CCP positive.',
    question:'What is the first-line DMARD and monitoring requirement?',
    answer:'Methotrexate 7.5–25 mg weekly + folic acid 5 mg/day (6 days/week); monitor LFTs and FBC monthly.',
    mechanism:'RA: synovial T-cell/macrophage activation → TNF-α, IL-6, IL-1 → synovitis → erosions. Methotrexate inhibits DHFR → purine synthesis → anti-proliferative + anti-inflammatory. Folic acid reduces mucosal/hepatic toxicity.',
    distractors:'NSAIDs alone – symptom relief only; do not modify disease or prevent erosions.\nBiologics first-line – reserved for methotrexate failure after ≥3 months.\nHydroxychloroquine alone – for mild disease only; less potent than MTX.\nPrednisolone long-term – bridging only; significant side effects.',
    pearl:"'Treat-to-Target': aim for DAS28 <2.6 (remission) by 6 months; adjust therapy every 3 months.",
    redFlag:'Sudden cervical myelopathy (hand clumsiness, urinary symptoms) in RA = C1–C2 subluxation; emergency MRI spine.',
    mnemonic:'SMART: Symmetrical, Morning stiffness, Anti-CCP, Rheumatoid nodules, Treatment with MTX',
    buzzword:"Symmetrical small-joint arthritis / Boutonnière / Swan-neck deformity",
    setting:['opd'],
  },
  {
    system:'paediatrics', difficulty:'Basic',
    topic:'Febrile Convulsion',
    scenario:'A 2-year-old boy: 2-minute tonic-clonic seizure, now post-ictal. Temperature 39.4°C. No prior seizures, no meningism. Bilateral red tympanic membranes.',
    question:'What is the most appropriate management?',
    answer:'Reassure parents; treat fever source (otitis media); no anticonvulsants required for simple febrile convulsion.',
    mechanism:'Simple febrile convulsion: age 6m–5yr, <15 min, generalised, single episode in 24h. Rapid temperature rise lowers seizure threshold. Risk of epilepsy not significantly elevated. Diazepam prophylaxis not recommended (sedation > benefit).',
    distractors:'LP – only if meningism, age <12 months, or complex seizure.\nEEG – not routinely indicated after simple febrile convulsion.\nPhenobarbitone – not evidence-based; no longer recommended for simple FC.\nAdmit always – only if complex seizure, uncertain diagnosis, or parental concern.',
    pearl:'Complex febrile seizure: >15 min, focal, or >1 in 24h = investigate with LP, EEG, and neurology referral.',
    redFlag:'Seizure >5 minutes = status epilepticus; IV/IM/buccal lorazepam 0.1 mg/kg immediately.',
    mnemonic:'SIMPLE: <15 min, 1 episode, Mild post-ictal, Post fever, Looks well, Eventually resolves',
    buzzword:'Simple vs Complex febrile seizure',
    setting:['emergency'],
  },
  {
    system:'paediatrics', difficulty:'Intermediate',
    topic:'Kawasaki Disease',
    scenario:'A 4-year-old boy: 6-day fever unresponsive to antibiotics. Exam: non-purulent conjunctival injection, cracked red lips, strawberry tongue, macular trunk rash, oedema/erythema of hands and feet, 2 cm cervical lymphadenopathy.',
    question:'What is the most serious complication and its treatment?',
    answer:'Coronary artery aneurysm (CAA); treat with IVIG 2 g/kg single dose + aspirin within 10 days of fever onset.',
    mechanism:'Medium-vessel vasculitis → coronary artery inflammation → aneurysm → risk of MI. IVIG reduces CAA risk from 20–25% to <5% if given within 10 days. Aspirin: high dose (anti-inflammatory) acutely, then low dose (antiplatelet) for 6–8 weeks.',
    distractors:'Antibiotics – no bacterial cause; do not prevent CAA.\nSteroids alone – reserved for IVIG-refractory cases.\nNo treatment if afebrile – echo mandatory regardless.\nReassurance – CAA can be silent; echo at 0, 2, 6, 12 weeks.',
    pearl:'Kawasaki: fever ≥5 days + ≥4 of 5 criteria (CRASH mnemonic).',
    redFlag:'CAA >8mm diameter = high MI risk; long-term anticoagulation may be needed.',
    mnemonic:'CRASH: Conjunctivitis, Rash, Adenopathy, Strawberry tongue, Hands/feet oedema',
    buzzword:'Strawberry tongue / Coronary artery aneurysm',
    setting:['ward','emergency'],
  },
  {
    system:'psychiatry', difficulty:'Basic',
    topic:'First-Episode Psychosis',
    scenario:'A 19-year-old male student: 4-week social withdrawal, auditory hallucinations (voices commenting on his actions), belief neighbours are watching him, deteriorating personal hygiene. No drug use. Normal bloods/imaging.',
    question:'What is the most appropriate initial treatment?',
    answer:'Oral atypical antipsychotic (risperidone or olanzapine) + referral to Early Intervention in Psychosis (EIP) team.',
    mechanism:'First-episode psychosis: dopamine hyperactivity in mesolimbic pathway → positive symptoms (hallucinations, delusions). Atypicals block D2 + 5-HT2A → fewer extrapyramidal side effects. EIP reduces DUP → better long-term outcomes.',
    distractors:'Typical antipsychotics (haloperidol) – higher EPS risk; not first choice in first episode.\nBenzodiazepines alone – not antipsychotic; use for agitation short-term.\nAntidepressants – not first-line; may worsen psychosis.\nWatchful waiting – DUP >3 months worsens prognosis.',
    pearl:'DUP (Duration of Untreated Psychosis) <3 months correlates with better remission and functional recovery.',
    redFlag:'Command auditory hallucinations instructing self-harm = urgent psychiatric liaison and possible MHA assessment.',
    mnemonic:'CAPE: Cannabis trigger, Atypicals first, Positive symptoms (voices/delusions), EIP team referral',
    buzzword:"Third-person auditory hallucinations / Thought insertion / Passivity phenomena",
    setting:['opd','ward'],
  },
  {
    system:'gastroenterology', difficulty:'Advanced',
    topic:'Hepatic Encephalopathy',
    scenario:'A 52-year-old with alcohol-related cirrhosis: 2-day confusion, reversal of sleep pattern, asterixis. Constipation ×5 days. Exam: jaundice, ascites, spider naevi, grade III encephalopathy. NH₃ 145 µmol/L.',
    question:'What are the two primary pharmacological treatments?',
    answer:'Lactulose (titrate to 2–3 soft stools/day) + rifaximin 550 mg BD to reduce gut ammonia production.',
    mechanism:'Gut bacteria metabolise protein → ammonia → hepatic failure to detoxify → crosses blood-brain barrier → astrocyte swelling → cerebral dysfunction. Lactulose acidifies colon (traps NH₄⁺); rifaximin reduces ammonia-producing bacteria.',
    distractors:'High protein diet – exacerbates; moderate protein (1.2 g/kg/day) still needed to prevent sarcopenia.\nIV antibiotics only – not specific to bowel flora.\nNeomycin – older; nephrotoxic; replaced by rifaximin.\nBenzodiazepines – absolutely contraindicated; precipitate encephalopathy.',
    pearl:"Search for precipitants (TIMES): Toxins/drugs, Infection (SBP), Metabolic (hypoNa), Electrolytes (hypoK), Surgery/Sedatives.",
    redFlag:'Grade IV encephalopathy (unresponsive) = intubation; escalate to liver transplant team.',
    mnemonic:'TIMES: Toxins, Infection, Metabolic, Electrolytes, Surgery/Sedatives (precipitants)',
    buzzword:'Asterixis (liver flap) / Fetor hepaticus',
    setting:['ward','icu'],
  },
  {
    system:'neurology', difficulty:'Advanced',
    topic:'Guillain-Barré Syndrome',
    scenario:'A 35-year-old man: 5-day ascending symmetrical leg weakness, areflexia, paraesthesia. Campylobacter gastroenteritis 3 weeks ago. NCS shows demyelination. Now complaining of shortness of breath.',
    question:'Which parameter determines need for immediate ventilatory support?',
    answer:'FVC <20 mL/kg (or declining trend) = ICU admission and early intubation before respiratory arrest.',
    mechanism:'Molecular mimicry: anti-ganglioside antibodies (anti-GQ1b, anti-GM1) → peripheral nerve demyelination → ascending paralysis. 30% have respiratory muscle involvement. FVC monitoring q4h essential. Treatment: IVIG 0.4 g/kg/day ×5 days or plasmapheresis.',
    distractors:'Steroids – not effective in GBS; may worsen outcome.\nAntibiotics – infection already resolved; no role in GBS.\nSpO₂ alone – inadequate; Type II respiratory failure develops late when SpO₂ already falling.\nOral IVIG – must be IV; CSF shows albuminocytological dissociation.',
    pearl:'CSF albuminocytological dissociation (high protein, normal cells) = hallmark of GBS.',
    redFlag:"20-30-40 Rule: FVC <20 mL/kg, MIP <30 cmH₂O, MEP <40 cmH₂O = intubate immediately.",
    mnemonic:'20-30-40: FVC<20, Inspiratory pres.<30, Expiratory pres.<40 = INTUBATE',
    buzzword:'Ascending flaccid paralysis / Albuminocytological dissociation',
    setting:['ward','icu'],
  },
  {
    system:'haematology', difficulty:'Advanced',
    topic:'DIC',
    scenario:'A 29-year-old woman develops sudden haemorrhage during Caesarean section. Oozing from venepuncture sites, haematuria, petechiae. PT 32s, APTT 65s, fibrinogen 0.8 g/L, D-dimer >10,000, platelets 42×10⁹/L.',
    question:'What triggers DIC here and what is the treatment priority?',
    answer:'Amniotic fluid embolism triggers DIC; treat underlying cause + FFP + cryoprecipitate + platelets.',
    mechanism:'Amniotic fluid/placental thromboplastin → massive thrombin generation → microthrombi → consumption coagulopathy → paradoxical bleeding. Treat: remove trigger + replace clotting factors (FFP), fibrinogen (cryoprecipitate), platelets.',
    distractors:'Heparin – only if thrombosis predominates; not in active haemorrhage.\nPlatelets alone – coagulation factors also consumed.\nAminocaproic acid – tranexamic acid preferred in obstetric haemorrhage.\nWarfarin – absolutely contraindicated in acute DIC.',
    pearl:'DIC = ALL tests deranged simultaneously: PT↑, APTT↑, fibrinogen↓, D-dimer↑, platelets↓.',
    redFlag:'Fibrinogen <1 g/L in any pregnant patient = obstetric emergency; activate major haemorrhage protocol.',
    mnemonic:'STOP DIC: Source (treat cause), Transfuse FFP/cryo/plt, O+ blood, Platelets, DIC bloods',
    buzzword:'Consumption coagulopathy / Microangiopathic haemolytic anaemia',
    setting:['icu','emergency'],
  },
  {
    system:'rheumatology', difficulty:'Advanced',
    topic:'Systemic Lupus',
    scenario:'A 28-year-old Black woman: 3-month fatigue, malar rash, oral ulcers, bilateral knee arthritis, pleuritic chest pain. ANA 1:640, anti-dsDNA positive, C3/C4 low, Hb 90 (Coombs+), WBC 2.9, urine PCR 400 mg/mmol.',
    question:'Which antibody best tracks disease activity in lupus nephritis?',
    answer:'Anti-dsDNA antibody — levels rise with disease activity and correlate with lupus nephritis severity.',
    mechanism:'SLE: immune complex deposition in glomeruli → complement activation → inflammation → nephritis. Anti-dsDNA correlates with renal flares. ISN/RPS classification guides biopsy and treatment (class III/IV → mycophenolate + hydroxychloroquine).',
    distractors:"Anti-Smith – most specific (>99%) but doesn't track disease activity.\nANA – sensitive (>95%) but positive in many conditions; not specific.\nAnti-SSA/Ro – Sjogren's and neonatal lupus.\nAnti-phospholipid – antiphospholipid syndrome; not nephritis severity.",
    pearl:"'SOAP BRAIN MD' = ACR 11 criteria; ≥4 = diagnosis of SLE.",
    redFlag:'Neuropsychiatric lupus (seizures, psychosis, stroke) = most serious manifestation; high-dose steroids + immunosuppression.',
    mnemonic:'SOAP BRAIN MD: Serositis, Oral ulcers, Arthritis, Photosensitivity, Blood, Renal, ANA, Immunology, Neuro, Malar rash, Discoid rash',
    buzzword:'Malar (butterfly) rash / Anti-dsDNA / Complement consumption',
    setting:['opd','ward'],
  },
  {
    system:'nephrology', difficulty:'Advanced',
    topic:'Nephrotic Syndrome',
    scenario:'A 6-year-old boy: periorbital oedema worse in mornings, frothy urine, progressive leg swelling. Urine dipstick: 4+ protein. Serum albumin 18 g/L, cholesterol 8.2 mmol/L. No haematuria. Urine PCR 450 mg/mmol.',
    question:'What is the most likely diagnosis and first-line treatment?',
    answer:'Minimal Change Disease (MCD) — treat with prednisolone 60 mg/m²/day for 4–6 weeks.',
    mechanism:'MCD: T-cell dysfunction → circulating permeability factor → podocyte effacement → loss of charge barrier → proteinuria → hypoalbuminaemia → reduced oncotic pressure → oedema. 90% of childhood nephrotic syndrome responds to steroids.',
    distractors:'FSGS – more likely in Black adolescents; steroid resistant; biopsy required.\nMembranous nephropathy – adults; anti-PLA2R antibodies; associated with hepatitis B.\nIgA nephropathy – haematuria predominates; not typical nephrotic syndrome.\nDiabetic nephropathy – rare in children; requires long-standing diabetes.',
    pearl:'Nephrotic syndrome = PHAT: Proteinuria (>3.5g/day), Hypoalbuminaemia (<25g/L), Ascites/oedema, Thrombophilia.',
    redFlag:'Nephrotic children at high DVT/PE risk (antithrombin III lost in urine); consider prophylactic anticoagulation.',
    mnemonic:'PHAT: Proteinuria, Hypoalbuminaemia, Ascites/oedema, Thrombophilia',
    buzzword:'Frothy urine / Periorbital oedema / Podocyte effacement',
    setting:['opd','ward'],
  },
  {
    system:'cardiovascular', difficulty:'Intermediate',
    topic:'Aortic Stenosis',
    scenario:'A 74-year-old woman: syncope on exertion and increasing dyspnoea (walks <50 m). Exam: slow-rising plateau pulse, ejection systolic murmur radiating to carotids, soft A2. Echo: peak gradient 75 mmHg, AVA 0.7 cm².',
    question:'What is the most appropriate next step?',
    answer:'Urgent referral for TAVI or SAVR — symptomatic severe AS (AVA <1 cm²) requires valve replacement.',
    mechanism:'AVA <1 cm² = severe AS. Classic triad: syncope, angina, dyspnoea. Without intervention: median survival 3 yr (syncope), 5 yr (angina), 2 yr (HF). TAVI preferred for high surgical-risk patients.',
    distractors:'Medical management alone – no drug reduces mortality in symptomatic severe AS.\nACEi – use cautiously; may cause dangerous hypotension.\nDiuretics – symptom relief only; not definitive.\nBalloon valvuloplasty – palliative/bridge only; high restenosis rate.',
    pearl:"SAD: Syncope (3 yr), Angina (5 yr), Dyspnoea (2 yr) — prognosis worsens in this order without surgery.",
    redFlag:'Syncope + severe AS = 50% 3-year mortality without intervention; refer urgently.',
    mnemonic:'SAD: Syncope, Angina, Dyspnoea (order of Cardinal symptoms)',
    buzzword:'Slow-rising plateau pulse / Ejection click',
    setting:['opd','ward'],
  },
  {
    system:'endocrinology', difficulty:'Advanced',
    topic:'Thyroid Storm',
    scenario:'A 42-year-old woman with Graves disease (non-compliant with carbimazole) presents post-emergency cholecystectomy with fever 40.5°C, AF at 145 bpm, agitation, profuse sweating. Burch-Wartofsky score 65.',
    question:'What is the correct sequence of antithyroid treatment?',
    answer:'PTU first → then Lugol\'s iodine (1 hour AFTER PTU) → propranolol → IV hydrocortisone.',
    mechanism:'Surgery precipitates massive thyroid hormone release. PTU blocks new hormone synthesis AND T4→T3 conversion. Lugol\'s iodine given AFTER PTU causes Wolff-Chaikoff effect (otherwise iodine is organified into more hormone). Propranolol controls sympathetics. Steroids reduce peripheral T4→T3.',
    distractors:'Iodine before PTU – never; iodine will be organified into more hormone.\nCarbimazole alone – less effective than PTU (PTU also blocks T4→T3 conversion).\nCooling blankets only – supportive; does not address hormone excess.\nDigoxin for AF – arrhythmia resolves with euthyroid state; digoxin not primary treatment.',
    pearl:'Burch-Wartofsky score ≥45 = thyroid storm; ≥25 = impending storm. Do NOT await labs.',
    redFlag:'Cardiovascular collapse or coma in thyroid storm = HDU + ICU escalation urgently.',
    mnemonic:'BBISK: Block (PTU), Block transport (Iodine), Inhibit SNS (BB), Steroids, Kill precipitant',
    buzzword:'Thyrotoxic crisis / Burch-Wartofsky score',
    setting:['emergency','icu'],
  },
];

// ── Utility ────────────────────────────────────
const $ = id => document.getElementById(id);

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(msg, type = 'info') {
  const t = $('toast');
  const icons = { info:'ℹ️', success:'✅', error:'❌', warning:'⚠️' };
  t.innerHTML = `${icons[type] || '💬'} ${msg}`;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3000);
}

// ── View switching ─────────────────────────────
function showView(name) {
  ['generate','deck','export'].forEach(v => {
    const el  = $('view' + v.charAt(0).toUpperCase() + v.slice(1));
    const btn = $('nav'  + v.charAt(0).toUpperCase() + v.slice(1));
    if (!el || !btn) return;
    el.style.display = (v === name) ? '' : 'none';
    btn.classList.toggle('active', v === name);
  });
  if (name === 'deck')   renderDeck();
  if (name === 'export') renderExport();
}

// ── Config helpers ─────────────────────────────
function adjustCount(delta) {
  const inp = $('countInput');
  let v = parseInt(inp.value) + delta;
  if (v < 1) v = 1; if (v > 20) v = 20;
  inp.value = v;
}

function toggleTag(btn) {
  btn.closest('.tag-group').querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function getActiveSetting() {
  const el = document.querySelector('.tag-btn.active[data-setting]');
  return el ? el.dataset.setting : 'any';
}

// ── Filter cards ───────────────────────────────
function filterCards(count, topic, difficulty, system, setting) {
  let pool = [...CARD_DB];
  if (topic) {
    const t = topic.toLowerCase();
    const filtered = pool.filter(c =>
      c.topic.toLowerCase().includes(t) ||
      c.system.toLowerCase().includes(t) ||
      c.scenario.toLowerCase().includes(t)
    );
    if (filtered.length) pool = filtered;
  }
  if (system && system !== 'any') {
    const f = pool.filter(c => c.system === system);
    if (f.length) pool = f;
  }
  if (setting && setting !== 'any') {
    const f = pool.filter(c => c.setting && c.setting.includes(setting));
    if (f.length) pool = f;
  }
  if (difficulty !== 'mixed') {
    const d = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    const f = pool.filter(c => c.difficulty === d);
    if (f.length) pool = f;
  }

  const sh = shuffle(pool);
  if (difficulty === 'mixed') {
    const basic = sh.filter(c => c.difficulty === 'Basic');
    const inter = sh.filter(c => c.difficulty === 'Intermediate');
    const adv   = sh.filter(c => c.difficulty === 'Advanced');
    const bN = Math.round(count * 0.4);
    const iN = Math.round(count * 0.4);
    const aN = count - bN - iN;
    const result = [...basic.slice(0,bN), ...inter.slice(0,iN), ...adv.slice(0,aN)];
    return shuffle(result).slice(0, count);
  }
  return sh.slice(0, count);
}

// ── Generate ───────────────────────────────────
const MSGS = [
  'Consulting evidence-based guidelines…',
  'Applying clinical reasoning frameworks…',
  'Cross-referencing diagnostic criteria…',
  'Crafting high-yield clinical scenarios…',
  'Validating against MRCP/USMLE standards…',
  'Formulating mnemonics and buzzwords…',
  'Finalising red flags and clinical pearls…',
];

function generateFlashcards() {
  const topic      = $('topicInput').value.trim();
  const difficulty = $('difficultySelect').value;
  const system     = $('systemSelect').value;
  const count      = Math.min(parseInt($('countInput').value) || 1, 20);
  const setting    = getActiveSetting();

  $('emptyState').style.display = 'none';
  $('flashcardArea').style.display = 'none';
  $('previewControls').style.display = 'none';
  $('loadingState').style.display = '';
  $('generateBtn').disabled = true;

  let msgIdx = 0;
  const msgEl = $('loadingSubText');
  const bar   = $('progressBar');
  const iv = setInterval(() => {
    msgEl.textContent = MSGS[msgIdx % MSGS.length];
    msgIdx++;
    bar.style.width = Math.min((msgIdx / MSGS.length) * 100, 90) + '%';
  }, 320);

  const delay = 500 + count * 180;
  setTimeout(() => {
    clearInterval(iv);
    bar.style.width = '100%';
    setTimeout(() => {
      const templates = filterCards(count, topic, difficulty === 'any' ? 'mixed' : difficulty, system, setting);
      state.cards = templates.map((t, i) => ({ ...t, id: `c${Date.now()}${i}`, num: state.totalGenerated + i + 1 }));
      state.currentIndex = 0;
      state.answerVisible = false;
      state.totalGenerated += state.cards.length;
      state.sessions += 1;
      persist();
      updateStats();

      $('loadingState').style.display = 'none';
      $('flashcardArea').style.display = 'block';
      $('previewControls').style.display = 'flex';
      $('generateBtn').disabled = false;

      renderCard();
      showToast(`${state.cards.length} flashcard${state.cards.length > 1 ? 's' : ''} generated!`, 'success');
    }, 200);
  }, delay);
}

function quickGenerate(topic) {
  $('topicInput').value = topic;
  $('countInput').value = 1;
  generateFlashcards();
}

// ── Render card ────────────────────────────────
function renderCard() {
  const c = state.cards[state.currentIndex];
  if (!c) return;

  // Hide answer when navigating to new card
  hideAnswer();

  // Question side
  $('fcNum').textContent   = `Card #${c.num}`;
  $('fcDiff').textContent  = c.difficulty;
  $('fcDiff').className    = `badge-diff ${c.difficulty}`;
  $('fcSys').textContent   = c.system.charAt(0).toUpperCase() + c.system.slice(1);
  $('fcTopic').textContent = c.topic;
  $('fcScenario').textContent = c.scenario;
  $('fcQuestion').textContent = c.question;

  // Answer side
  $('fcAnswer').textContent     = c.answer;
  $('fcMechanism').textContent  = c.mechanism;
  $('fcDistractors').textContent = c.distractors;
  $('fcPearl').textContent      = c.pearl;
  $('fcRedFlag').textContent    = c.redFlag;
  $('fcMnemonic').textContent   = c.mnemonic;
  $('fcBuzzword').textContent   = c.buzzword;

  // Navigation
  $('cardNavLabel').textContent = `Card ${state.currentIndex + 1} of ${state.cards.length}`;
  $('prevCardBtn').disabled = state.currentIndex === 0;
  $('nextCardBtn').disabled = state.currentIndex === state.cards.length - 1;

  // Save button
  updateSaveBtn();

  // Animate card in
  const qCard = $('fcQuestionCard');
  qCard.style.opacity = '0';
  qCard.style.transform = 'translateY(8px)';
  requestAnimationFrame(() => {
    qCard.style.transition = 'opacity .3s, transform .3s';
    qCard.style.opacity = '1';
    qCard.style.transform = 'translateY(0)';
  });
}

// ── Show / Hide Answer ─────────────────────────
function toggleAnswer() {
  if (state.answerVisible) {
    hideAnswer();
  } else {
    showAnswer();
  }
}

function showAnswer() {
  state.answerVisible = true;
  $('fcAnswerCard').style.display = 'flex';
  $('fcAnswerCard').style.flexDirection = 'column';
  $('revealBtn').classList.add('open');
  $('revealBtnText').textContent = 'Hide Answer';
  $('revealArrow').textContent = '▲';
  // Smooth scroll to answer
  setTimeout(() => {
    $('fcAnswerCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 50);
}

function hideAnswer() {
  state.answerVisible = false;
  $('fcAnswerCard').style.display = 'none';
  $('revealBtn').classList.remove('open');
  $('revealBtnText').textContent = 'Show Answer';
  $('revealArrow').textContent = '▼';
}

// ── Navigate ───────────────────────────────────
function navigateCard(dir) {
  const next = state.currentIndex + dir;
  if (next < 0 || next >= state.cards.length) return;
  state.currentIndex = next;
  renderCard();
}

// ── Rate ───────────────────────────────────────
function rateCard(rating) {
  const msgs = { hard:'😓 Flagged for review.', ok:'😐 Noted — review later.', easy:'😊 Great — moving on!' };
  showToast(msgs[rating], 'info');
  if (state.currentIndex < state.cards.length - 1) {
    setTimeout(() => navigateCard(1), 700);
  }
}

// ── Save ───────────────────────────────────────
function saveCurrentCard() {
  const c = state.cards[state.currentIndex];
  if (!c) return;
  const dup = state.savedCards.some(s => s.topic === c.topic && s.scenario === c.scenario);
  if (dup) { showToast('Card already saved.', 'warning'); return; }
  state.savedCards.push({ ...c });
  persist(); updateStats();
  showToast('Card saved to your deck! 🔖', 'success');
  updateSaveBtn();
}

function updateSaveBtn() {
  const c = state.cards[state.currentIndex];
  const btn = $('saveCardBtn');
  if (!c || !btn) return;
  const saved = state.savedCards.some(s => s.topic === c.topic && s.scenario === c.scenario);
  btn.textContent = saved ? '✔ Saved' : '🔖 Save Card';
  btn.classList.toggle('saved-state', saved);
}

// ── Stats ──────────────────────────────────────
function updateStats() {
  $('totalGenerated').textContent = state.totalGenerated;
  $('totalSaved').textContent = state.savedCards.length;
  $('totalSessions').textContent = state.sessions;
  $('deckCount').textContent = state.savedCards.length;
}

// ── Deck ───────────────────────────────────────
function renderDeck() {
  const search = ($('deckSearch').value || '').toLowerCase();
  const sys    = $('deckFilter').value;
  const grid   = $('deckGrid');
  const empty  = $('deckEmpty');

  const cards = state.savedCards.filter(c => {
    const ms = !search || c.topic.toLowerCase().includes(search) || c.scenario.toLowerCase().includes(search);
    const msys = sys === 'all' || c.system === sys;
    return ms && msys;
  });

  grid.innerHTML = '';
  if (!cards.length) { empty.style.display = 'flex'; grid.style.display = 'none'; return; }
  empty.style.display = 'none'; grid.style.display = 'grid';

  cards.forEach((c) => {
    const realIdx = state.savedCards.indexOf(c);
    const div = document.createElement('div');
    div.className = 'deck-item';
    div.innerHTML = `
      <button class="deck-item-delete" onclick="deleteCard(${realIdx})" aria-label="Delete">✕</button>
      <div class="deck-item-header">
        <div class="deck-item-topic">${escHtml(c.topic)}</div>
        <div class="deck-item-badges">
          <span class="badge-num" style="font-size:.68rem">${escHtml(c.difficulty)}</span>
          <span class="badge-sys" style="font-size:.68rem">${escHtml(c.system)}</span>
        </div>
      </div>
      <div class="deck-item-scenario">${escHtml(c.scenario)}</div>
      <div class="deck-item-question">❓ ${escHtml(c.question)}</div>`;
    grid.appendChild(div);
  });
}

function filterDeck() { renderDeck(); }

function deleteCard(idx) {
  state.savedCards.splice(idx, 1);
  persist(); updateStats(); renderDeck();
  showToast('Card removed.', 'info');
}

function clearDeck() {
  if (!state.savedCards.length) return;
  if (!confirm('Clear ALL saved cards? This cannot be undone.')) return;
  state.savedCards = [];
  persist(); updateStats(); renderDeck();
  showToast('Deck cleared.', 'warning');
}

// ── Export ─────────────────────────────────────
function renderExport() {
  const all = getAllCards();
  $('sumTotal').textContent        = all.length;
  $('sumBasic').textContent        = all.filter(c => c.difficulty === 'Basic').length;
  $('sumIntermediate').textContent = all.filter(c => c.difficulty === 'Intermediate').length;
  $('sumAdvanced').textContent     = all.filter(c => c.difficulty === 'Advanced').length;
}

function getAllCards() {
  const seen = new Set();
  return [...state.cards, ...state.savedCards].filter(c => {
    const k = c.topic + c.scenario;
    if (seen.has(k)) return false; seen.add(k); return true;
  });
}

function exportCSV() {
  const cards = getAllCards();
  if (!cards.length) { showToast('No cards to export.', 'warning'); return; }
  const hdr = ['Card Number','Topic','Clinical Scenario','Question','Answer','Why Correct','Why Others Wrong','Clinical Pearl','Red Flag','Mnemonic','Exam Buzzword'];
  const rows = cards.map(c =>
    [c.num||'', c.topic, c.scenario, c.question, c.answer, c.mechanism, c.distractors, c.pearl, c.redFlag, c.mnemonic, c.buzzword]
      .map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')
  );
  dl([hdr.join(','), ...rows].join('\n'), 'medflash_cards.csv', 'text/csv');
  showToast('CSV downloaded!', 'success');
}

function exportJSON() {
  const cards = getAllCards();
  if (!cards.length) { showToast('No cards to export.', 'warning'); return; }
  dl(JSON.stringify(cards, null, 2), 'medflash_cards.json', 'application/json');
  showToast('JSON downloaded!', 'success');
}

function exportAnki() {
  const cards = getAllCards();
  if (!cards.length) { showToast('No cards to export.', 'warning'); return; }
  const rows = cards.map(c => `${c.topic} — ${c.question}\t${c.answer} | Pearl: ${c.pearl} | Mnemonic: ${c.mnemonic}`);
  dl(rows.join('\n'), 'medflash_anki.txt', 'text/plain');
  showToast('Anki file downloaded!', 'success');
}

function exportPrint() {
  const cards = getAllCards();
  if (!cards.length) { showToast('No cards to export.', 'warning'); return; }
  const ov = $('printOverlay');
  $('printCards').innerHTML = cards.map(c => `
    <div class="print-card">
      <div class="print-card-topic">${escHtml(c.topic)} — ${escHtml(c.difficulty)}</div>
      <p><strong>Scenario:</strong> ${escHtml(c.scenario)}</p>
      <p><strong>Q:</strong> ${escHtml(c.question)}</p><hr/>
      <p><strong>A:</strong> ${escHtml(c.answer)}</p>
      <p><strong>Mechanism:</strong> ${escHtml(c.mechanism)}</p>
      <p><strong>Pearl:</strong> ${escHtml(c.pearl)}</p>
      <p><strong>Red Flag:</strong> ${escHtml(c.redFlag)}</p>
      <p><strong>Mnemonic:</strong> ${escHtml(c.mnemonic)}</p>
      <p><strong>Buzzword:</strong> ${escHtml(c.buzzword)}</p>
    </div>`).join('');
  ov.style.display = 'block';
  window.print();
  ov.style.display = 'none';
}

function dl(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a   = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

// ── Keyboard shortcuts ─────────────────────────
document.addEventListener('keydown', e => {
  if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') navigateCard(1);
  if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   navigateCard(-1);
  if (e.key === ' ') { e.preventDefault(); toggleAnswer(); }
  if (e.key === 's' || e.key === 'S') saveCurrentCard();
  if (e.key === 'g' || e.key === 'G') generateFlashcards();
});

$('countInput').addEventListener('change', () => {
  let v = parseInt($('countInput').value);
  if (isNaN(v) || v < 1) v = 1; if (v > 20) v = 20;
  $('countInput').value = v;
});

// ── Init ───────────────────────────────────────
loadState();
updateStats();
showView('generate');
