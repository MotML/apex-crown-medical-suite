import type { LectureShard } from '../../types/schema.ts'

export const lec02Shard: LectureShard = {
  lecture: {
    id: 'lec02',
    code: 'RHEUM-01',
    title: 'Introduction to Rheumatology: Bone Remodeling & Musculoskeletal Investigations',
    specialty: 'Rheumatology (Internal Medicine)',
    pillar: 'Musculoskeletal & Autoimmune',
    totalSlides: 9,
    nonBlankSlides: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    onePageSummary: {
      anchorPearls: [
        'Musculoskeletal disorders cause 1/3 of physical disability across all ages (most common cause in older people; female predominance); bone remodeling cycles through 4 phases: Quiescence -> Resorption (~10 days until osteoclast apoptosis) -> Reversal -> Formation (osteoblast ALP degrades pyrophosphate to mineralize osteoid) [S:1, S:2].',
        'Normal synovial fluid is small-volume, clear/pale yellow, highly viscous, with < 200 cells/cc; inflammation raises neutrophil turbidity and degrades hyaluronan/aggrecan (lowering viscosity). Joint aspiration is mandatory in ALL patients with acute monoarthritis [S:3].',
        'DXA (lumbar spine, hip, forearm) defines Osteoporosis in postmenopausal women and men > 50 yr as T-score <= -2.5 (Slide 5 omits minus sign by typo), Osteopenia -1.0 to -2.5, Normal -1.0 to +2.5, and High Bone Mass > +2.5 (most commonly Osteoarthritis) [S:5].',
        'CRP is more specific than ESR EXCEPT in SLE and systemic sclerosis, where active disease often displays a NORMAL CRP alongside an ELEVATED ESR; serum urate may temporarily FALL during an acute gout attack [S:5].',
        'ACPA (70% sensitivity, > 95% specificity, PAD arginine-to-citrulline conversion) is preferred over IgM RF for RA diagnosis and precedes symptoms by years; ANA has 100% sensitivity (10%-40% specificity) for SLE, while high anti-dsDNA + low C3 (complement consumption) track active renal/CNS lupus [S:6, S:7, S:9].',
      ],
      topTraps: [
        'Slide 5 DXA Minus-Sign Typo [Shield]: Slide 5 prints "steoporosis is defined ... by a T-score of 2.5 or below" — true diagnostic cutoff is T-score <= -2.5 (since +2.5 or above indicates high bone mass in OA) [S:5].',
        'Acute Gout Uric Acid Trap: NEVER exclude acute gout because serum uric acid is normal (urate temporarily falls during an acute attack), and NEVER confirm gout from hyperuricemia alone (most hyperuricemic people never develop gout) [S:5].',
        'CRP-ESR Dissociation Trap: Active SLE or systemic sclerosis characteristically presents with a raised ESR but normal CRP — a markedly elevated CRP in SLE should prompt suspicion of superimposed infection (or serositis) [S:5].',
      ],
      rapidNumbers: [
        { label: 'Normal Synovial Fluid Cell Count', value: '< 200 cells/cc (high viscosity)', slide: 3 },
        { label: 'Osteoclast Resorption Lifespan', value: '~10 days -> apoptosis', slide: 1 },
        { label: 'ACPA vs RF Sensitivity / Specificity', value: 'Sens 70% | ACPA Spec > 95%', slide: 6 },
        { label: 'ANA Sensitivity vs Specificity in SLE', value: 'Sens 100% | Spec 10%-40%', slide: 7 },
      ],
    },
    completeSlideRef: [
      { slideNumber: 1, topic: 'MSK Epidemiology, Functions & Bone Remodeling', coreTakeaway: '1/3 of all disability; 3 MSK roles; 4 remodeling phases (quiescence, resorption ~10d, reversal, ALP osteoid mineralization).', coverageStatus: 'Exam Alert', linkedCardId: 'lec02-c1' },
      { slideNumber: 2, topic: 'Remodeling Cycle & Box 24.1 Regulators', coreTakeaway: 'RANKL (activates RANK resorption) vs OPG (decoy inhibitor); Wnt (LRP bone formation) vs Sclerostin (inhibits Wnt/LRP); PTH/TH, Oestrogen, Glucocorticoid.', coverageStatus: 'Exam Alert', linkedCardId: 'lec02-c1' },
      { slideNumber: 3, topic: 'Synovial Fluid Aspiration & Box 24.3 X-Ray Signs', coreTakeaway: 'Normal SF <200/cc; aspiration mandatory in all acute monoarthritis; classic X-ray hallmarks of RA, OP, Paget, PsA, OA.', coverageStatus: 'Exam Alert', linkedCardId: 'lec02-c2' },
      { slideNumber: 4, topic: '99mTc Bone Scintigraphy & MRI (Boxes 24.4, 24.5)', coreTakeaway: 'Early bone scan = perfusion, delayed = remodeling; MRI T1 = anatomy, T2/STIR/gadolinium = water/synovitis/erosions.', coverageStatus: 'Slide Covered', linkedCardId: 'lec02-c2' },
      { slideNumber: 5, topic: 'US, CT, DXA T-Scores & Blood Biochemistry', coreTakeaway: 'US synovitis/guided injection; DXA T-scores (<=-2.5 OP, -1 to -2.5 osteopenia, >+2.5 OA); acute gout urate drop; SLE normal CRP/high ESR.', coverageStatus: 'Exam Alert', linkedCardId: 'lec02-c2' },
      { slideNumber: 6, topic: 'RF (Box 24.8) & Anti-CCP / ACPA Immunology', coreTakeaway: 'IgM RF targets IgG Fc (RA nodules 100%, Sjogren/cryo 90%, overall RA 70%, age >65 20%); ACPA (PAD citrullination) >95% specific.', coverageStatus: 'Exam Alert', linkedCardId: 'lec02-c3' },
      { slideNumber: 7, topic: 'ANA (Box 24.9), Anti-dsDNA & ENA Overview', coreTakeaway: 'ANA 100% sensitive in SLE/MCTD/AIH (low spec 10-40%, not tied to activity); high anti-dsDNA tracks severe renal/CNS SLE.', coverageStatus: 'Exam Alert', linkedCardId: 'lec02-c3' },
      { slideNumber: 8, topic: 'Box 24.10 Specific ENA Autoantibody Profiles', coreTakeaway: 'Centromere (lcSSc 98% spec), Histone (drug lupus 80%), Jo-1 (PM/DM + ILD), Ro/SS-A (neonatal lupus/CHB), La/SS-B, RNP (MCTD 100%), Sm (SLE renal), Scl-70 & RNA-pol (dcSSc).', coverageStatus: 'Exam Alert', linkedCardId: 'lec02-c3' },
      { slideNumber: 9, topic: 'Antiphospholipid, ANCA, Complement, Biopsy & EMG', coreTakeaway: 'c-ANCA (PR3) vs p-ANCA (MPO); low C3 active SLE consumption; synovial/temporal artery/vasculitis/muscle biopsy & EMG.', coverageStatus: 'Exam Alert', linkedCardId: 'lec02-c3' },
    ],
  },

  cards: [
    {
      id: 'lec02-c1',
      lectureId: 'lec02',
      index: 1,
      title: 'Musculoskeletal Epidemiology, Functions & Bone Remodeling Molecular Axis',
      pillar: 'Musculoskeletal & Autoimmune',
      tier: 1,
      slides: [1, 2],
      clincher:
        'Osteoblasts mineralize osteoid by secreting {{em:alkaline phosphatase (ALP)}} to degrade {{cr:pyrophosphate}} (a natural mineralization inhibitor), while {{am:Osteoprotegerin (OPG)}} acts as a decoy receptor blocking {{cr:RANKL->RANK}} osteoclastogenesis.',
      subTopics: [
        {
          id: 'lec02-c1-s1',
          index: 1,
          title: 'MSK Burden, Core Functions & Four-Phase Remodeling Cycle',
          pureBasicScience: true,
          slides: [1],
          inlineScans: [],
          decisionLadders: [],
          slots: [
            {
              category: 'Epidemiology & Risk',
              bullets: [
                {
                  id: 'lec02-b1',
                  slide: 1,
                  tier: 2,
                  text: '{{b:Disability Burden & Demographics}}: Musculoskeletal disorders manifest primarily with {{ul:pain and locomotor impairment}}, predominate in {{am:women}} and older age, represent the {{cr:#1 cause of physical disability}} in older adults, and account for {{code:one-third (1/3)}} of physical disability across all ages.',
                  conciseText: '{{b:MSK Burden}}: Female/elderly predominance; #1 elderly disability; {{code:1/3}} of disability at all ages.',
                },
              ],
            },
            {
              category: 'Anatomy & Physiology',
              bullets: [
                {
                  id: 'lec02-b2',
                  slide: 1,
                  tier: 1,
                  text: '{{b:Three Physiological MSK Roles}}: (1) Body movement, (2) structural protective framework for internal organs, and (3) mineral homeostatic reservoir storing {{code:calcium and phosphate}}.',
                  conciseText: '{{b:3 MSK Roles}}: Locomotion, organ protection, and {{code:Ca2+ / PO4}} mineral reservoir.',
                },
                {
                  id: 'lec02-b3',
                  slide: 1,
                  tier: 1,
                  text: '{{b:Four-Phase Bone Remodeling Cycle}}: {{bl:Quiescence}} -> {{cr:Resorption}} (chemotaxis at microdamage recruits blood osteoclast precursors; osteoclasts resorb bone for {{code:~10 days}} before {{ul:apoptosis}}) -> {{am:Reversal}} (osteoblast precursor recruitment) -> {{em:Formation}} (osteoblasts lay unmineralized {{ul:osteoid}}, then mineralize it; trapped osteoblasts become regulatory {{bl:osteocytes}} or bone-lining cells).',
                  conciseText: '{{b:4 Remodeling Phases}}: Quiescence -> Resorption ({{code:~10 d}} -> apoptosis) -> Reversal -> Formation (osteoid -> osteocytes).',
                },
                {
                  id: 'lec02-b4',
                  slide: 1,
                  tier: 1,
                  badges: ['[Trap]'],
                  text: '{{b:ALP-Pyrophosphate Mineralization Gate}}: Osteoblast-derived {{em:alkaline phosphatase (ALP)}} is indispensable for bone mineralization because it degrades {{cr:pyrophosphate}}, an endogenous inhibitor of hydroxyapatite crystallization.',
                  conciseText: '{{b:ALP Mechanism}}: Osteoblast ALP degrades {{cr:pyrophosphate}} (mineralization inhibitor).',
                },
              ],
            },
          ],
          visual: {
            id: 'vis-lec02-remodel-timeline',
            archetype: 'staging-timeline',
            title: 'Four-Phase Cyclical Bone Remodeling & Osteoblast Fate',
            summary:
              'Follows skeletal microdamage repair from osteoclast chemotaxis (~10-day resorption) through ALP-driven osteoid mineralization.',
            stages: [
              {
                id: 'rm-1',
                label: '1. Quiescence & Microdamage',
                detail: 'Resting bone-lining surface releases local chemotactic signals at microdamage sites to attract circulating osteoclast precursors.',
                metric: 'Local Trigger',
              },
              {
                id: 'rm-2',
                label: '2. Resorption (~10 Days) & 3. Reversal',
                detail: 'Osteoclasts excavate bone for ~10 days then undergo apoptosis, initiating reversal and recruitment of osteoblast precursors.',
                metric: '~10d -> Apoptosis',
                alert: 'warn',
              },
              {
                id: 'rm-3',
                label: '4. Osteoid Formation & ALP Mineralization',
                detail: 'Mature osteoblasts secrete osteoid and ALP (degrading inhibitory pyrophosphate); trapped cells differentiate into regulatory osteocytes.',
                metric: 'ALP Clears PPi',
                alert: 'normal',
              },
            ],
          },
        },
        {
          id: 'lec02-c1-s2',
          index: 2,
          title: 'Paracrine & Endocrine Regulators of Bone Remodeling (Box 24.1)',
          pureBasicScience: true,
          slides: [2],
          inlineScans: [2],
          decisionLadders: [],
          slots: [
            {
              category: 'Etiology & Mechanism',
              bullets: [
                {
                  id: 'lec02-b5',
                  slide: 2,
                  tier: 1,
                  text: '{{b:RANKL vs. Osteoprotegerin (OPG) Resorption Axis}}: {{cr:RANKL}} (secreted by osteocytes, stromal cells, activated T cells) activates {{code:RANK}} to stimulate bone resorption; {{em:Osteoprotegerin}} (stromal cells, lymphocytes) acts as a {{ul:decoy receptor for RANKL}} to inhibit resorption.',
                  conciseText: '{{b:RANKL vs OPG}}: {{cr:RANKL}} (osteocytes/stromal/T cells) activates RANK resorption; {{em:OPG}} decoy receptor blocks it.',
                },
                {
                  id: 'lec02-b6',
                  slide: 2,
                  tier: 1,
                  text: '{{b:Wnt vs. Sclerostin Formation Axis}}: Stromal {{em:Wnt}} activates {{code:LRP}} receptors to stimulate bone formation, whereas osteocyte-secreted {{cr:Sclerostin}} blocks Wnt binding on {{code:LRP}} receptors to {{ul:inhibit bone formation}}.',
                  conciseText: '{{b:Wnt vs Sclerostin}}: {{em:Wnt}} activates LRP formation; osteocyte {{cr:Sclerostin}} blocks Wnt/LRP.',
                },
                {
                  id: 'lec02-b7',
                  slide: 2,
                  tier: 1,
                  badges: ['[Trap]'],
                  text: '{{b:Systemic Hormonal Regulators}}: {{am:PTH}} and {{am:Thyroid hormone}} increase {{ul:BOTH resorption and formation}}; {{em:Oestrogen}} inhibits bone resorption; {{cr:Glucocorticoids}} (adrenal/exogenous) directly {{ul:inhibit bone formation}}.',
                  conciseText: '{{b:Hormones}}: PTH & Thyroid increase BOTH turnover arms; Oestrogen inhibits resorption; Glucocorticoids inhibit formation.',
                },
              ],
            },
          ],
          visual: {
            id: 'vis-lec02-box241',
            archetype: 'slide-hotspot-occlusion',
            title: 'Forensic Slide Hotspot: Bone Remodeling Cycle & Box 24.1 Regulators',
            summary:
              'Occlude and test the antagonistic molecular pairs (RANKL/OPG and Wnt/Sclerostin) and hormonal actions directly on Slide 2.',
            slideImage: '/slides/lec02_s02.jpg',
            stages: [
              {
                id: 'b241-1',
                label: 'Osteoclast Resorption & Apoptosis',
                detail: 'Driven by RANKL -> RANK signaling; halted after ~10 days by osteoclast apoptosis and OPG decoy binding.',
                metric: 'RANKL / OPG',
                alert: 'warn',
                x: 82,
                y: 28,
              },
              {
                id: 'b241-2',
                label: 'Osteoid Formation & Osteocytes',
                detail: 'Driven by Wnt -> LRP signaling; inhibited by osteocyte Sclerostin and exogenous Glucocorticoids.',
                metric: 'Wnt / Sclerostin',
                x: 20,
                y: 34,
              },
              {
                id: 'b241-3',
                label: 'Box 24.1 Regulator Matrix',
                detail: 'Oestrogen inhibits resorption; PTH and Thyroid hormone accelerate both resorption and formation.',
                metric: '8 Mediators',
                alert: 'critical',
                x: 50,
                y: 80,
              },
            ],
          },
        },
      ],
      saList: {
        id: 'lec02-salist-1',
        title: 'Four Sequential Phases & Key Molecular Pairs of Bone Remodeling',
        slide: 1,
        items: [
          'Quiescence phase: resting bone surface covered by bone-lining cells until microdamage occurs',
          'Resorption phase (~10 days): RANKL-stimulated osteoclasts resorb bone then undergo apoptosis (inhibited by OPG decoy & oestrogen)',
          'Reversal phase: coupling transition recruiting osteoblast precursors to the resorbed lacuna',
          'Formation phase: Wnt/LRP-stimulated osteoblasts deposit osteoid and ALP (degrades pyrophosphate; inhibited by sclerostin & glucocorticoids)',
        ],
      },
      deltaTrap: {
        kind: 'evil-twin',
        title: 'Evil-Twin Mechanism Contrast: Oestrogen Deficiency vs. Glucocorticoid-Induced Bone Loss',
        body: 'Per Box 24.1 [S:2], {{b:Oestrogen}} physiologically {{ul:inhibits bone resorption}} (so menopause unleashes osteoclast resorption), whereas {{b:Glucocorticoids}} directly {{ul:inhibit osteoblast bone formation}} — making steroid osteoporosis uniquely a formation-suppression lesion!',
      },
      retrievalGate: {
        kind: 'three-sec-check',
        id: 'lec02-3sec-1',
        slide: 2,
        question: 'Which cell secretes Sclerostin, and what is its exact receptor mechanism on bone remodeling?',
        answer: 'Osteocytes secrete Sclerostin, which inhibits bone formation by blocking the effect of Wnt on LRP (lipoprotein receptor-related protein) receptors.',
      },
    },

    {
      id: 'lec02-c2',
      lectureId: 'lec02',
      index: 2,
      title: 'Synovial Fluid Aspiration, MSK Imaging Modalities, DXA & Biochemistry',
      pillar: 'Musculoskeletal & Autoimmune',
      tier: 1,
      slides: [3, 4, 5],
      subTopics: [
        {
          id: 'lec02-c2-s1',
          index: 1,
          title: 'Arthrocentesis, Plain Radiographs (Box 24.3), Scintigraphy, MRI, US & DXA',
          slides: [3, 4, 5],
          inlineScans: [3, 4],
          slots: [
            {
              category: 'Diagnostic Workup',
              bullets: [
                {
                  id: 'lec02-b8',
                  slide: 3,
                  tier: 1,
                  badges: ['[Emerg]', '[1st-Line]'],
                  text: '{{b:Synovial Fluid (SF) Aspiration}}: Normal SF is small-volume, clear/pale yellow, {{em:high viscosity}}, with {{code:< 200 cells/cc}}. Inflammation raises volume/neutrophil turbidity and {{cr:lowers viscosity}} {{why:Enzymatic degradation of hyaluronan and aggrecan}}. Perform arthrocentesis (WBC/diff, protein, glucose, LDH, Gram stain, C/S, crystals, cytology) in {{b:ALL acute monoarthritis}} (septic, crystal, hemarthrosis).',
                  conciseText: '{{b:Arthrocentesis}}: Normal SF {{code:< 200/cc}}, high viscosity; mandatory in {{b:all acute monoarthritis}}.',
                },
                {
                  id: 'lec02-b9',
                  slide: 3,
                  tier: 1,
                  text: '{{b:Radiographic Signatures (Box 24.3)}}: {{cr:RA}} = periarticular osteoporosis, {{ul:marginal erosions}}, subluxation, space narrowing; {{am:OA}} = space narrowing, {{ul:osteophytes, subchondral sclerosis, subchondral cysts}}, deformity; {{bl:Psoriatic arthritis}} = sacroiliitis, syndesmophytes, proliferative enthesis erosions, enthesophytes, juxta-articular new bone; {{em:Paget disease}} = bone expansion, mixed osteosclerosis/lysis, abnormal trabeculae, pseudofractures.',
                  conciseText: '{{b:X-Ray Hallmarks}}: RA (marginal erosions, periarticular OP) vs OA (osteophytes, subchondral sclerosis/cysts) vs PsA (enthesophytes/new bone) vs Paget (expansion, pseudofractures).',
                },
                {
                  id: 'lec02-b10',
                  slide: 4,
                  tier: 1,
                  text: '{{b:99mTc-Bisphosphonate Bone Scan & MRI}}: Bone scintigraphy {{am:early phase}} = blood perfusion (inflamed synovium, Paget, bone tumors) vs {{bl:delayed phase}} (hours later) = {{ul:bone remodeling}} (metastases, Paget, Looser zones/osteomalacia, CRPS, HPOA, spondyloarthritis). MRI {{code:T1}} defines anatomy; {{code:T2}} & fat-suppressed {{code:STIR}} (+ gadolinium) detect tissue water, synovitis, erosions, osteonecrosis, cord compression, and myositis.',
                  conciseText: '{{b:Scintigraphy & MRI}}: Bone scan early=flow, delayed=remodeling; MRI T1=anatomy, T2/STIR/Gd=edema/synovitis/osteonecrosis.',
                },
                {
                  id: 'lec02-b11',
                  slide: 5,
                  tier: 1,
                  badges: ['[Shield]'],
                  text: '{{b:Ultrasound, CT & DXA T-Scores}}: {{em:Ultrasound}} confirms small-joint synovitis/erosions, tendon lesions, and guides joint/bursa injections; {{bl:DXA}} (lumbar spine, hip, forearm) defines {{cr:Osteoporosis <= -2.5}} (postmenopausal women & men >50 yr), {{am:Osteopenia -1.0 to -2.5}}, Normal {{code:-1.0 to +2.5}}, and High Bone Mass {{code:> +2.5}} (most commonly {{ul:osteoarthritis}}).',
                  conciseText: '{{b:US & DXA}}: US guides injections/tendon/synovitis; DXA T-score {{code:<= -2.5}} OP, {{code:-1 to -2.5}} osteopenia, {{code:> +2.5}} OA.',
                },
              ],
            },
          ],
          decisionLadders: [
            {
              id: 'ladder-acute-monoarthritis',
              entityName: 'Acute Monoarthritis (Suspected Septic / Crystal / Hemarthrosis)',
              sourceSlides: [3],
              steps: {
                dx1st: 'Immediate Joint Aspiration (arthrocentesis) in ALL acute monoarthritis patients',
                confirm: 'Synovial fluid Gram stain, culture & sensitivity (C/S), WBC/differential, and crystal microscopy',
                nextAction: 'Assess SF turbidity (neutrophils) & reduced viscosity (hyaluronan/aggrecan degradation) + plain X-ray baseline',
              },
            },
            {
              id: 'ladder-osteoporosis-dxa',
              entityName: 'Osteoporosis Evaluation (Postmenopausal Women & Men > 50 yr)',
              sourceSlides: [3, 5],
              steps: {
                dx1st: 'Dual X-ray Absorptiometry ({{code:DXA}}) at lumbar spine and hip (+/- forearm)',
                confirm: 'T-score {{code:<= -2.5}} confirms Osteoporosis ({{code:-1.0 to -2.5}} = Osteopenia; {{code:> +2.5}} = High BMD, commonly OA)',
                nextAction: 'Plain radiographs if vertebral or non-vertebral fragility fractures / cortical thinning suspected',
              },
            },
          ],
          visual: {
            id: 'vis-lec02-imaging',
            archetype: 'triage-algorithm',
            title: 'MSK Imaging & Synovial Fluid Modality Selection Ladder',
            summary:
              'Matches clinical rheumatic questions to the exact imaging sequence or fluid study taught across Slides 3-5.',
            stages: [
              {
                id: 'im-1',
                label: 'Acute Monoarthritis -> Arthrocentesis',
                detail: 'Mandatory SF Gram stain, culture, WBC/diff (<200/cc normal), and crystals to rule out septic or crystal arthritis.',
                metric: 'SF < 200/cc',
                alert: 'critical',
              },
              {
                id: 'im-2',
                label: 'Soft Tissue / Early Synovitis -> US or MRI STIR',
                detail: 'Ultrasound confirms small-joint synovitis/tendons & guides injection; MRI T2/STIR (+Gd) detects marrow water, osteonecrosis, cord compression.',
                metric: 'T2 / STIR',
                alert: 'warn',
              },
              {
                id: 'im-3',
                label: 'Whole-Skeleton Turnover / BMD -> Bone Scan vs DXA',
                detail: '99mTc-bisphosphonate delayed scan maps metastases/Paget/Looser zones; DXA T-score <= -2.5 diagnoses osteoporosis.',
                metric: 'DXA <= -2.5',
              },
            ],
          },
        },
        {
          id: 'lec02-c2-s2',
          index: 2,
          title: 'Hematologic Monitoring, Acute Gout Urate Trap & CRP-ESR Dissociation',
          slides: [5],
          inlineScans: [],
          decisionLadders: [],
          slots: [
            {
              category: 'Complications & Exam Traps',
              bullets: [
                {
                  id: 'lec02-b12',
                  slide: 5,
                  tier: 1,
                  text: '{{b:DMARD Toxicity Surveillance}}: Synthetic and biologic {{code:DMARDs}} cause bone marrow, renal, and hepatic toxicity — mandating scheduled {{ul:FBC, renal, and liver biochemistry}} monitoring.',
                  conciseText: '{{b:DMARD Safety}}: Regular {{ul:FBC, renal, and hepatic}} monitoring for marrow/organ toxicity.',
                },
                {
                  id: 'lec02-b13',
                  slide: 5,
                  tier: 1,
                  badges: ['[Trap]'],
                  text: '{{b:Serum Uric Acid Dual Paradox in Gout}}: A {{cr:normal serum urate NEVER excludes acute gout}} (urate temporarily {{ul:falls during an acute attack}}), and an {{am:elevated serum urate NEVER confirms gout}} (most hyperuricemic individuals never develop gout).',
                  conciseText: '{{b:Gout Urate Trap}}: Urate falls during acute flare (normal != rule out); asymptomatic hyperuricemia is common (high != confirm).',
                },
                {
                  id: 'lec02-b14',
                  slide: 5,
                  tier: 1,
                  badges: ['[Trap]'],
                  text: '{{b:CRP vs. ESR Dissociation & CPK}}: {{em:CRP}} is generally more specific than ESR for inflammation/infection, {{b:EXCEPT}} in {{cr:SLE and systemic sclerosis}}, where active disease typically presents with a {{ul:normal CRP but elevated ESR}}; {{code:CPK}} aids myopathy/myositis workup despite modest sensitivity/specificity.',
                  conciseText: '{{b:CRP-ESR Exception}}: Active {{cr:SLE & systemic sclerosis}} show {{ul:normal CRP + high ESR}}; CPK screens myositis.',
                },
              ],
            },
          ],
          visual: {
            id: 'vis-lec02-biochem',
            archetype: 'evil-twin-split',
            title: 'Rheumatology Biochemistry Traps: Gout Urate Kinetics & SLE CRP-ESR Split',
            summary:
              'Contrasts common acute-phase and metabolic misinterpretations frequently tested on written internal medicine exams.',
            stages: [
              {
                id: 'bc-1',
                label: 'Acute Gout Flare Urate Dip',
                detail: 'Urinary urate excretion surges during acute IL-1/stress response, causing serum uric acid to drop into the normal range.',
                metric: 'Aspirate SF!',
                alert: 'critical',
              },
              {
                id: 'bc-2',
                label: 'SLE / SSc CRP-ESR Dissociation',
                detail: 'Type-I interferon blunts hepatic CRP synthesis in active SLE/systemic sclerosis while polyclonal hypergammaglobulinemia elevates ESR.',
                metric: 'High ESR / Nl CRP',
                alert: 'warn',
              },
              {
                id: 'bc-3',
                label: 'DMARD Organ Surveillance',
                detail: 'Routine FBC + renal/hepatic panels catch asymptomatic DMARD myelosuppression or hepatotoxicity early.',
                metric: 'FBC + LFT/RFT',
              },
            ],
            comparisons: {
              leftTitle: 'Typical Bacterial / RA Flare',
              rightTitle: 'Active Uncomplicated SLE / Systemic Sclerosis',
              rows: [
                { feature: 'C-Reactive Protein (CRP)', left: 'Markedly Elevated', right: 'Often NORMAL despite active flare [S:5]' },
                { feature: 'ESR', left: 'Elevated', right: 'Elevated (polyclonal IgG / immune complexes)' },
              ],
            },
          },
        },
      ],
      deltaTrap: {
        kind: 'shield',
        title: 'Dual-Truth [Shield]: Slide 5 DXA Typo ("T-score of 2.5 or below") vs. WHO Standard (<= -2.5)',
        body: 'Slide 5 text drops the minus sign in {{code:"steoporosis is defined ... by a T-score of 2.5 or below"}}, while the very next sentence correctly writes {{code:"osteopenia ... between -1.0 and -2.5"}} and {{code:"above +2.5 indicate high bone mass, the most common cause being OA"}}.',
        shield: {
          topic: 'DXA T-Score Diagnostic Threshold for Osteoporosis',
          slide: 5,
          localExamKey: 'Slide 5 text has a typographical omission of "-" before 2.5, whereas its surrounding scale (-1.0 to -2.5 osteopenia; > +2.5 high BMD) confirms negative SD scale.',
          internationalStandard: 'WHO / ISCD Standard: Osteoporosis = T-score <= -2.5 (in postmenopausal women and men >= 50 yr); Osteopenia = -1.0 to -2.5; Normal >= -1.0.',
          reconciliation: 'Always select T-score <= -2.5 for osteoporosis and recognize T-score > +2.5 as high bone mass (most commonly osteoarthritis artifact/sclerosis).',
        },
      },
      retrievalGate: {
        kind: 'three-sec-check',
        id: 'lec02-3sec-2',
        slide: 3,
        question: 'Why does synovial fluid viscosity fall during acute joint inflammation, and what is the normal synovial fluid cell count?',
        answer: 'Enzymatic degradation of hyaluronan and aggrecan reduces synovial fluid viscosity; normal synovial fluid contains < 200 cells/cc.',
      },
    },

    {
      id: 'lec02-c3',
      lectureId: 'lec02',
      index: 3,
      title: 'Autoantibodies (RF, ACPA, ANA, ENA, ANCA), Complement, Biopsy & EMG',
      pillar: 'Musculoskeletal & Autoimmune',
      tier: 1,
      slides: [6, 7, 8, 9],
      subTopics: [
        {
          id: 'lec02-c3-s1',
          index: 1,
          title: 'RF vs. ACPA (Box 24.8), ANA (Box 24.9), Anti-dsDNA & ENA Profiles (Box 24.10)',
          slides: [6, 7, 8],
          inlineScans: [6, 7, 8],
          slots: [
            {
              category: 'Diagnostic Workup',
              bullets: [
                {
                  id: 'lec02-b15',
                  slide: 6,
                  tier: 1,
                  badges: ['[1st-Line]'],
                  text: '{{b:Rheumatoid Factor (RF) vs. ACPA}}: Routine {{code:IgM RF}} targets the {{ul:Fc fragment of human IgG}} (positive in {{code:100%}} nodular/extra-articular RA, {{code:70%}} overall RA, {{code:90%}} Sjogren & mixed essential cryoglobulinemia, {{code:50%}} PBC, {{code:40%}} infective endocarditis, {{code:30%}} SLE, {{code:20%}} healthy elderly >65 yr, {{code:15%}} TB). {{em:ACPAs}} target peptides citrullinated by synovial/mucosal {{code:PAD}} enzyme — equal sensitivity ({{code:70%}}) but superior specificity ({{code:> 95%}}), {{ul:preferred over RF}}, and detectable years pre-RA.',
                  conciseText: '{{b:RF vs ACPA}}: IgM RF anti-IgG Fc (non-specific: Sjogren/cryo 90%, elderly 20%); {{em:ACPA}} (PAD citrullination) {{code:>95%}} specific -> preferred for RA.',
                },
                {
                  id: 'lec02-b16',
                  slide: 7,
                  tier: 1,
                  text: '{{b:ANA Screening vs. Anti-dsDNA Monitoring}}: {{am:ANA}} has {{code:100%}} sensitivity in {{ul:SLE, MCTD, and autoimmune hepatitis}} (SSc 60%-80%, Sjogren 40%-70%, DM/PM 30%-80%, RA/thyroid 30%-50%), but {{cr:low specificity (10%-40%)}} and {{ul:does NOT track disease activity}}. High-titre {{cr:anti-dsDNA}} tracks active severe SLE ({{ul:renal & CNS lupus}}).',
                  conciseText: '{{b:ANA vs dsDNA}}: ANA {{code:100%}} sens / {{code:10-40%}} spec (never tracks activity); high {{cr:anti-dsDNA}} monitors renal/CNS SLE.',
                },
                {
                  id: 'lec02-b17',
                  slide: 8,
                  tier: 1,
                  badges: ['[Trap]'],
                  text: '{{b:Box 24.10 Master ENA Associations}}: {{bl:Anti-centromere}} = localized cutaneous SSc (sens 60%, {{code:spec 98%}}); {{cr:Anti-Scl-70 (topoisomerase I)}} & {{cr:Anti-RNA polymerase}} = diffuse SSc (15%; Scl-70 -> {{ul:pulmonary fibrosis}}); {{am:Anti-histone}} = drug-induced lupus ({{code:80%}}); {{em:Anti-Jo-1 (histidyl-tRNA synthetase)}} = PM/DM (20%-30%) with {{ul:interstitial lung disease}}; {{bl:Anti-RNP}} = MCTD ({{code:100%}}); {{cr:Anti-Sm}} = SLE (15%-30%, {{ul:renal disease}}); {{am:Anti-Ro (SS-A)}} = Sjogren (40%-80%) & SLE photosensitivity/SCLE/{{ul:neonatal lupus + congenital heart block}}; {{bl:Anti-La (SS-B)}} = Sjogren (60%) & SLE.',
                  conciseText: '{{b:ENA Key}}: Centromere=lcSSc (98% spec); Scl-70=dcSSc+fibrosis; Histone=DIL (80%); Jo-1=PM/DM+ILD; RNP=MCTD (100%); Sm=SLE renal; Ro=CHB/SCLE.',
                },
              ],
            },
          ],
          decisionLadders: [
            {
              id: 'ladder-ra-serology',
              entityName: 'Suspected Rheumatoid Arthritis (RA) Diagnostic Workup',
              sourceSlides: [3, 4, 5, 6],
              steps: {
                dx1st: 'Order {{code:ACPA}} (anti-CCP; 70% sens, {{code:> 95%}} spec) in preference to IgM RF + baseline plain hand/foot X-rays',
                confirm: 'Ultrasound or fat-suppressed {{code:MRI (T2/STIR +/- gadolinium)}} to detect early small-joint synovitis and marginal erosions',
                avoidCi: 'Relying on positive IgM RF alone in elderly (>65 yr = 20% false-positive), Sjogren (90%), cryoglobulinemia (90%), or endocarditis (40%)',
              },
            },
            {
              id: 'ladder-sle-workup',
              entityName: 'Suspected Systemic Lupus Erythematosus (SLE) & Flare Monitoring',
              sourceSlides: [5, 7, 8, 9],
              steps: {
                dx1st: '{{code:ANA}} screening test (100% sensitivity; negative ANA virtually rules out SLE)',
                confirm: 'Specific ENA / {{code:Anti-Sm}} (renal association), {{code:Anti-dsDNA}}, {{code:Anti-Ro}} (neonatal CHB risk), and antiphospholipid antibodies',
                nextAction: 'Monitor flare activity with {{code:Anti-dsDNA titres}} + {{code:low Complement C3}} consumption (note ESR rises while CRP often stays normal)',
                avoidCi: 'Repeating serial ANA titres to monitor SLE severity or flare activity (ANA does NOT correlate with activity)',
              },
            },
          ],
          visual: {
            id: 'vis-lec02-ena',
            archetype: 'slide-hotspot-occlusion',
            title: 'Forensic Slide Hotspot: Box 24.10 Extractable Nuclear Antigen (ENA) Profiles',
            summary:
              'Occlude disease columns on Slide 8 to drill high-yield board autoantibody pairings (Centromere vs Scl-70, Jo-1 ILD, Maternal Anti-Ro congenital heart block, Anti-Sm renal).',
            slideImage: '/slides/lec02_s08.jpg',
            stages: [
              {
                id: 'ena-1',
                label: 'Anti-Centromere vs Anti-Scl-70',
                detail: 'Anti-centromere = localized cutaneous SSc (98% specific); Anti-Scl-70 (topoisomerase I) = diffuse SSc + pulmonary fibrosis.',
                metric: 'lcSSc vs dcSSc',
                x: 50,
                y: 18,
              },
              {
                id: 'ena-2',
                label: 'Anti-Histone & Anti-Jo-1',
                detail: 'Anti-histone = drug-induced lupus (80%); Anti-Jo-1 (histidyl-tRNA synthetase) = PM/DM + interstitial lung disease.',
                metric: 'DIL & ILD',
                alert: 'warn',
                x: 50,
                y: 31,
              },
              {
                id: 'ena-3',
                label: 'Anti-RNP, Anti-Ro (SS-A) & Anti-Sm',
                detail: 'Anti-RNP = MCTD (100%); Maternal Anti-Ro = neonatal lupus & congenital heart block; Anti-Sm = SLE renal disease.',
                metric: 'CHB & Renal',
                alert: 'critical',
                x: 50,
                y: 68,
              },
            ],
          },
        },
        {
          id: 'lec02-c3-s2',
          index: 2,
          title: 'Antiphospholipid, ANCA Patterns, Complement C3, Tissue Biopsy & EMG',
          slides: [9],
          inlineScans: [],
          slots: [
            {
              category: 'Diagnostic Workup',
              bullets: [
                {
                  id: 'lec02-b18',
                  slide: 9,
                  tier: 1,
                  text: '{{b:Antiphospholipid & ANCA Immunofluorescence}}: {{bl:Antiphospholipid antibodies}} diagnose antiphospholipid syndrome (primary or SLE-associated). {{cr:c-ANCA}} targets {{code:proteinase-3 (PR3)}}; {{am:p-ANCA}} targets {{code:myeloperoxidase (MPO)}} (plus lactoferrin/elastase). False-positive ANCAs occur in autoimmune liver disease, malignancy, bacterial/HIV infection, IBD, RA, SLE, and pulmonary fibrosis.',
                  conciseText: '{{b:aPL & ANCA}}: {{cr:c-ANCA = PR3}}, {{am:p-ANCA = MPO}} (not 100% specific: seen in IBD, HIV/infection, liver disease, SLE/RA).',
                },
                {
                  id: 'lec02-b19',
                  slide: 9,
                  tier: 1,
                  text: '{{b:Complement Consumption}}: {{cr:Low C3}} marks active SLE immune-complex consumption ({{code:low C4}} is less specific for activity); elevated C3 is a non-specific acute-phase reactant.',
                  conciseText: '{{b:Complement}}: {{cr:Low C3}} = active SLE immune-complex consumption (more activity-specific than low C4).',
                },
                {
                  id: 'lec02-b20',
                  slide: 9,
                  tier: 1,
                  text: '{{b:Targeted Biopsy & EMG}}: {{am:Synovial biopsy}} in chronic monoarthritis/tenosynovitis rules out {{ul:mycobacterial (TB) infection}}; {{cr:temporal artery biopsy}} evaluates temporal arteritis; affected-organ biopsy (skin, lung, nasopharynx, gut, kidney, muscle) is sought {{ul:by default}} to confirm systemic vasculitis; {{bl:muscle biopsy + EMG}} investigate myopathy and inflammatory myositis.',
                  conciseText: '{{b:Biopsy & EMG}}: Synovial biopsy -> chronic TB monoarthritis; Temporal artery -> GCA; Organ biopsy -> default for vasculitis; Muscle biopsy + EMG -> myositis.',
                },
              ],
            },
          ],
          decisionLadders: [
            {
              id: 'ladder-vasculitis-myositis',
              entityName: 'Suspected Systemic Vasculitis / Inflammatory Myositis Workup',
              sourceSlides: [5, 8, 9],
              steps: {
                dx1st: 'Vasculitis: {{code:c-ANCA (PR3)}} & {{code:p-ANCA (MPO)}} | Myositis: {{code:CPK}}, {{code:Anti-Jo-1}}, and {{code:EMG}}',
                confirm: 'Affected-tissue biopsy sought BY DEFAULT for systemic vasculitis (temporal artery for GCA; muscle biopsy for myositis)',
                avoidCi: 'Diagnosing systemic vasculitis from positive ANCA alone without ruling out infection (bacterial/HIV), IBD, malignancy, or autoimmune liver disease',
              },
            },
          ],
          visual: {
            id: 'vis-lec02-anca-biopsy',
            archetype: 'signal-cascade',
            title: 'Autoimmune Vasculitis, Lupus Activity & Tissue Confirmation Chain',
            summary:
              'Connects serologic screening patterns (PR3/MPO ANCA, C3 consumption) to mandatory histological or electrodiagnostic confirmation.',
            stages: [
              {
                id: 'vas-1',
                label: 'c-ANCA (PR3) vs p-ANCA (MPO)',
                detail: 'IgG against granulocyte cytoplasmic antigens; screen systemic vasculitis but exclude HIV/bacterial infection & IBD mimics.',
                metric: 'PR3 / MPO',
                alert: 'warn',
              },
              {
                id: 'vas-2',
                label: 'Low C3 + High Anti-dsDNA',
                detail: 'Immune-complex complement consumption lowers C3 alongside rising dsDNA titres in active renal/CNS SLE.',
                metric: 'Low C3',
                alert: 'critical',
              },
              {
                id: 'vas-3',
                label: 'Definitive Tissue Biopsy & EMG',
                detail: 'Default organ biopsy confirms vasculitis; synovial biopsy rules out mycobacterial chronic monoarthritis; EMG + muscle biopsy confirm myositis.',
                metric: 'Histology Gold',
              },
            ],
          },
        },
      ],
      deltaTrap: {
        kind: 'exam-trap',
        title: 'Exam Trap: Chronic Monoarthritis Synovial Biopsy vs. Acute Monoarthritis Aspiration',
        body: 'In {{b:acute monoarthritis}}, immediate {{ul:synovial fluid aspiration}} rules out septic or crystal arthritis [S:3]. In {{b:chronic inflammatory monoarthritis or tenosynovitis}}, {{ul:synovial tissue biopsy}} is specifically indicated to rule out chronic infectious causes — above all {{cr:mycobacterial (tuberculous) arthritis}} [S:9]!',
      },
      retrievalGate: {
        kind: 'written-case',
        id: 'lec02-wc-1',
        slide: 8,
        vignette:
          'A 29-year-old pregnant woman with photosensitive rash, oral ulcers, and thrombocytopenia tests positive for ANA (1:640), elevated ESR with normal CRP, and strongly positive Anti-Ro (SS-A) and Anti-dsDNA antibodies.',
        prompt:
          'State (1) the critical fetal/neonatal cardiac complication linked to maternal Anti-Ro (SS-A), (2) which specific complement protein decrease best indicates active SLE consumption, and (3) why serial ANA titres should NOT be ordered to monitor her disease activity.',
        modelAnswer:
          '(1) Neonatal lupus and congenital heart block; (2) Low complement C3 (due to immune-complex consumption; low C4 is less specific); (3) ANA titres do not correlate with SLE disease severity or activity (use anti-dsDNA and C3 instead).',
        rubric: [
          {
            id: 'rh-rub-1',
            concept: 'Neonatal lupus and congenital heart block',
            acceptedSynonyms: ['congenital heart block', 'heart block', 'neonatal lupus'],
            weight: 40,
          },
          {
            id: 'rh-rub-2',
            concept: 'Low complement C3 due to immune-complex consumption',
            acceptedSynonyms: ['low c3', 'complement c3', 'c3 consumption', 'decreased c3'],
            weight: 30,
          },
          {
            id: 'rh-rub-3',
            concept: 'ANA is not associated with disease activity or severity',
            acceptedSynonyms: ['not associated with disease', 'not correlate with activity', 'does not track activity', 'use anti dsdna'],
            weight: 30,
          },
        ],
      },
    },
  ],

  slideScans: [
    { id: 'scan-lec02-s02', lectureId: 'lec02', slideNumber: 2, imageUrl: '/slides/lec02_s02.jpg', title: '4-Phase Bone Remodeling Cycle & Box 24.1 Regulators', caption: 'Quiescence -> Resorption -> Reversal -> Formation cycle paired with RANKL/OPG, Wnt/Sclerostin, PTH, Thyroid hormone, Oestrogen, and Glucocorticoid actions.', modality: 'Diagram', width: 784, height: 1081, ownerCardId: 'lec02-c1' },
    { id: 'scan-lec02-s03', lectureId: 'lec02', slideNumber: 3, imageUrl: '/slides/lec02_s03.jpg', title: 'Box 24.3 Radiographic Abnormalities in Rheumatic Diseases', caption: 'Plain X-ray hallmarks across Rheumatoid arthritis, Osteoporosis, Paget disease, Psoriatic arthritis, and Osteoarthritis.', modality: 'Table', width: 1096, height: 1121, evilTwinScanId: 'scan-lec02-s04', evilTwinDistinction: 'Slide 3 covers baseline structural X-ray changes, whereas Slide 4 details functional 99mTc bone remodeling scans and fat-suppressed MRI soft-tissue/marrow indications.', ownerCardId: 'lec02-c2' },
    { id: 'scan-lec02-s04', lectureId: 'lec02', slideNumber: 4, imageUrl: '/slides/lec02_s04.jpg', title: 'Boxes 24.4 & 24.5: Bone Scintigraphy & MRI Indications', caption: '99mTc-bisphosphonate bone scan targets (metastases, Paget, Looser zones, CRPS, HPOA, SpA) vs MRI targets (osteonecrosis, cord compression, synovitis, myositis, rotator cuff).', modality: 'Table', width: 784, height: 799, evilTwinScanId: 'scan-lec02-s03', evilTwinDistinction: 'MRI T2/STIR detects early bone marrow edema, osteonecrosis, and synovitis invisible on plain X-rays.', ownerCardId: 'lec02-c2' },
    { id: 'scan-lec02-s06', lectureId: 'lec02', slideNumber: 6, imageUrl: '/slides/lec02_s06.jpg', title: 'Box 24.8 Conditions Associated with Positive Rheumatoid Factor', caption: 'RF positivity rates: RA with nodules/extra-articular 100%, Sjogren 90%, Cryoglobulinemia 90%, RA overall 70%, PBC 50%, Endocarditis 40%, SLE 30%, Age >65 20%, TB 15%.', modality: 'Table', width: 1259, height: 1120, evilTwinScanId: 'scan-lec02-s07', evilTwinDistinction: 'Both IgM RF (Slide 6) and ANA (Slide 7) have high false-positive rates in healthy elderly individuals and non-target infections, requiring ACPA or ENA/dsDNA confirmation.', ownerCardId: 'lec02-c3' },
    { id: 'scan-lec02-s07', lectureId: 'lec02', slideNumber: 7, imageUrl: '/slides/lec02_s07.jpg', title: 'Box 24.9 Conditions Associated with Positive ANA', caption: 'ANA frequency: SLE 100%, MCTD 100%, Autoimmune hepatitis 100%, Systemic sclerosis 60%-80%, Sjogren 40%-70%, DM/PM 30%-80%, RA 30%-50%, Autoimmune thyroid 30%-50%.', modality: 'Table', width: 1280, height: 1210, evilTwinScanId: 'scan-lec02-s06', evilTwinDistinction: 'ANA has 100% sensitivity for SLE/MCTD/AIH but low specificity (10%-40%).', ownerCardId: 'lec02-c3' },
    { id: 'scan-lec02-s08', lectureId: 'lec02', slideNumber: 8, imageUrl: '/slides/lec02_s08.jpg', title: 'Box 24.10 Extractable Nuclear Antigen (ENA) Autoantibodies', caption: 'Specific ENA profiles: Centromere (lcSSc), Histone (drug lupus), Jo-1 (PM/DM + ILD), La/SS-B, RNP (MCTD 100%), Ro/SS-A (neonatal lupus/CHB), RNA-pol, Sm (SLE renal), Scl-70 (dcSSc + lung fibrosis).', modality: 'Table', width: 858, height: 1280, ownerCardId: 'lec02-c3' },
  ],

  qbank: [
    {
      id: 'lec02-q1',
      lectureId: 'lec02',
      cardId: 'lec02-c1',
      tier: 1,
      slide: 2,
      imageScanId: 'scan-lec02-s02',
      stem: 'During the formation phase of adult skeletal remodeling, osteocytes secrete a regulatory glycoprotein that inhibits excessive osteoblastic bone formation by antagonizing Wnt signaling at LRP receptors (Box 24.1). Which mediator performs this exact inhibitory action?',
      options: [
        'Sclerostin secreted by embedded osteocytes',
        'Osteoprotegerin secreted by stromal cells',
        'Alkaline phosphatase degrading pyrophosphate',
        'RANKL secreted by activated T lymphocytes',
      ],
      correctIndex: 0,
      explanation:
        'Sclerostin is produced by osteocytes and inhibits bone formation by blocking the effect of Wnt on LRP (lipoprotein receptor-related protein) receptors. Osteoprotegerin inhibits bone resorption by acting as a decoy receptor for RANKL.',
      optionRationales: [
        'Correct: Osteocyte Sclerostin blocks Wnt activation of LRP receptors, inhibiting bone formation.',
        'Incorrect: OPG is a decoy receptor for RANKL that inhibits osteoclast bone resorption.',
        'Incorrect: Osteoblast ALP degrades pyrophosphate to promote osteoid mineralization.',
        'Incorrect: RANKL activates RANK to stimulate osteoclast bone resorption.',
      ],
    },
    {
      id: 'lec02-q2',
      lectureId: 'lec02',
      cardId: 'lec02-c2',
      tier: 1,
      slide: 5,
      stem: 'A 54-year-old man wakes with an acutely swollen, erythematous first metatarsophalangeal joint. Serum uric acid measured during the acute painful attack returns within the normal reference range, while CRP is markedly elevated. Which interpretation is MOST accurate?',
      options: [
        'Normal serum urate excludes acute gouty arthritis',
        'Urate temporarily falls during acute gout attacks',
        'Elevated CRP proves systemic lupus erythematosus',
        'Joint aspiration should be deferred until urate rises',
      ],
      correctIndex: 1,
      explanation:
        'Serum uric acid levels temporarily fall during an acute gout flare, so a normal level never excludes acute gout; urgent joint aspiration of acute monoarthritis for crystal and Gram/culture analysis is pivotal.',
      optionRationales: [
        'Incorrect: A normal serum urate during an acute flare never rules out gout.',
        'Correct: Acute uricosuria during flares transiently lowers serum urate.',
        'Incorrect: Uncomplicated active SLE typically has a normal CRP with elevated ESR.',
        'Incorrect: Joint aspiration must be carried out in all individuals with acute monoarthritis.',
      ],
    },
    {
      id: 'lec02-q3',
      lectureId: 'lec02',
      cardId: 'lec02-c2',
      tier: 1,
      slide: 5,
      stem: 'A 63-year-old postmenopausal woman undergoes lumbar spine and hip dual X-ray absorptiometry (DXA). Reconciling the Slide 5 typographical omission with WHO standards, which T-score range defines osteopenia versus established osteoporosis?',
      options: [
        'Osteopenia -1.0 to -2.5; Osteoporosis <= -2.5',
        'Osteopenia +1.0 to +2.5; Osteoporosis >= +2.5',
        'Osteopenia 0 to -1.0; Osteoporosis -1.0 to -2.0',
        'Osteopenia <= -2.5; Osteoporosis below -4.0',
      ],
      correctIndex: 0,
      explanation:
        'In postmenopausal women and men > 50 years old, normal BMD is -1.0 to +2.5, osteopenia is between -1.0 and -2.5, osteoporosis is <= -2.5, and values above +2.5 indicate high bone mass (most commonly osteoarthritis).',
      optionRationales: [
        'Correct: Matches the exact WHO T-score intervals taught on Slide 5.',
        'Incorrect: T-scores above +2.5 represent high bone mass (most commonly OA).',
        'Incorrect: Values between 0 and -1.0 are normal BMD.',
        'Incorrect: <= -2.5 already defines osteoporosis.',
      ],
      shieldNote:
        'Dual-Truth [Shield]: Slide 5 text accidentally dropped the minus sign ("2.5 or below"), whereas the immediately following osteopenia range ("-1.0 and -2.5") confirms the negative T-score scale.',
    },
    {
      id: 'lec02-q4',
      lectureId: 'lec02',
      cardId: 'lec02-c3',
      tier: 1,
      slide: 6,
      stem: 'A 46-year-old woman presents with 8 weeks of symmetric small-joint hand swelling. Why should anti-citrullinated peptide antibody (ACPA) testing be used in preference to IgM rheumatoid factor (RF) when establishing a diagnosis of rheumatoid arthritis?',
      options: [
        'ACPA has 100% sensitivity while RF has 15% sensitivity',
        'ACPA offers > 95% specificity with ~70% sensitivity',
        'IgM RF cannot be detected in nodular extra-articular RA',
        'ACPA rises exclusively after radiographic joint subluxation',
      ],
      correctIndex: 1,
      explanation:
        'ACPAs (recognizing arginine converted to citrulline by PAD enzyme) share similar sensitivity to RF for RA (~70%) but possess much higher specificity (> 95%) and can appear years before clinical onset.',
      optionRationales: [
        'Incorrect: Both ACPA and RF have ~70% sensitivity for RA.',
        'Correct: ACPA achieves > 95% specificity alongside ~70% sensitivity.',
        'Incorrect: RF is positive in ~100% of RA with nodules and extra-articular manifestations.',
        'Incorrect: ACPA can be detected in asymptomatic individuals years before RA develops.',
      ],
    },
    {
      id: 'lec02-q5',
      lectureId: 'lec02',
      cardId: 'lec02-c3',
      tier: 1,
      slide: 8,
      imageScanId: 'scan-lec02-s08',
      stem: 'A 49-year-old patient with proximal muscle weakness, elevated creatine phosphokinase, myopathic EMG potentials, and bibasilar interstitial lung disease undergoes ENA panel testing (Box 24.10). Which autoantibody is MOST specifically associated with this syndrome?',
      options: [
        'Anti-Jo-1 (anti-histidyl-tRNA synthetase)',
        'Anti-centromere antibody (98% specific)',
        'Anti-histone antibody (80% frequency)',
        'Anti-Sm (anti-Smith) nuclear antibody',
      ],
      correctIndex: 0,
      explanation:
        'Anti-Jo-1 (anti-histidyl-tRNA synthetase) occurs in 20%-30% of polymyositis/dermatomyositis and overlap syndromes and is particularly associated with interstitial lung disease.',
      optionRationales: [
        'Correct: Anti-Jo-1 links inflammatory myositis (PM/DM) directly with interstitial lung disease.',
        'Incorrect: Anti-centromere is associated with localized cutaneous systemic sclerosis.',
        'Incorrect: Anti-histone is associated with drug-induced lupus (80%).',
        'Incorrect: Anti-Sm is specific to SLE (15%-30%) and lupus renal disease.',
      ],
    },
  ],

  pastExams: [],

  matrices: [
    {
      id: 'mat-lec02-autoab',
      lectureId: 'lec02',
      title: 'Rheumatology Autoantibody & Acute-Phase Master Matrix',
      subtitle: 'Synthesized from Slides 5-9 & Boxes 24.8, 24.9, 24.10',
      entities: ['Rheumatoid Arthritis', 'Active SLE', 'Localized vs Diffuse SSc', 'PM/DM & Systemic Vasculitis'],
      rows: [
        {
          feature: 'Primary Screening / Specific Ab',
          values: [
            'ACPA (70% sens, >95% spec) > IgM RF',
            'ANA (100% sens) -> Anti-dsDNA & Anti-Sm',
            'lcSSc: Anti-centromere (98% spec) | dcSSc: Scl-70 / RNA-pol',
            'Myositis: Anti-Jo-1 (ILD) | Vasculitis: c-ANCA (PR3), p-ANCA (MPO)',
          ],
        },
        {
          feature: 'Activity & Acute-Phase Profile',
          values: [
            'Elevated CRP & ESR',
            'High Anti-dsDNA + Low C3; High ESR with NORMAL CRP',
            'High ESR often with normal CRP; Scl-70 -> lung fibrosis',
            'CPK + EMG + Muscle Biopsy (PM/DM); Default Organ Biopsy (Vasculitis)',
          ],
        },
      ],
    },
  ],

  pathways: [
    {
      id: 'pw-lec02-msk',
      lectureId: 'lec02',
      title: 'Musculoskeletal Presentation & Immunologic Investigation Triage',
      entryNodeId: 'r1',
      nodes: [
        {
          id: 'r1',
          stage: 1,
          kind: 'entry',
          label: 'Clinical MSK Presentation Phenotype',
          detail: 'Triage between Acute Monoarthritis, Small-Joint Inflammatory Polyarthritis, Connective Tissue / Vasculitis, or Fragility Bone Loss.',
          branches: [
            { choiceLabel: 'Acute Monoarthritis', targetNodeId: 'r2' },
            { choiceLabel: 'Symmetric Polyarthritis', targetNodeId: 'r3' },
            { choiceLabel: 'Systemic CTD / Vasculitis / Myositis', targetNodeId: 'r4' },
          ],
        },
        {
          id: 'r2',
          stage: 2,
          kind: 'critical',
          label: 'Mandatory Joint Aspiration (Arthrocentesis)',
          detail: 'Analyze SF WBC/diff (<200/cc normal), Gram stain, C/S, and crystals. Remember serum urate may fall to normal during acute gout!',
        },
        {
          id: 'r3',
          stage: 2,
          kind: 'action',
          label: 'Order ACPA (> 95% Spec) + US / MRI STIR',
          detail: 'Prefer ACPA over IgM RF; use Ultrasound or fat-suppressed MRI (T2/STIR +/- Gd) for early synovitis/erosions; monitor DMARDs with FBC/LFT/RFT.',
        },
        {
          id: 'r4',
          stage: 2,
          kind: 'decision',
          label: 'Targeted Autoantibody & Tissue Biopsy Confirmation',
          detail: 'SLE: ANA -> dsDNA + Low C3 + ENA (Ro/Sm). SSc: Centromere vs Scl-70. Vasculitis: PR3/MPO ANCA + Default Organ Biopsy. Myositis: CPK + Jo-1 + EMG + Muscle Biopsy.',
        },
      ],
    },
  ],

  glossary: [
    {
      id: 'gl-acpa',
      term: 'ACPAs',
      aliases: ['ACPA', 'anti-citrullinated peptide antibodies'],
      category: 'Autoantibodies',
      definition: 'Autoantibodies recognizing peptides where arginine is converted to citrulline by peptidylarginine deiminase (PAD) in inflamed synovium.',
      examDistinction: 'Sensitivity ~70% and specificity > 95% for RA (preferred over RF and detectable years before symptom onset).',
      linkedScanId: 'scan-lec02-s06',
    },
    {
      id: 'gl-stir',
      term: 'STIR',
      category: 'MSK MRI',
      definition: 'Short TI Inversion Recovery fat-suppressed MRI sequence highlighting increased tissue water content.',
      examDistinction: 'T1 defines anatomy, whereas T2 and fat-suppressed STIR (+ gadolinium) detect active synovitis and bone marrow inflammation.',
      linkedScanId: 'scan-lec02-s04',
    },
    {
      id: 'gl-opg',
      term: 'Osteoprotegerin',
      aliases: ['OPG'],
      category: 'Bone Remodeling',
      definition: 'Soluble protein produced by stromal cells and lymphocytes that binds RANKL as a decoy receptor.',
      examDistinction: 'Inhibits osteoclast bone resorption by preventing RANKL from activating RANK.',
      linkedScanId: 'scan-lec02-s02',
    },
  ],

  doorwayItems: [
    { id: 'dw-rh-1', lectureId: 'lec02', category: 'critical-number', label: 'Normal Synovial Fluid Cell Count', value: '< 200 cells/cc', pearl: 'Clear/pale yellow, high viscosity; arthrocentesis mandatory in ALL acute monoarthritis.', slide: 3 },
    { id: 'dw-rh-2', lectureId: 'lec02', category: 'critical-number', label: 'ACPA vs ANA Diagnostic Metrics', value: 'ACPA >95% Spec | ANA 100% Sens', pearl: 'ANA specificity is low (10%-40%) and never tracks SLE activity; use anti-dsDNA + low C3.', slide: 6 },
    { id: 'dw-rh-3', lectureId: 'lec02', category: 'pathognomonic', label: 'CRP-ESR Dissociation in Active Flare', value: 'High ESR + Normal CRP = SLE / SSc', pearl: 'In contrast to bacterial infection or RA, uncomplicated SLE and systemic sclerosis keep CRP normal.', slide: 5 },
    { id: 'dw-rh-4', lectureId: 'lec02', category: 'shield-alert', label: 'DXA Osteoporosis T-Score Cutoff', value: 'T-score <= -2.5 (Osteopenia -1 to -2.5)', pearl: 'Slide 5 text omitted the minus sign ("2.5 or below"); +2.5 or higher actually indicates high bone mass (OA).', slide: 5 },
  ],
}
