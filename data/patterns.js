window.PATTERNS={
CLERK:{cycle:'13/2023 · Part I',time:90,positive:1,negative:.25,source:'https://psc.wb.gov.in/Download?param1=An_20231204154303_Clerkship.pdf&param2=advertisement',sections:[['গণিত',30,['math']],['English',30,['english']],['General Studies',40,['science','history','geo','gk','polity','economy','current','wb']]]},
CHSL:{cycle:'2025 · Tier I',time:60,positive:2,negative:.5,source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsl_2025.pdf',sections:[['গণিত',25,['math']],['রিজনিং',25,['reason']],['English',25,['english']],['General Awareness',25,['science','history','geo','gk','polity','economy','current']]]},
WBP:{cycle:'2024 · Written examination',time:60,positive:1,negative:.25,source:'https://prb.wb.gov.in/uploads/recruitment/170973908876971.pdf',sections:[['গণিত',25,['math']],['রিজনিং',25,['reason']],['English',10,['english']],['General Awareness & GK',25,['science','history','geo','gk','polity','economy','current','wb']]]},
RRB_D:{cycle:'CEN 08/2024 · CBT',time:90,positive:1,negative:1/3,indicative:true,source:'https://www.rrbcdg.gov.in/2024-08-level1.php',sections:[['গণিত',25,['math']],['রিজনিং',30,['reason']],['সাধারণ বিজ্ঞান',25,['science']],['General Awareness & Current Affairs',20,['history','geo','gk','polity','economy','current']]]}
};
// Supplemental notice-specific patterns. These are simulations, not actual exam papers.
Object.assign(window.PATTERNS,{
 KP:{cycle:'2024 · Preliminary Written Test',time:60,positive:1,negative:.25,source:'https://prb.wb.gov.in/uploads/recruitment/170903484048472.pdf',sections:[['General Awareness & GK',40,['science','history','geo','gk','polity','economy','current','wb']],['গণিত',30,['math']],['রিজনিং',30,['reason']]]},
 NTPC:{cycle:'CEN 06/2024 · CBT 1',time:90,positive:1,negative:1/3,indicative:true,source:'https://www.rrbcdg.gov.in/uploads/2024/06-NTPCUG/Detailed%20CEN%2006-2024%20NTPC.pdf',sections:[['General Awareness',40,['science','history','geo','gk','polity','economy','current','computer']],['গণিত',30,['math']],['রিজনিং',30,['reason']]]},
 GD:{cycle:'2026 · CBE',time:60,positive:2,negative:.25,source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_CTGD_2026.pdf',sections:[['রিজনিং',20,['reason']],['General Awareness & GK',20,['science','history','geo','gk','polity','economy','current']],['গণিত',20,['math']],['English',20,['english']]]}
});
window.PATTERNS.WBP.source='https://prb.wb.gov.in/uploads/recruitment/170963013450177.pdf';
Object.assign(window.PATTERNS,{
 RPF:{cycle:'RPF 02/2024 · CBT',time:90,positive:1,negative:1/3,source:'https://www.rrbcdg.gov.in/uploads/2024/RPF02-CONS/CEN%202024-02%20RPF-Const.pdf',sections:[['গণিত',35,['math']],['রিজনিং',35,['reason']],['General Awareness',50,['history','geo','polity','economy','current','science','gk']]]},
 ALP:{cycle:'CEN 01/2025 · CBT 1',time:60,positive:1,negative:1/3,indicative:true,source:'https://www.rrbcdg.gov.in/uploads/2025/01-ALP/Detailed_CEN_01-2025_ALP.pdf',sections:[['গণিত',20,['math']],['Mental Ability',25,['reason']],['General Science',20,['science']],['General Awareness',10,['history','geo','polity','economy','current','gk']]]}
});

// Notice-based ExamHeal practice sets. These are not official papers or active-vacancy claims.
// An explicit, section-restricted syllabus pool does not add or claim PYQ metadata.
(() => {
  const numbered=(key, nums)=>nums.map(n=>key+'-t'+String(n).padStart(2,'0'));
  const range=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
  const scope=(...topics)=>({allowSyllabusPool:true,...(topics.length?{topics:topics.flat()}:{})});
  const arithmetic=(...nums)=>numbered('math',nums);
  const reason=(...nums)=>numbered('reason',nums);
  const nationalGS=['science','history','geo','gk','polity','economy','current'];
  const class10Math=scope(arithmetic(...range(1,13),16,17,18,19,20,21,22));
  const wbSyllabus='https://old.westbengalssc.com/sscorg/wbssc/download/notice/SYLLABUS%20_GROUP-';
  const revisedTech='https://www.rrbcdg.gov.in/uploads/2025/02-TECH/022025-CEN-%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80_updated.pdf';
  Object.assign(window.PATTERNS,{
    WBSSC_C:{
      cycle:'1st SLST (NTS) 2025 · Clerk written, held 1 March 2026',
      time:110,positive:1,negative:0,source:wbSyllabus+'C.pdf',
      evidence:['https://drive.google.com/file/d/1fffk3Gw68MZFqfxllkWkkcA-Pw4g6wrE/view'],
      sections:[
        ['General Awareness',20,[...nationalGS,'computer','wb'],scope(numbered('history',range(1,12)),numbered('geo',[6,7,8,9,10,11]),numbered('polity',range(1,10)),numbered('gk',[1,4,8]),numbered('current',[2,4,5,6]),numbered('computer',[1,2,3,4,5]),numbered('science',[16]),numbered('wb',[5,7]))],
        ['General English',10,['english'],scope(numbered('english',[1,3,6,9]))],
        ['Logical Reasoning',10,['reason'],scope(reason(1,8,9,10,11,14,15))],
        ['Arithmetic',20,['math'],scope(arithmetic(2,3,4,5,6,7,8,9,11,12,13))]
      ]
    },
    WBSSC_D:{
      cycle:'1st SLST (NTS) 2025 · Group D written, held 8 March 2026',
      time:80,positive:1,negative:0,source:wbSyllabus+'D.pdf',
      evidence:['https://drive.google.com/file/d/1ZPujHDONddA6dNT4PFsN1wqxifWNJddS/view'],
      sections:[
        ['General Awareness',20,['history','geo','polity','wb','gk','computer','current'],scope(numbered('history',range(1,12)),numbered('geo',[6,7,8,9,10]),numbered('polity',[1,2,3]),numbered('wb',[5]),numbered('gk',[4]),numbered('current',[6]),numbered('computer',[1,2,3,4]))],
        ['Logical Reasoning',10,['reason'],scope(reason(1,5,10,11,14,15))],
        ['Arithmetic',10,['math'],({...scope(arithmetic(2,4,5,6,8)),difficulty:['easy','medium'],subtopics:['math-t02-s01','math-t02-s02','math-t04-s01','math-t04-s02','math-t04-s03','math-t04-s04','math-t04-s09','math-t05-s01','math-t05-s02','math-t05-s04','math-t06-s01','math-t06-s02','math-t06-s05','math-t08-s01','math-t08-s02']})]
      ]
    },
    FOOD:{
      cycle:'Advt. 04/2023 · Food SI written, March 2024 benchmark',
      time:90,positive:1,negative:.25,
      source:'https://www.psc.wb.gov.in/Download?param1=An_20230822152428_Advt4-2023SIfood.pdf&param2=advertisement#page=10',
      evidence:['https://www.psc.wb.gov.in/Download?param1=202403211836_SiFoodS2.pdf&param2=advertisement'],
      sections:[
        ['General Studies',50,['history','geo','science','gk','current'],scope(numbered('history',range(1,12)),numbered('geo',range(6,11)),numbered('science',range(1,16)),numbered('gk',[3,4,6,8]),numbered('current',[1,4,5,6]))],
        ['Arithmetic and mental ability',50,['math','reason'],scope(arithmetic(...range(1,13),16,17,18,19),reason(1,2,3,4,5,6,7,10,11,12))]
      ]
    },
    TECH:{
      cycle:'CEN 02/2025 · Technician Grade III CBT',
      time:90,positive:1,negative:1/3,indicative:true,source:revisedTech+'#page=26',
      sections:[
        ['Mathematics',25,['math'],class10Math],
        ['General Intelligence & Reasoning',25,['reason'],scope(reason(...range(1,17)))],
        ['General Science',40,['science'],scope()],
        ['General Awareness',10,['current','gk','polity','economy'],scope(numbered('current',range(1,6)),numbered('gk',[1,3,4,8]),numbered('polity',range(1,10)),numbered('economy',range(1,6)))]
      ]
    },
    STENO:{
      cycle:'2025 legacy CBE practice · not the 2026 sectional-timed format',
      time:120,positive:1,negative:.25,
      source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_steno_2025.pdf?mode=light#page=18',
      sections:[
        ['General Intelligence & Reasoning',50,['reason'],scope()],
        ['General Awareness',50,nationalGS,scope()],
        ['English Language and Comprehension',100,['english'],scope()]
      ]
    }
  });
})();

window.PATTERN_HOLDS={
  MTS:{
    cycle:'SSC MTS 2025 · verified examination scheme',
    reason:'The full mock is pending a two-session timer and separate scoring: 45 minutes (40 questions, +3/0), then 45 minutes (50 questions, +3/−1).',
    source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_mts_2025.pdf?mode=light#page=19'
  },
  SELECTION:{
    cycle:'SSC Selection Posts Phase XIV, 2026 · verified examination scheme',
    reason:'Full mocks require four separately timed 15-minute parts and level-specific pools for Matriculation and Higher Secondary (100 questions, +2/−0.5).',
    source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_RHQ_2026_phase_xiv.pdf#page=18'
  },
  ITI:{
    cycle:'ITI / Technical · practice only',
    reason:'There is no single all-trades recruitment pattern. A specific trade, official notification and aligned trade question pool are needed before enabling a full mock.'
  },
  WB_TET:{
    cycle:'WB TET · practice only',
    reason:'A generic aptitude bank cannot substitute for the verified paper-specific teaching pedagogy and language content needed for a full mock.'
  },
  STENO:{
    cycle:'SSC Stenographer Grade C & D 2026 · verified examination scheme',
    reason:'Current format needs three separately timed parts (30/30/60 minutes). The separate 2025 legacy sets do not simulate 2026 timing.',
    source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_steno_2026.pdf#page=18'
  },
  TECH:{
    cycle:'RRB Technician Grade I Signal · separate verified syllabus',
    reason:'Grade I Signal requires an independent Basic Science and Engineering pool (35 indicative questions), including electronics, measuring systems and digital electronics; Grade III sets are not a substitute.',
    source:'https://www.rrbcdg.gov.in/uploads/2025/02-TECH/022025-CEN-%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80_updated.pdf#page=26'
  }
};

// Timed practice simulations, standard candidate duration. Each stage groups one or more sections.
(() => {
  const subjects=['science','history','geo','gk','polity','economy','current'];
  const scope={allowSyllabusPool:true};
  const basic={...scope,difficulty:['easy','medium']};
  const topics=(key,ns)=>ns.map(i=>key+'-t'+String(i).padStart(2,'0'));
  const arith={...basic,topics:topics('math',[1,2,3,4,5,6,7,8,9,11,18,19,22]),
    excludeSubtopics:['math-t08-s03','math-t08-s04','math-t08-s05','math-t08-s06','math-t08-s07',
      'math-t18-s03','math-t18-s04','math-t18-s05','math-t18-s06','math-t18-s07','math-t18-s08','math-t18-s09']};
  const mtsReason={...basic,topics:topics('reason',[1,2,3,4,5,6,7,10,12,13,14,15])};
  const mtsGS={...basic,topics:[...topics('history',[1,2,3,4,5,6,7,8,9,10,11,12]),
    ...topics('geo',[1,2,3,4,5,6,7,8,9,10,11]),...topics('polity',[1,2,3,4,5,6,7,8,9,10]),
    ...topics('economy',[1,2,3,4,5,6]),...topics('science',[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]),
    ...topics('gk',[1,2,3,4,5,6,7,8])]};
  window.PATTERNS.MTS={
    cycle:'SSC MTS 2025 · two consecutive timed sessions',time:90,positive:3,negative:0,scoring:'separate',
    source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_mts_2025.pdf#page=19',
    stages:[{label:'Session I · Qualifying',minutes:45,sections:2,positive:3,negative:0},
      {label:'Session II · Merit component',minutes:45,sections:2,positive:3,negative:1}],
    sections:[['Numerical and Mathematical Ability',20,['math'],arith],['Reasoning Ability and Problem Solving',20,['reason'],mtsReason],
      ['General Awareness',25,subjects,mtsGS],['English Language and Comprehension',25,['english'],basic]]
  };
  window.MOCK_PATTERN_VARIANTS={
    STENO:[['2026 · Sectional timer','STENO|2026'],['2025 · Legacy format','STENO']],
    SELECTION:[['Matriculation level · Phase XIV','SELECTION|matric']]
  };
  const steno={...window.PATTERNS.STENO,formOffset:5,cycle:'SSC Stenographer Grade C & D 2026 · sectional CBE simulation',
    source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_steno_2026.pdf#page=18',
    stages:[{label:'Part I · Reasoning',minutes:30,sections:1},{label:'Part II · General Awareness',minutes:30,sections:1},
      {label:'Part III · English',minutes:60,sections:1}]};
  window.PATTERN_BY_VARIANT={
    'STENO|2026':steno,
    'SELECTION|matric':{
      cycle:'SSC Selection Posts Phase XIV 2026 · Matriculation-level CBE simulation',
      time:60,positive:2,negative:.5,source:'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_RHQ_2026_phase_xiv.pdf#page=18',
      stages:['Part A · Reasoning','Part B · General Awareness','Part C · Arithmetic','Part D · English'].map(label=>({label,minutes:15,sections:1})),
      sections:[['General Intelligence',25,['reason'],mtsReason],['General Awareness',25,subjects,basic],
        ['Quantitative Aptitude (Basic Arithmetic)',25,['math'],{...basic,topics:topics('math',[1,2,3,4,5,6,7,8,9,11,17,18,19,20,21,22])}],
        ['English Language (Basic Knowledge)',25,['english'],basic]]
    }
  };
  // Exam-wise practice may use the same restricted pool as the available Matriculation simulation.
  window.PATTERNS.SELECTION=window.PATTERN_BY_VARIANT['SELECTION|matric'];
  delete window.PATTERN_HOLDS.MTS;
  delete window.PATTERN_HOLDS.STENO;
  window.PATTERN_HOLDS.SELECTION.reason='Matriculation simulation available. Higher Secondary and Graduation & Above remain practice-only until separately validated, level-specific pools are available.';
})();

// RRB NTPC undergraduate Stage 2 is separate from the existing Stage 1 sets.
window.MOCK_PATTERN_VARIANTS.NTPC=[['CBT 1','NTPC'],['CBT 2','NTPC|cbt2']];
window.PATTERN_BY_VARIANT['NTPC|cbt2']={
  ...window.PATTERNS.NTPC,formOffset:5,cycle:'CEN 06/2024 · NTPC Undergraduate CBT 2',
  source:'https://rrbcdg.gov.in/uploads/202406/Detailed%20CEN%2006-2024%20NTPC.pdf#page=24',
  sections:window.PATTERNS.NTPC.sections.map(([label,,subjects],i)=>[label,[50,35,35][i],subjects])
};
