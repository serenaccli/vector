const storageKey = "vector-planner-state";
const usersKey = "vector-planner-users";
const currentUserKey = "vector-planner-current-user";
const userStatePrefix = `${storageKey}:user:`;

const defaultState = {
  auth: {
    signedIn: false,
    email: "",
    setupComplete: false
  },
  profile: {
    name: "Serena",
    time: "6-10 hours/week",
    ambition: "I want to become a successful game designer while maintaining work-life balance and eventually moving to Japan.",
    target: "Japan",
    stage: "university",
    pressure: "medium",
    horizon: "5 years",
    goalTypes: ["creative", "travel"],
    constraints: ["school", "family"]
  },
  settings: {
    review: "daily",
    defaultCategory: "Goal work",
    tone: "gentle",
    hfToken: "",
    hfModel: "Qwen/Qwen2.5-7B-Instruct",
    focusBackground: "desk",
    alarmVolume: 70
  },
  goals: [
    {
      id: crypto.randomUUID(),
      title: "Build a game design portfolio",
      outcome: "Internship-ready proof of skill"
    },
    {
      id: crypto.randomUUID(),
      title: "Apply for student competitions",
      outcome: "External validation and deadlines"
    },
    {
      id: crypto.randomUUID(),
      title: "Prepare Japan relocation path",
      outcome: "Portable career options"
    }
  ],
  todos: [],
  habits: [],
  schedule: [],
  focusSessions: [],
  opportunities: [],
  diary: [],
  nodePositions: {},
  customEdges: [],
  graphFilters: {
    tasks: true,
    schedule: true,
    focus: false,
    opportunities: false
  },
  graphDefaultsVersion: 2,
  selectedGraphNode: "ideal",
  layoutVersion: 7
};

const focusBackgrounds = [
  { id: "desk", label: "Desk", src: "assets/focus-minimal-desk.png", fallback: "assets/focus-paper.svg" },
  { id: "forest", label: "Forest", src: "assets/forest.png", fallback: "assets/focus-minimal-desk.png" },
  { id: "lake", label: "Lake", src: "assets/lake.jpg", fallback: "assets/focus-minimal-desk.png" },
  { id: "meadow", label: "Meadow", src: "assets/meadow.jpg", fallback: "assets/focus-minimal-desk.png" },
  { id: "skyline", label: "Skyline", src: "assets/skyline.png", fallback: "assets/focus-minimal-desk.png" }
];

const goalTypeBlueprints = {
  university: ["College pathway", "Applications, fit, requirements, and long-term academic direction"],
  grades: ["Grade system", "Study rhythm, subject priorities, assignments, and exam recovery"],
  exams: ["Exam readiness", "Testing calendar, weak areas, practice sets, and score targets"],
  scholarship: ["Scholarship route", "Funding requirements, essays, deadlines, and proof of need or merit"],
  "study-abroad": ["Study abroad path", "Programs, eligibility, costs, credits, applications, and timing"],
  "grad-school": ["Graduate school path", "Prerequisites, research fit, references, funding, and application strategy"],
  "academic-olympiad": ["Academic competition path", "Training, problem sets, mentors, contests, and performance review"],
  "reading": ["Reading system", "Books, papers, notes, synthesis, and long-term intellectual range"],
  research: ["Research track", "Questions, reading, mentors, outputs, and possible submissions"],
  language: ["Language fluency", "Practice routine, immersion, vocabulary, speaking, and certification"],
  "personal-statement": ["Personal statement arc", "Stories, evidence, drafts, feedback, and application narrative"],
  "recommendations": ["Recommendation strategy", "Teacher relationships, evidence packets, timing, and follow-ups"],
  "extracurriculars": ["Extracurricular profile", "Depth, leadership, impact, evidence, and authentic fit"],
  career: ["Career pathway", "Skills, proof, network, applications, and decision points"],
  internship: ["Internship pipeline", "Roles, deadlines, resume proof, outreach, and interview prep"],
  job: ["Work rhythm", "Part-time income, schedule fit, applications, and sustainable hours"],
  remote: ["Remote work path", "Portable skills, portfolio proof, remote roles, and async habits"],
  networking: ["Network map", "Mentors, communities, weak ties, and follow-up rhythm"],
  interview: ["Interview readiness", "Stories, practice questions, confidence, examples, and follow-up habits"],
  resume: ["Resume system", "Evidence, bullets, formatting, role fit, and regular updates"],
  freelancing: ["Freelance path", "Offers, clients, portfolio, pricing, boundaries, and delivery rhythm"],
  volunteering: ["Volunteering route", "Causes, organizations, hours, impact, and reflection"],
  portfolio: ["Portfolio proof", "Visible projects that show taste, process, and execution"],
  "software-engineering": ["Software engineering career", "Programming fundamentals, projects, internships, interviews, and technical proof"],
  "product-design": ["Product design career", "UX skills, case studies, research, visual systems, and portfolio critique"],
  "product-management": ["Product management career", "User problems, strategy, experiments, communication, and product sense"],
  "data-analyst": ["Data analyst career", "Spreadsheets, SQL, dashboards, statistics, and business storytelling"],
  "ux-research": ["UX research career", "Interviewing, synthesis, usability tests, portfolios, and research ethics"],
  consulting: ["Consulting career", "Case practice, business judgment, internships, networking, and communication"],
  "finance-career": ["Finance career", "Markets, accounting, internships, technical prep, and professional polish"],
  marketing: ["Marketing career", "Campaigns, analytics, content, brand thinking, and growth experiments"],
  journalism: ["Journalism career", "Reporting, interviewing, pitching, publications, and media ethics"],
  teaching: ["Teaching career", "Subject mastery, tutoring, classroom experience, and certification routes"],
  psychology: ["Psychology career", "Research, volunteering, clinical awareness, statistics, and graduate routes"],
  architecture: ["Architecture career", "Design portfolio, drawing, spatial thinking, software, and studio culture"],
  "civil-engineering": ["Civil engineering career", "Math, physics, CAD, infrastructure projects, and internships"],
  biomedical: ["Biomedical career", "Biology, engineering, lab skills, medical technology, and research exposure"],
  "environmental-science": ["Environmental science career", "Fieldwork, data, policy, climate systems, and conservation projects"],
  "international-relations": ["International relations career", "Languages, policy, history, writing, diplomacy, and internships"],
  politics: ["Public leadership pathway", "Civics, policy, community trust, party or campaign work, public speaking, and elected office"],
  entrepreneurship: ["Entrepreneurship career", "Problems, customers, prototypes, sales, money, and resilience"],
  "game-studio": ["Game studio career", "Role choice, portfolio pieces, tools, jams, credits, and studio applications"],
  finance: ["Financial base", "Cash flow, obligations, savings, and decision rules"],
  savings: ["Savings runway", "Weekly targets, buffers, tradeoffs, and progress checkpoints"],
  income: ["Income options", "Jobs, freelance work, scholarships, grants, or small projects"],
  investing: ["Investing literacy", "Risk, timelines, basic research, and long-term habits"],
  budget: ["Budget system", "Spending categories, constraints, buffers, and monthly review"],
  debt: ["Debt avoidance plan", "Costs, loans, repayment risk, scholarships, and cheaper alternatives"],
  housing: ["Housing plan", "Rent, roommates, location, safety, deposits, and commute tradeoffs"],
  "emergency-fund": ["Emergency fund", "Cash buffer, target amount, savings rhythm, and protection from shocks"],
  "financial-aid": ["Financial aid route", "Forms, deadlines, documents, appeals, and award comparison"],
  independence: ["Independence path", "Income, housing, emergency fund, skills, and optionality"],
  travel: ["Travel plan", "Dates, places, costs, documents, safety, and priorities"],
  relocation: ["Relocation path", "Housing, work or study route, documents, community, and timing"],
  visa: ["Visa readiness", "Eligibility, documents, deadlines, fees, and backup routes"],
  japan: ["Japan pathway", "Language, money, route, culture, documents, and opportunity map"],
  culture: ["Culture immersion", "Reading, language, communities, etiquette, and local knowledge"],
  logistics: ["Logistics system", "Documents, transport, bookings, timelines, and risk buffer"],
  "city-life": ["City life map", "Neighborhoods, transport, cost, safety, routines, and belonging"],
  exchange: ["Exchange program path", "Schools, credits, applications, funding, and host-country readiness"],
  "gap-year": ["Gap year design", "Purpose, money, programs, work, travel, and re-entry plan"],
  creative: ["Creative body of work", "Projects, deadlines, taste, feedback, and public proof"],
  game: ["Game design path", "Playable prototypes, jams, design notes, feedback, and portfolio"],
  film: ["Film pathway", "Short projects, collaborators, festivals, scripts, and production rhythm"],
  writing: ["Writing pathway", "Ideas, drafts, submissions, feedback, audience, and consistency"],
  music: ["Music pathway", "Practice, production, performance, portfolio, and collaborators"],
  art: ["Art pathway", "Sketchbook, finished pieces, critique, exhibitions, and portfolio"],
  design: ["Design pathway", "Case studies, taste, tools, critique, and portfolio presentation"],
  startup: ["Startup route", "Problem validation, prototype, users, distribution, and money path"],
  coding: ["Coding skill tree", "Projects, practice, debugging habits, and technical portfolio"],
  ai: ["AI / ML path", "Math, coding, projects, papers, model experiments, and ethics"],
  cybersecurity: ["Cybersecurity path", "Labs, fundamentals, practice platforms, certifications, and ethics"],
  robotics: ["Robotics path", "Mechanics, electronics, coding, clubs, competitions, and prototypes"],
  "data-science": ["Data science path", "Statistics, analysis projects, datasets, communication, and portfolio"],
  competition: ["Competition pipeline", "Deadlines, eligibility, preparation, submissions, and reflection"],
  health: ["Health foundation", "Sleep, movement, food, recovery, support, and sustainable tracking"],
  fitness: ["Fitness routine", "Baseline, progression, recovery, schedule fit, and consistency"],
  sport: ["Sport pathway", "Training, competition, recovery, coaching, team roles, and performance evidence"],
  "student-athlete": ["Student-athlete pathway", "Balancing academics, training, eligibility, recruitment, and wellbeing"],
  "sports-scholarship": ["Sports scholarship route", "Performance evidence, academics, coaches, recruitment, applications, and video"],
  coaching: ["Coaching pathway", "Leadership, certifications, assistant coaching, practice planning, and feedback"],
  "sports-science": ["Sports science pathway", "Biology, biomechanics, analytics, injury prevention, and performance testing"],
  "sports-management": ["Sports management career", "Clubs, events, operations, marketing, sponsorship, and athlete support"],
  "sports-media": ["Sports media pathway", "Writing, commentary, analysis, interviewing, content, and audience building"],
  "team-leadership": ["Team leadership pathway", "Captaincy, communication, responsibility, culture, and conflict handling"],
  nutrition: ["Nutrition rhythm", "Meals, energy, budget, culture, social life, and realistic prep"],
  sleep: ["Sleep recovery", "Schedule, environment, stress, late nights, and recovery signals"],
  "mental-health": ["Mental health support", "Stress signals, support people, routines, professional help, and boundaries"],
  "time-management": ["Time architecture", "Classes, work, family, rest, deadlines, and protected focus blocks"],
  "family-goal": ["Family commitments", "Responsibilities, communication, boundaries, and support rhythms"],
  friends: ["Social life", "Friendship, belonging, plans, energy, and relationship maintenance"],
  community: ["Community building", "Clubs, volunteering, local groups, belonging, and contribution"],
  "personal-brand": ["Personal brand", "Online presence, proof, voice, credibility, and opportunities"],
  leadership: ["Leadership proof", "Initiatives, responsibilities, impact, evidence, and reflection"],
  "public-speaking": ["Public speaking path", "Practice, confidence, speeches, debate, presentations, and feedback"],
  "climate": ["Climate impact path", "Learning, local action, projects, policy, research, and community"],
  "social-impact": ["Social impact path", "Cause selection, volunteering, measurable impact, and partnerships"],
  "law-policy": ["Law / policy path", "Reading, debate, writing, internships, civic work, and mentors"],
  medicine: ["Medicine path", "Science readiness, volunteering, shadowing, tests, ethics, and applications"],
  "founder-creator": ["Founder-creator path", "Audience, product, content, monetization, and sustainable output"],
  "adventure": ["Adventure goal", "Training, risk, money, gear, logistics, and safety planning"],
  aerospace: ["Aerospace / astronomy route", "Science literacy, projects, programs, technical skills, and exploration careers"]
};

const opportunityBlueprints = {
  university: ["College open days and virtual tours", "Admissions requirement tracker", "Student ambassador Q&A list"],
  grades: ["Subject tutoring option", "Study group or academic support center", "Past paper bank"],
  exams: ["SAT/ACT/AP/IB practice schedule", "Mock exam date", "Test prep scholarship or free resource"],
  scholarship: ["Merit scholarship shortlist", "Need-based aid deadline list", "Local community scholarship database"],
  "study-abroad": ["Exchange program office appointment", "Study abroad scholarship list", "Partner university comparison sheet"],
  "grad-school": ["Professor/lab fit shortlist", "Graduate funding database", "Statement of purpose review source"],
  "academic-olympiad": ["Olympiad training camp", "Problem-solving club", "Regional contest calendar"],
  reading: ["Reading group", "Library research guide", "Book/paper discussion community"],
  research: ["Student research program", "Professor outreach list", "Poster session or junior journal"],
  language: ["Language exchange partner", "Proficiency exam date", "Immersion club or conversation table"],
  "personal-statement": ["Essay review mentor", "Application writing workshop", "Personal narrative evidence bank"],
  recommendations: ["Teacher recommender meeting", "Recommendation brag sheet", "Reference deadline tracker"],
  extracurriculars: ["Club leadership opening", "Community project grant", "Impact documentation template"],
  "financial-aid": ["FAFSA/CSS/Profile checklist", "Aid appeal guide", "Scholarship deadline tracker"],
  interview: ["Mock interview booking", "Behavioral question bank", "Alumni interview prep resource"],
  resume: ["Resume critique session", "LinkedIn/profile review", "Role-specific bullet rewrite checklist"],
  career: ["Career center appointment", "Entry-level role board", "Informational interview shortlist"],
  internship: ["Summer internship board", "Cold outreach target list", "Application deadline tracker"],
  job: ["Campus job board", "Local part-time role shortlist", "Shift schedule fit check"],
  remote: ["Remote internship board", "Async portfolio project", "Remote-work skills checklist"],
  networking: ["Alumni directory search", "Professional community meetup", "Mentor coffee-chat list"],
  freelancing: ["First client offer draft", "Freelance marketplace profile", "Pricing and scope template"],
  volunteering: ["Local nonprofit role", "Hospital/community volunteering", "Impact hours log"],
  portfolio: ["Portfolio review session", "Public project launch", "Case study template"],
  "software-engineering": ["Software internship board", "Open-source starter issue", "Technical interview practice track"],
  "product-design": ["UX design internship", "Portfolio critique event", "Design challenge brief"],
  "product-management": ["Associate product program", "Product teardown project", "Startup product internship"],
  "data-analyst": ["Data analyst internship board", "Dashboard portfolio dataset", "SQL practice challenge"],
  "ux-research": ["UX research internship", "Usability test project", "Research ops community"],
  consulting: ["Case competition", "Consulting club", "Boutique consulting internship list"],
  "finance-career": ["Finance internship board", "Investment club", "Accounting/valuation prep resource"],
  marketing: ["Marketing internship board", "Campus ambassador program", "Campaign case study project"],
  journalism: ["Student publication opening", "Pitch list for local stories", "Journalism fellowship or contest"],
  teaching: ["Tutoring role", "Teaching assistant opportunity", "Education nonprofit internship"],
  psychology: ["Psychology lab assistant role", "Crisis line or peer support training", "Behavioral research reading group"],
  architecture: ["Architecture portfolio review", "Design studio summer program", "CAD/building workshop"],
  "civil-engineering": ["Engineering internship board", "Infrastructure case competition", "CAD or maker lab project"],
  biomedical: ["Biomedical lab internship", "Medical device design challenge", "Hospital innovation program"],
  "environmental-science": ["Fieldwork volunteer project", "Conservation internship", "Environmental data project"],
  "international-relations": ["Model UN/debate route", "Policy internship board", "Language and diplomacy program"],
  politics: ["Electorate office volunteering", "Youth parliament or local council program", "Campaign volunteering or policy internship"],
  entrepreneurship: ["Founder incubator", "Customer interview sprint", "Pitch night"],
  "game-studio": ["Game studio internship list", "Game jam team", "Indie dev community feedback"],
  finance: ["Student budgeting workshop", "Financial literacy course", "Monthly money review template"],
  savings: ["High-yield savings account research", "Savings challenge", "Emergency buffer tracker"],
  income: ["Part-time job shortlist", "Micro freelance offer", "Paid campus opportunity"],
  investing: ["Beginner investing course", "Risk tolerance worksheet", "Long-term index fund reading list"],
  budget: ["Budget app setup", "Spending audit", "Weekly budget review"],
  debt: ["Loan comparison worksheet", "Debt-free college route", "Repayment calculator"],
  housing: ["Housing cost comparison", "Roommate search plan", "Commute and safety checklist"],
  "emergency-fund": ["Emergency fund target sheet", "Automatic savings setup", "Expense shock plan"],
  independence: ["Cost-of-living calculator", "Independent living checklist", "Income runway plan"],
  travel: ["Student travel grant", "Low-cost itinerary board", "Passport/document checklist"],
  relocation: ["Relocation cost sheet", "Neighborhood research", "Remote-friendly employer list"],
  visa: ["Visa eligibility checklist", "Immigration appointment notes", "Required documents tracker"],
  japan: ["JET Programme research", "Japan internship board", "Japanese language exchange"],
  culture: ["Cultural society event", "Local community group", "Etiquette and history reading list"],
  logistics: ["Travel insurance comparison", "Flight price tracker", "Document backup system"],
  "city-life": ["Neighborhood comparison", "Transit pass research", "Cost-of-living map"],
  exchange: ["Exchange application deadline", "Host university course map", "Exchange student mentor"],
  "gap-year": ["Structured gap program shortlist", "Paid work/travel plan", "Re-entry timeline"],
  creative: ["Creative residency or youth program", "Portfolio critique group", "Open brief or commission board"],
  game: ["Game jam calendar", "Indie studio internship list", "Playable prototype feedback group"],
  film: ["Student film festival", "Production assistant opportunity", "Screenwriting lab"],
  writing: ["Writing contest", "Student publication pitch", "Workshop or critique circle"],
  music: ["Open mic or showcase", "Production collaboration board", "Music program audition deadline"],
  art: ["Student exhibition call", "Portfolio review day", "Art grant or youth prize"],
  design: ["Design challenge", "UX/product design internship", "Case study critique"],
  startup: ["Student accelerator", "Pitch competition", "Founder community meetup"],
  coding: ["Open-source issue list", "Hackathon calendar", "Software internship board"],
  ai: ["AI research internship list", "Kaggle or model challenge", "ML project portfolio idea"],
  cybersecurity: ["CTF competition", "Security lab platform", "Cyber internship board"],
  robotics: ["Robotics club", "Robotics competition", "Hardware lab or maker space"],
  "data-science": ["Dataset project idea", "Analytics internship board", "Data visualization challenge"],
  competition: ["Competition calendar", "Submission checklist", "Past winner analysis"],
  medicine: ["Hospital volunteering", "Shadowing request list", "Pre-med program or science camp"],
  health: ["Campus wellbeing program", "Accountability buddy", "Health professional check-in"],
  fitness: ["Beginner training plan", "Campus gym class", "Progress benchmark day"],
  sport: ["Local club or representative team trials", "Competition calendar", "Coach feedback session"],
  "student-athlete": ["Recruitment eligibility checklist", "Training-study weekly plan", "Coach introduction email"],
  "sports-scholarship": ["Scholarship recruitment profile", "Highlight video plan", "University athletics contact list"],
  coaching: ["Assistant coach opportunity", "Intro coaching certification", "Practice plan template"],
  "sports-science": ["Sports science internship search", "Performance testing project", "Biomechanics or physiology course"],
  "sports-management": ["Sports club operations volunteer role", "Event management opportunity", "Sports business internship board"],
  "sports-media": ["Sports writing pitch list", "Match analysis content project", "Student sports media role"],
  "team-leadership": ["Captaincy or leadership role", "Team culture check-in", "Leadership reflection log"],
  nutrition: ["Budget meal planning resource", "Nutrition consult", "Meal prep routine"],
  sleep: ["Sleep schedule experiment", "Evening routine checklist", "Sleep environment audit"],
  "mental-health": ["Counseling appointment", "Stress support plan", "Crisis/resource list"],
  "time-management": ["Weekly planning ritual", "Calendar audit", "Deadline triage board"],
  "family-goal": ["Family schedule sync", "Responsibility map", "Boundary conversation notes"],
  friends: ["Recurring social plan", "Club or community event", "Relationship maintenance reminder"],
  community: ["Local community group", "Service project", "Club membership path"],
  "personal-brand": ["Personal site", "LinkedIn/content plan", "Public proof archive"],
  leadership: ["Leadership role opening", "Student council or club officer path", "Initiative proposal"],
  "public-speaking": ["Debate/speech club", "Presentation opportunity", "Mock talk feedback"],
  climate: ["Climate fellowship", "Local sustainability project", "Environmental research competition"],
  "social-impact": ["Nonprofit internship", "Social impact challenge", "Community needs interview"],
  "law-policy": ["Policy essay contest", "Civic internship", "Debate/model UN route"],
  "founder-creator": ["Audience experiment", "Newsletter/channel launch", "Creator monetization case study"],
  adventure: ["Safety training course", "Gear budget plan", "Guided trip or club outing"],
  aerospace: ["Aerospace internship board", "Astronomy club or observatory", "NASA/ESA student challenge"]
};

let state = loadState();
let onboardingStep = 0;
let pomodoroRemaining = 25 * 60;
let pomodoroTimer = null;
let pomodoroMode = "focus";
let pomodoroCycle = 1;
let pomodoroEndsAt = 0;
let pomodoroCompletedFocusCount = 0;
let alarmAudioContext = null;
let clickSoundLastPlayed = 0;
let editingScheduleId = "";

const pageButtons = [...document.querySelectorAll("[data-page]")];
const pages = [...document.querySelectorAll("[data-page-panel]")];
const startScreen = document.querySelector("#startScreen");
const startVector = document.querySelector("#startVector");
const authScreen = document.querySelector("#authScreen");
const workspaceShell = document.querySelector("#workspaceShell");
const setupScreen = document.querySelector("#setupScreen");
const authForm = document.querySelector("#authForm");
const authEmail = document.querySelector("#authEmail");
const authPassword = document.querySelector("#authPassword");
const sidebarEmail = document.querySelector("#sidebarEmail");
const signOut = document.querySelector("#signOut");
const dashboardSummary = document.querySelector("#dashboardSummary");
const dashboardTasks = document.querySelector("#dashboardTasks");
const dashboardGoals = document.querySelector("#dashboardGoals");
const dashboardOpportunities = document.querySelector("#dashboardOpportunities");
const dashboardDiary = document.querySelector("#dashboardDiary");
const dashboardAmbition = document.querySelector("#dashboardAmbition");
const dashboardMap = document.querySelector("#dashboardMap");
const regenerateDashboard = document.querySelector("#regenerateDashboard");
const setupSteps = [...document.querySelectorAll("[data-setup-step]")];
const setupDots = [...document.querySelectorAll("[data-step-dot]")];
const setupName = document.querySelector("#setupName");
const setupAmbition = document.querySelector("#setupAmbition");
const setupTarget = document.querySelector("#setupTarget");
const setupStage = document.querySelector("#setupStage");
const setupTime = document.querySelector("#setupTime");
const setupPressure = document.querySelector("#setupPressure");
const setupHorizon = document.querySelector("#setupHorizon");
const setupBack = document.querySelector("#setupBack");
const setupNext = document.querySelector("#setupNext");
const profileForm = document.querySelector("#profileForm");
const profileName = document.querySelector("#profileName");
const profileTime = document.querySelector("#profileTime");
const profileAmbition = document.querySelector("#profileAmbition");
const profileTarget = document.querySelector("#profileTarget");
const profileStage = document.querySelector("#profileStage");
const profilePressure = document.querySelector("#profilePressure");
const profileHorizon = document.querySelector("#profileHorizon");
const accountName = document.querySelector("#accountName");
const accountHorizon = document.querySelector("#accountHorizon");
const resetWorkspace = document.querySelector("#resetWorkspace");
const todoContext = document.querySelector("#todoContext");
const todoForm = document.querySelector("#todoForm");
const todoText = document.querySelector("#todoText");
const todoCategory = document.querySelector("#todoCategory");
const todoDue = document.querySelector("#todoDue");
const todoGoal = document.querySelector("#todoGoal");
const todoList = document.querySelector("#todoList");
const habitForm = document.querySelector("#habitForm");
const habitText = document.querySelector("#habitText");
const habitGoal = document.querySelector("#habitGoal");
const habitList = document.querySelector("#habitList");
const scheduleForm = document.querySelector("#scheduleForm");
const scheduleDate = document.querySelector("#scheduleDate");
const scheduleStart = document.querySelector("#scheduleStart");
const scheduleEnd = document.querySelector("#scheduleEnd");
const scheduleTitle = document.querySelector("#scheduleTitle");
const scheduleCategory = document.querySelector("#scheduleCategory");
const scheduleGoal = document.querySelector("#scheduleGoal");
const scheduleList = document.querySelector("#scheduleList");
const scheduleSummary = document.querySelector("#scheduleSummary");
const pomodoroGoal = document.querySelector("#pomodoroGoal");
const pomodoroSource = document.querySelector("#pomodoroSource");
const pomodoroTask = document.querySelector("#pomodoroTask");
const pomodoroMinutes = document.querySelector("#pomodoroMinutes");
const pomodoroBreak = document.querySelector("#pomodoroBreak");
const pomodoroCycles = document.querySelector("#pomodoroCycles");
const alarmVolume = document.querySelector("#alarmVolume");
const focusBackground = document.querySelector("#focusBackground");
const pomodoroTime = document.querySelector("#pomodoroTime");
const pomodoroPhase = document.querySelector("#pomodoroPhase");
const pomodoroStart = document.querySelector("#pomodoroStart");
const pomodoroPause = document.querySelector("#pomodoroPause");
const pomodoroReset = document.querySelector("#pomodoroReset");
const pomodoroLog = document.querySelector("#pomodoroLog");
const pomodoroSessions = document.querySelector("#pomodoroSessions");
const studyModeOpen = document.querySelector("#studyModeOpen");
const studyModeScreen = document.querySelector("#studyModeScreen");
const studyModeBg = document.querySelector("#studyModeBg");
const studyModeClose = document.querySelector("#studyModeClose");
const studyModeSizeToggle = document.querySelector("#studyModeSizeToggle");
const studyModeTime = document.querySelector("#studyModeTime");
const studyModePhase = document.querySelector("#studyModePhase");
const studyModeSource = document.querySelector("#studyModeSource");
const studyModeMinutes = document.querySelector("#studyModeMinutes");
const studyModeBreak = document.querySelector("#studyModeBreak");
const studyModeCycles = document.querySelector("#studyModeCycles");
const studyModeVolume = document.querySelector("#studyModeVolume");
const studyModeStart = document.querySelector("#studyModeStart");
const studyModePause = document.querySelector("#studyModePause");
const studyModeReset = document.querySelector("#studyModeReset");
const studyModeLog = document.querySelector("#studyModeLog");
const focusBackgroundChoices = document.querySelector("#focusBackgroundChoices");
const goalForm = document.querySelector("#goalForm");
const goalTitle = document.querySelector("#goalTitle");
const goalOutcome = document.querySelector("#goalOutcome");
const goalList = document.querySelector("#goalList");
const suggestionList = document.querySelector("#suggestionList");
const refreshSuggestions = document.querySelector("#refreshSuggestions");
const opportunityForm = document.querySelector("#opportunityForm");
const opportunityTitle = document.querySelector("#opportunityTitle");
const opportunityGoal = document.querySelector("#opportunityGoal");
const opportunityList = document.querySelector("#opportunityList");
const pathwayPreset = document.querySelector("#pathwayPreset");
const pathwayRegion = document.querySelector("#pathwayRegion");
const pathwayResults = document.querySelector("#pathwayResults");
const pathwaySearch = document.querySelector("#pathwaySearch");
const pathwayApply = document.querySelector("#pathwayApply");
const diaryForm = document.querySelector("#diaryForm");
const diaryText = document.querySelector("#diaryText");
const diaryList = document.querySelector("#diaryList");
const settingsForm = document.querySelector("#settingsForm");
const settingsReview = document.querySelector("#settingsReview");
const settingsCategory = document.querySelector("#settingsCategory");
const settingsTone = document.querySelector("#settingsTone");
const settingsHfToken = document.querySelector("#settingsHfToken");
const settingsHfModel = document.querySelector("#settingsHfModel");

function readStoredJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function normalizeUserId(value) {
  return String(value || "").trim().toLowerCase();
}

function userStateKey(userId) {
  return `${userStatePrefix}${userId}`;
}

function loadUsers() {
  const users = readStoredJson(usersKey);
  return users && typeof users === "object" ? users : {};
}

function saveUsers(users) {
  localStorage.setItem(usersKey, JSON.stringify(users));
}

function passwordHash(userId, password) {
  const value = `${userId}:${password}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let index = 0; index < value.length; index += 1) {
    const char = value.charCodeAt(index);
    h1 = Math.imul(h1 ^ char, 2654435761);
    h2 = Math.imul(h2 ^ char, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`;
}

function hydrateState(saved = {}) {
  return {
    ...seedState(defaultState),
    ...saved,
    auth: {
      ...defaultState.auth,
      ...saved.auth,
      setupComplete: saved.auth?.setupComplete ?? false
    },
    profile: {
      ...defaultState.profile,
      ...saved.profile,
      goalTypes: saved.profile?.goalTypes || inferGoalTypes(saved.profile || defaultState.profile),
      constraints: saved.profile?.constraints || []
    },
    settings: { ...defaultState.settings, ...saved.settings },
    habits: saved.habits || [],
    schedule: saved.schedule || [],
    focusSessions: saved.focusSessions || [],
    nodePositions: saved.layoutVersion === defaultState.layoutVersion ? saved.nodePositions || {} : {},
    customEdges: saved.customEdges || [],
    graphFilters: saved.layoutVersion === defaultState.layoutVersion ? { ...defaultState.graphFilters, ...saved.graphFilters } : { ...defaultState.graphFilters },
    graphDefaultsVersion: saved.graphDefaultsVersion ?? 0,
    selectedGraphNode: saved.selectedGraphNode === "root" || saved.selectedGraphNode?.startsWith?.("life-") ? "ideal" : saved.selectedGraphNode || "ideal"
  };
}

function stateForUser(userId, label = userId) {
  const saved = readStoredJson(userStateKey(userId));
  const userState = saved ? hydrateState(saved) : seedState(defaultState);
  userState.auth = {
    ...defaultState.auth,
    ...userState.auth,
    signedIn: true,
    email: label,
    setupComplete: saved ? Boolean(userState.auth.setupComplete) : false
  };
  return userState;
}

function signedOutState() {
  const publicState = hydrateState(readStoredJson(storageKey) || {});
  publicState.auth = { ...defaultState.auth };
  return publicState;
}

function loadState() {
  const currentUser = normalizeUserId(localStorage.getItem(currentUserKey));
  if (currentUser) {
    const users = loadUsers();
    return stateForUser(currentUser, users[currentUser]?.label || currentUser);
  }
  return signedOutState();
}

function inferGoalTypes(profile) {
  const text = `${profile.ambition || ""} ${profile.target || ""}`.toLowerCase();
  const types = [];
  if (text.includes("harvard") || text.includes("college") || text.includes("university") || text.includes("ivy")) types.push("university");
  if (text.includes("japan") || text.includes("tokyo") || text.includes("travel") || text.includes("ramen")) types.push("travel");
  if (text.includes("game") || text.includes("film") || text.includes("portfolio") || text.includes("design")) types.push("creative");
  if (text.includes("startup") || text.includes("company") || text.includes("business")) types.push("startup");
  if (text.includes("health") || text.includes("fitness")) types.push("health");
  if (text.includes("moon") || text.includes("space") || text.includes("astronomy") || text.includes("nasa") || text.includes("aerospace")) types.push("aerospace");
  return types.length ? [...new Set(types)] : ["general"];
}

function seedState(base) {
  const seeded = structuredClone(base);
  if (!seeded.todos.length) {
    seeded.todos = [
      { id: crypto.randomUUID(), text: "Draft a one-page game concept", category: "Goal work", dueDate: todayValue(), goalId: seeded.goals[0].id, done: false },
      { id: crypto.randomUUID(), text: "Finish school reading before Friday", category: "School", dueDate: dateOffsetValue(2), goalId: seeded.goals[0].id, done: false },
      { id: crypto.randomUUID(), text: "Help with family errands", category: "Family", dueDate: todayValue(), goalId: seeded.goals[2].id, done: false },
      { id: crypto.randomUUID(), text: "Find three game jam deadlines", category: "Other", dueDate: dateOffsetValue(5), goalId: seeded.goals[1].id, done: false },
      { id: crypto.randomUUID(), text: "Research Japan internship requirements", category: "Admin", dueDate: dateOffsetValue(7), goalId: seeded.goals[2].id, done: false }
    ];
  }
  if (!seeded.opportunities.length) {
    seeded.opportunities = [
      { id: crypto.randomUUID(), title: "Student game jam shortlist", goalId: seeded.goals[1].id },
      { id: crypto.randomUUID(), title: "Game design internship search", goalId: seeded.goals[0].id },
      { id: crypto.randomUUID(), title: "Japan remote-friendly studio list", goalId: seeded.goals[2].id }
    ];
  }
  if (!seeded.habits?.length) {
    seeded.habits = [
      { id: crypto.randomUUID(), text: "Review the day", goalId: seeded.goals[0].id, streak: 0, lastDoneDate: "" },
      { id: crypto.randomUUID(), text: "Move for 10 minutes", goalId: seeded.goals[2].id, streak: 0, lastDoneDate: "" }
    ];
  }
  if (!seeded.schedule?.length) {
    seeded.schedule = [
      { id: crypto.randomUUID(), date: todayValue(), start: "08:30", end: "09:15", title: "Deep work on main goal", category: "Goal work", goalId: seeded.goals[0].id },
      { id: crypto.randomUUID(), date: todayValue(), start: "16:00", end: "16:40", title: "School catch-up block", category: "School", goalId: seeded.goals[1].id },
      { id: crypto.randomUUID(), date: todayValue(), start: "20:00", end: "20:20", title: "Plan tomorrow gently", category: "Admin", goalId: seeded.goals[2].id }
    ];
  }
  return seeded;
}

function saveState() {
  const userId = normalizeUserId(state.auth.email);
  if (state.auth.signedIn && userId) {
    localStorage.setItem(userStateKey(userId), JSON.stringify(state));
    localStorage.setItem(currentUserKey, userId);
    return;
  }
  localStorage.setItem(storageKey, JSON.stringify({ ...state, auth: { ...defaultState.auth } }));
}

function normalizeState() {
  state.todos.forEach((todo) => {
    if (!todo.category) todo.category = "Goal work";
    if (!("dueDate" in todo)) todo.dueDate = "";
  });
  state.profile.goalTypes = [...new Set((state.profile.goalTypes || []).map((type) => (type === "space" ? "aerospace" : type)))];
  if (!state.nodePositions) state.nodePositions = {};
  if (!state.customEdges) state.customEdges = [];
  if (!state.schedule) state.schedule = [];
  if (!state.habits) state.habits = [];
  state.habits.forEach((habit) => {
    if (!Array.isArray(habit.dates)) habit.dates = habit.lastDoneDate ? [habit.lastDoneDate] : [];
    habit.dates = [...new Set(habit.dates)].sort();
    habit.lastDoneDate = habit.dates[habit.dates.length - 1] || "";
    habit.streak = habitStreak(habit);
  });
  if (!state.focusSessions) state.focusSessions = [];
  state.goals.forEach((goal) => {
    goal.done = Boolean(goal.done);
    if (!("note" in goal)) goal.note = "";
  });
  state.todos.forEach((todo) => {
    if (!("note" in todo)) todo.note = "";
  });
  if (!focusBackgrounds.some((background) => background.id === state.settings.focusBackground)) {
    state.settings.focusBackground = "desk";
  }
  state.settings.alarmVolume = Math.max(0, Math.min(100, Number(state.settings.alarmVolume ?? 70)));
  state.graphFilters = { ...defaultState.graphFilters, ...state.graphFilters };
  if ((state.graphDefaultsVersion || 0) < defaultState.graphDefaultsVersion) {
    state.graphFilters = { ...state.graphFilters, tasks: true, schedule: true };
    state.graphDefaultsVersion = defaultState.graphDefaultsVersion;
  }
  if (!state.selectedGraphNode || state.selectedGraphNode === "root" || state.selectedGraphNode.startsWith?.("life-")) state.selectedGraphNode = "ideal";
  state.layoutVersion = defaultState.layoutVersion;
  scrubUnprovidedSpecifics();
}

function localDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function todayValue() {
  return localDateValue(new Date());
}

function profileText() {
  return `${state.profile.ambition || ""} ${state.profile.target || ""}`.toLowerCase();
}

function pathwayKindFromText(value) {
  const text = String(value || "").toLowerCase();
  if (text.includes("prime minister") || text.includes("parliament") || text.includes("politic") || text.includes("public office") || text.includes("minister of") || text.includes("election")) return "politics";
  if (text.includes("doctor") || text.includes("medicine") || text.includes("surgeon")) return "medicine";
  if (text.includes("athlete") || text.includes("player") || text.includes("sport") || text.includes("football") || text.includes("soccer") || text.includes("basketball") || text.includes("tennis") || text.includes("swim") || text.includes("coach")) return "sport";
  if (text.includes("law") || text.includes("lawyer") || text.includes("policy")) return "law-policy";
  if (text.includes("software") || text.includes("developer") || text.includes("engineer")) return "software-engineering";
  if (text.includes("product manager")) return "product-management";
  if (text.includes("designer") || text.includes("ux")) return "product-design";
  if (text.includes("journalist") || text.includes("writer")) return "journalism";
  if (text.includes("teacher") || text.includes("professor")) return "teaching";
  if (text.includes("data")) return "data-analyst";
  if (text.includes("film")) return "film";
  if (text.includes("game")) return "game-studio";
  return null;
}

function userProvided(term) {
  const text = `${state.profile.ambition || ""} ${state.profile.target || ""}`.toLowerCase();
  return text.includes(term.toLowerCase());
}

function scrubUnprovidedSpecifics() {
  if (userProvided("harvard")) return;
  const replaceSchool = (value) => String(value || "").replaceAll("Harvard", state.profile.target || "target program").replaceAll("harvard", state.profile.target || "target program");
  state.goals.forEach((goal) => {
    goal.title = replaceSchool(goal.title);
    goal.outcome = replaceSchool(goal.outcome);
  });
  state.todos.forEach((todo) => {
    todo.text = replaceSchool(todo.text);
  });
  state.opportunities.forEach((opportunity) => {
    opportunity.title = replaceSchool(opportunity.title);
  });
  state.schedule.forEach((block) => {
    block.title = replaceSchool(block.title);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setPage(name) {
  pages.forEach((page) => page.classList.toggle("is-active", page.dataset.pagePanel === name));
  pageButtons.forEach((button) => button.classList.toggle("is-selected", button.dataset.page === name));
}

function renderShell() {
  startScreen.classList.toggle("is-hidden", state.auth.signedIn);
  authScreen.classList.add("is-hidden");
  setupScreen.classList.toggle("is-hidden", !state.auth.signedIn || state.auth.setupComplete);
  workspaceShell.classList.toggle("is-hidden", !state.auth.signedIn || !state.auth.setupComplete);
  sidebarEmail.textContent = state.auth.email || "Vector account";
}

function showAuthScreen() {
  startScreen.classList.add("is-hidden");
  workspaceShell.classList.add("is-hidden");
  setupScreen.classList.add("is-hidden");
  authScreen.classList.remove("is-hidden");
  authEmail.value = state.auth.email && state.auth.email !== "Vector account" ? state.auth.email : "";
  authPassword.value = "";
  authEmail.focus();
}

function goalById(id) {
  return state.goals.find((goal) => goal.id === id) || state.goals[0];
}

function dreamProgress() {
  const completedGoals = state.goals.filter((goal) => goal.done).length;
  const goalScore = state.goals.length ? completedGoals / state.goals.length : 0;
  const completedTasks = state.todos.filter((todo) => todo.done).length;
  const taskScore = state.todos.length ? completedTasks / state.todos.length : 0;
  const percent = Math.round((goalScore * 0.65 + taskScore * 0.35) * 100);
  return { percent, completedGoals, totalGoals: state.goals.length, completedTasks, totalTasks: state.todos.length };
}

function graphEntityForNode(id) {
  if (id === "ideal") return { type: "ideal", item: state.profile };
  if (id.startsWith("goal-")) return { type: "goal", item: state.goals.find((goal) => goal.id === id.slice(5)) };
  if (id.startsWith("todo-")) return { type: "task", item: state.todos.find((todo) => todo.id === id.slice(5)) };
  if (id.startsWith("schedule-")) return { type: "schedule", item: state.schedule.find((block) => block.id === id.slice(9)) };
  if (id.startsWith("focus-")) return { type: "focus", item: state.focusSessions.find((session) => session.id === id.slice(6)) };
  if (id.startsWith("opportunity-")) return { type: "opportunity", item: state.opportunities.find((opportunity) => opportunity.id === id.slice(12)) };
  return { type: "", item: null };
}

function renderGoalOptions() {
  const options = state.goals.map((goal) => `<option value="${goal.id}">${escapeHtml(goal.title)}</option>`).join("");
  todoGoal.innerHTML = options;
  habitGoal.innerHTML = options;
  scheduleGoal.innerHTML = options;
  pomodoroGoal.innerHTML = options;
  opportunityGoal.innerHTML = options;
}

function renderProfile() {
  profileName.value = state.profile.name;
  profileTime.value = state.profile.time;
  profileAmbition.value = state.profile.ambition;
  profileTarget.value = state.profile.target || "";
  profileStage.value = state.profile.stage || "university";
  profilePressure.value = state.profile.pressure;
  profileHorizon.value = state.profile.horizon;
  accountName.textContent = state.profile.name || "Student";
  accountHorizon.textContent = state.profile.horizon;
  settingsReview.value = state.settings.review;
  settingsCategory.value = state.settings.defaultCategory;
  settingsTone.value = state.settings.tone;
  settingsHfToken.value = state.settings.hfToken || "";
  settingsHfModel.value = state.settings.hfModel || "Qwen/Qwen2.5-7B-Instruct";
  focusBackground.value = state.settings.focusBackground || "desk";
  alarmVolume.value = state.settings.alarmVolume ?? 70;
  studyModeVolume.value = state.settings.alarmVolume ?? 70;
  todoCategory.value = state.settings.defaultCategory;
  if (todoDue && !todoDue.value) todoDue.value = todayValue();
  if (!scheduleDate.value) scheduleDate.value = todayValue();
  scheduleCategory.value = state.settings.defaultCategory;
  todoContext.textContent = `${state.todos.filter((todo) => !todo.done).length} open`;
  syncChoiceControls();
}

function renderFocusBackground() {
  const selected = focusBackgrounds.find((background) => background.id === state.settings.focusBackground) || focusBackgrounds[0];
  studyModeBg.onerror = () => {
    if (selected.fallback && studyModeBg.src !== selected.fallback) studyModeBg.src = selected.fallback;
  };
  studyModeBg.src = selected.src;
  focusBackground.value = selected.id;
  focusBackgroundChoices.innerHTML = focusBackgrounds
    .map((background) => `
      <button
        class="focus-bg-choice ${background.id === selected.id ? "is-selected" : ""}"
        type="button"
        data-focus-bg="${background.id}"
        aria-pressed="${background.id === selected.id ? "true" : "false"}"
      >
        ${escapeHtml(background.label)}
      </button>
    `)
    .join("");
}

function renderDashboard() {
  const openTasks = state.todos.filter((todo) => !todo.done).length;
  dashboardTasks.textContent = openTasks;
  dashboardGoals.textContent = state.goals.length;
  dashboardOpportunities.textContent = state.opportunities.length;
  dashboardDiary.textContent = state.diary.length + state.focusSessions.length;
  dashboardAmbition.textContent = state.profile.ambition || "Set up your account context to make the workspace relevant.";
  dashboardSummary.textContent = `${state.profile.name || "Your"} Vector workspace is tracking ${openTasks} open tasks across ${state.goals.length} goals.`;
  const modeLabel = readableList(state.profile.goalTypes || inferGoalTypes(state.profile));
  const constraintLabel = readableList(state.profile.constraints || []);
  dashboardMap.innerHTML = `
    <article class="map-center">
      <span>${escapeHtml(state.profile.horizon || "Long term")}</span>
      <strong>${escapeHtml(state.profile.target || state.profile.name || "Future")}</strong>
      <small>${escapeHtml(modeLabel || "guided plan")}${constraintLabel ? ` · ${escapeHtml(constraintLabel)}` : ""}</small>
    </article>
    ${state.goals.slice(0, 5).map((goal, index) => `
      <article class="map-node map-node-${index}">
        <span>${state.todos.filter((todo) => todo.goalId === goal.id).length} tasks</span>
        <strong>${escapeHtml(goal.title)}</strong>
      </article>
    `).join("")}
  `;
}

function readableList(items) {
  return (items || [])
    .map((item) => ({
      general: "general",
      school: "school",
      family: "family",
      money: "money",
      work: "work",
      time: "limited time",
      energy: "energy"
    })[item] || goalTypeBlueprints[item]?.[0].replace(" pathway", "").replace(" route", "").replace(" system", "").toLowerCase() || item)
    .join(", ");
}

function todoDateLabel(dueDate) {
  if (!dueDate) return "Anytime";
  if (dueDate === todayValue()) return "Today";
  if (dueDate === yesterdayValue()) return "Yesterday";
  const tomorrow = dateOffsetValue(1);
  if (dueDate === tomorrow) return "Tomorrow";
  return dueDate.slice(5);
}

function todoSortValue(todo) {
  if (!todo.dueDate) return "9999-99-99";
  return todo.dueDate;
}

function renderTodos() {
  todoList.innerHTML = state.todos
    .slice()
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return todoSortValue(a).localeCompare(todoSortValue(b));
    })
    .map((todo) => {
      const goal = goalById(todo.goalId);
      const dueLabel = todoDateLabel(todo.dueDate);
      return `
        <article class="todo-card ${todo.done ? "is-done" : ""} ${todo.dueDate && todo.dueDate > todayValue() ? "is-future" : ""}">
          <label>
            <input type="checkbox" data-todo-check="${todo.id}" ${todo.done ? "checked" : ""} />
            <span>
              <strong>${escapeHtml(todo.text)}</strong>
              <em>${escapeHtml(dueLabel)} · ${escapeHtml(todo.category)} · ${escapeHtml(goal.title)}</em>
            </span>
          </label>
          <button type="button" class="text-button" data-delete-todo="${todo.id}">Remove</button>
        </article>
      `;
    })
    .join("");
  renderHabits();
}

function yesterdayValue() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return localDateValue(date);
}

function dateOffsetValue(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return localDateValue(date);
}

function habitDates(habit) {
  return new Set(habit.dates || []);
}

function habitDoneOn(habit, date) {
  return habitDates(habit).has(date);
}

function habitStreak(habit) {
  const dates = habitDates(habit);
  const anchor = dates.has(todayValue()) ? 0 : dates.has(yesterdayValue()) ? -1 : null;
  if (anchor === null) return 0;
  let streak = 0;
  for (let offset = anchor; offset > anchor - 365; offset -= 1) {
    if (!dates.has(dateOffsetValue(offset))) break;
    streak += 1;
  }
  return streak;
}

function habitProgressMarkup(habit) {
  return Array.from({ length: 7 }, (_, index) => {
    const offset = index - 6;
    const date = dateOffsetValue(offset);
    const done = habitDoneOn(habit, date);
    const label = offset === 0 ? "Today" : date.slice(5);
    return `<span class="${done ? "is-done" : ""}" title="${escapeHtml(label)}"></span>`;
  }).join("");
}

function renderHabits() {
  habitList.innerHTML = state.habits.length
    ? state.habits.map((habit) => {
        const goal = goalById(habit.goalId);
        const doneToday = habitDoneOn(habit, todayValue());
        const streak = habitStreak(habit);
        return `
          <article class="habit-card ${doneToday ? "is-done" : ""}">
            <label>
              <input type="checkbox" data-habit-check="${habit.id}" ${doneToday ? "checked" : ""} />
              <span>
                <strong>${escapeHtml(habit.text)}</strong>
                <em>${escapeHtml(goal.title)}</em>
              </span>
            </label>
            <div class="habit-progress" aria-label="Last 7 days">${habitProgressMarkup(habit)}</div>
            <b>${streak} day${streak === 1 ? "" : "s"}</b>
            <button type="button" class="text-button" data-delete-habit="${habit.id}">Remove</button>
          </article>
        `;
      }).join("")
    : `<article class="empty-day">No daily habits yet.</article>`;
}

function renderSchedule() {
  const selectedDate = scheduleDate.value || todayValue();
  const submitButton = scheduleForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = editingScheduleId ? "Save block" : "Add block";
  const blocks = state.schedule
    .filter((block) => block.date === selectedDate)
    .sort((a, b) => a.start.localeCompare(b.start));
  const minutes = blocks.reduce((total, block) => {
    const [startHour, startMinute] = block.start.split(":").map(Number);
    const [endHour, endMinute] = block.end.split(":").map(Number);
    return total + Math.max(0, (endHour * 60 + endMinute) - (startHour * 60 + startMinute));
  }, 0);
  scheduleSummary.textContent = `${blocks.length} planned block${blocks.length === 1 ? "" : "s"} · ${Math.round(minutes / 60 * 10) / 10} focused hours`;
  scheduleList.innerHTML = blocks.length
    ? blocks.map((block) => {
        const goal = goalById(block.goalId);
        return `
          <article class="schedule-block">
            <time>${escapeHtml(block.start)}-${escapeHtml(block.end)}</time>
            <div>
              <span>${escapeHtml(block.category)}</span>
              <strong>${escapeHtml(block.title)}</strong>
              <p>Feeds into <b>${escapeHtml(goal.title)}</b></p>
            </div>
            <div class="schedule-actions">
              <button type="button" class="text-button" data-edit-schedule="${block.id}">Edit</button>
              <button type="button" class="text-button" data-delete-schedule="${block.id}">Remove</button>
            </div>
          </article>
        `;
      }).join("")
    : `<article class="empty-day">No blocks yet. Add one small protected pocket of time.</article>`;
}

function formatTimer(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function scheduleBlockMinutes(block) {
  const [startHour, startMinute] = block.start.split(":").map(Number);
  const [endHour, endMinute] = block.end.split(":").map(Number);
  return Math.max(5, (endHour * 60 + endMinute) - (startHour * 60 + startMinute));
}

function pomodoroSourceItems() {
  const todos = state.todos
    .filter((todo) => !todo.done)
    .slice(0, 12)
    .map((todo) => ({
      value: `todo:${todo.id}`,
      label: `To-do · ${todoDateLabel(todo.dueDate)} · ${todo.text}`,
      task: todo.text,
      goalId: todo.goalId,
      type: "todo",
      sourceId: todo.id
    }));
  const schedule = state.schedule
    .slice()
    .sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`))
    .slice(0, 12)
    .map((block) => ({
      value: `schedule:${block.id}`,
      label: `Schedule · ${block.date} ${block.start} · ${block.title}`,
      task: block.title,
      goalId: block.goalId,
      minutes: Math.min(90, scheduleBlockMinutes(block)),
      type: "schedule",
      sourceId: block.id
    }));
  return [...todos, ...schedule];
}

function renderPomodoroSourceOptions() {
  const selected = pomodoroSource.value;
  const items = pomodoroSourceItems();
  const options = [
    `<option value="">Free focus session</option>`,
    ...items.map((item) => `<option value="${item.value}">${escapeHtml(item.label)}</option>`)
  ].join("");
  pomodoroSource.innerHTML = options;
  studyModeSource.innerHTML = options;
  const selectedValue = items.some((item) => item.value === selected) ? selected : "";
  pomodoroSource.value = selectedValue;
  studyModeSource.value = selectedValue;
}

function applyPomodoroSource(value) {
  pomodoroSource.value = value;
  studyModeSource.value = value;
  const item = pomodoroSourceItems().find((source) => source.value === value);
  if (!item) return;
  pomodoroTask.value = item.task;
  pomodoroGoal.value = item.goalId;
  if (item.minutes) {
    pomodoroMinutes.value = item.minutes;
    if (!pomodoroTimer && pomodoroMode === "focus") resetPomodoroTimer();
  }
}

function renderPomodoro() {
  renderPomodoroSourceOptions();
  const formattedTime = formatTimer(pomodoroRemaining);
  pomodoroTime.textContent = formattedTime;
  studyModeTime.textContent = formattedTime;
  studyModeMinutes.value = pomodoroMinutes.value;
  studyModeBreak.value = pomodoroBreak.value;
  studyModeCycles.value = pomodoroCycles.value;
  studyModeVolume.value = alarmVolume.value;
  const totalCycles = Math.max(1, Number(pomodoroCycles.value || 1));
  const modeLabel = pomodoroMode === "break" ? "Break" : pomodoroMode === "done" ? "Cycles complete" : "Focus session";
  const phaseText = `${modeLabel} · ${Math.min(pomodoroCycle, totalCycles)} of ${totalCycles}`;
  pomodoroPhase.textContent = phaseText;
  studyModePhase.textContent = phaseText;
  const focusPanelMinimized = studyModeScreen.classList.contains("is-minimized");
  studyModeSizeToggle.textContent = focusPanelMinimized ? "Expand" : "Minimise";
  studyModeSizeToggle.setAttribute("aria-expanded", focusPanelMinimized ? "false" : "true");
  pomodoroLog.disabled = pomodoroCompletedFocusCount === 0;
  studyModeLog.disabled = pomodoroCompletedFocusCount === 0;
  document.querySelector(".pomodoro-timer")?.classList.toggle("is-running", Boolean(pomodoroTimer));
  studyModeScreen.classList.toggle("is-running", Boolean(pomodoroTimer));
  pomodoroLog.textContent = pomodoroCompletedFocusCount
    ? `Log ${pomodoroCompletedFocusCount} completed focus${pomodoroCompletedFocusCount === 1 ? "" : "es"}`
    : "Log completed focus";
  studyModeLog.textContent = pomodoroLog.textContent;
  const recent = state.focusSessions.slice(0, 8);
  pomodoroSessions.innerHTML = recent.length
    ? recent.map((session) => {
        const goal = goalById(session.goalId);
        return `
          <article class="focus-session">
            <time>${escapeHtml(session.date)}</time>
            <div>
              <strong>${escapeHtml(session.task || "Focus session")}</strong>
              <p>${session.minutes} min · feeds into <b>${escapeHtml(goal.title)}</b></p>
            </div>
            <div class="schedule-actions">
              <button type="button" class="text-button" data-edit-focus="${session.id}">Edit</button>
              <button type="button" class="text-button" data-delete-focus="${session.id}">Remove</button>
            </div>
          </article>
        `;
      }).join("")
    : `<article class="empty-day">No focus sessions logged yet.</article>`;
}

function resetPomodoroTimer() {
  clearInterval(pomodoroTimer);
  pomodoroTimer = null;
  pomodoroMode = "focus";
  pomodoroCycle = 1;
  pomodoroEndsAt = 0;
  pomodoroCompletedFocusCount = 0;
  pomodoroRemaining = Math.max(1, Number(pomodoroMinutes.value || 25)) * 60;
  renderPomodoro();
}

function focusSeconds() {
  return Math.max(1, Number(pomodoroMinutes.value || 25)) * 60;
}

function breakSeconds() {
  return Math.max(1, Number(pomodoroBreak.value || 5)) * 60;
}

function pomodoroCycleTarget() {
  return Math.max(1, Math.min(8, Number(pomodoroCycles.value || 1)));
}

function syncStudyModeNumber(sourceInput, targetInput, { resetWhenFocus = false } = {}) {
  targetInput.value = sourceInput.value;
  if (!pomodoroTimer && (resetWhenFocus ? pomodoroMode === "focus" : true)) resetPomodoroTimer();
  else renderPomodoro();
}

function startPomodoroCountdown() {
  pomodoroEndsAt = Date.now() + pomodoroRemaining * 1000;
  clearInterval(pomodoroTimer);
  pomodoroTimer = setInterval(tickPomodoro, 250);
}

function tickPomodoro() {
  if (!pomodoroEndsAt) return;
  const now = Date.now();
  pomodoroRemaining = Math.max(0, Math.ceil((pomodoroEndsAt - now) / 1000));
  if (now < pomodoroEndsAt) {
    renderPomodoro();
    return;
  }
  while (pomodoroEndsAt && now >= pomodoroEndsAt) {
    playPomodoroAlarm();
    if (pomodoroMode === "focus") {
      pomodoroCompletedFocusCount += 1;
      pomodoroMode = "break";
      pomodoroRemaining = breakSeconds();
      pomodoroEndsAt += pomodoroRemaining * 1000;
    } else if (pomodoroMode === "break" && pomodoroCycle < pomodoroCycleTarget()) {
      pomodoroCycle += 1;
      pomodoroMode = "focus";
      pomodoroRemaining = focusSeconds();
      pomodoroEndsAt += pomodoroRemaining * 1000;
    } else {
      clearInterval(pomodoroTimer);
      pomodoroTimer = null;
      pomodoroEndsAt = 0;
      pomodoroMode = "done";
    }
  }
  if (pomodoroEndsAt) pomodoroRemaining = Math.max(0, Math.ceil((pomodoroEndsAt - now) / 1000));
  renderPomodoro();
}

function getAlarmAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!alarmAudioContext) alarmAudioContext = new AudioContextClass();
  if (alarmAudioContext.state === "suspended") alarmAudioContext.resume();
  return alarmAudioContext;
}

function playPomodoroAlarm() {
  const context = getAlarmAudioContext();
  if (!context) return;
  const now = context.currentTime;
  [0, 0.18, 0.36].forEach((offset, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(index === 1 ? 760 : 620, now + offset);
    const volume = Math.max(0, Math.min(1, Number(state.settings.alarmVolume ?? 70) / 100));
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, 0.24 * volume), now + offset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.14);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now + offset);
    oscillator.stop(now + offset + 0.16);
  });
}

function playUiClickSound() {
  const nowMs = Date.now();
  if (nowMs - clickSoundLastPlayed < 45) return;
  clickSoundLastPlayed = nowMs;
  try {
    const context = getAlarmAudioContext();
    if (!context) return;
    const now = context.currentTime;
    const volume = Math.max(0, Math.min(1, Number(state.settings.alarmVolume ?? 70) / 100));
    if (volume <= 0) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(520, now);
    oscillator.frequency.exponentialRampToValueAtTime(760, now + 0.035);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, 0.05 * volume), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.065);
  } catch (error) {
    // Audio feedback should never block the actual click.
  }
}

function graphNodeSize(type) {
  return ({
    ideal: { width: 300, height: 120 },
    goal: { width: 210, height: 104 },
    task: { width: 170, height: 76 },
    schedule: { width: 170, height: 76 },
    focus: { width: 158, height: 70 },
    opportunity: { width: 178, height: 76 }
  })[type] || { width: 170, height: 76 };
}

function graphNodePosition(id, index, type) {
  if (state.nodePositions[id]) return state.nodePositions[id];
  const columns = type === "goal" ? 3 : 4;
  const size = graphNodeSize(type);
  const gap = type === "goal" ? 34 : 22;
  const rowWidth = columns * size.width + (columns - 1) * gap;
  const startX = Math.max(34, (1120 - rowWidth) / 2);
  const x = startX + (index % columns) * (size.width + gap);
  const defaults = {
    ideal: { x: (1120 - graphNodeSize("ideal").width) / 2, y: 54 },
    goal: { x, y: 230 + Math.floor(index / columns) * 132 },
    task: { x, y: 500 + Math.floor(index / columns) * 96 },
    schedule: { x, y: 620 + Math.floor(index / columns) * 96 },
    focus: { x, y: 740 + Math.floor(index / columns) * 90 },
    opportunity: { x, y: 850 + Math.floor(index / columns) * 96 }
  };
  state.nodePositions[id] = defaults[type] || { x: 80 + index * 30, y: 120 + index * 30 };
  return state.nodePositions[id];
}

function graphTaskItems() {
  return state.todos
    .slice()
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return todoSortValue(a).localeCompare(todoSortValue(b));
    });
}

function graphScheduleItems() {
  return state.schedule
    .slice()
    .sort((a, b) => `${a.date || ""} ${a.start || ""}`.localeCompare(`${b.date || ""} ${b.start || ""}`));
}

function graphNodesAndEdges() {
  const filters = { ...defaultState.graphFilters, ...state.graphFilters };
  const nodes = [{
    id: "ideal",
    type: "ideal",
    layoutIndex: 0,
    label: state.profile.target || "Overarching ideal",
    detail: state.profile.ambition || "The life direction everything else should support"
  }];
  const edges = [];
  state.goals.forEach((goal, index) => {
    const id = `goal-${goal.id}`;
    nodes.push({ id, type: "goal", layoutIndex: index, label: goal.title, detail: goal.done ? `Completed · ${goal.outcome}` : goal.outcome, done: goal.done, note: goal.note || "" });
    edges.push({ id: `edge-ideal-${goal.id}`, from: "ideal", to: id, label: goal.done ? "achieved" : "supports" });
  });
  if (filters.tasks) {
    graphTaskItems().forEach((todo, index) => {
      const id = `todo-${todo.id}`;
      const goal = goalById(todo.goalId);
      nodes.push({ id, type: "task", layoutIndex: index, label: todo.text, detail: `${todo.done ? "Done" : "Open"} · ${todo.category || "Task"}`, done: todo.done, note: todo.note || "" });
      if (goal) edges.push({ id: `edge-todo-${todo.id}`, from: id, to: `goal-${goal.id}`, label: "feeds" });
    });
  }
  if (filters.schedule) {
    graphScheduleItems().forEach((block, index) => {
      const id = `schedule-${block.id}`;
      const goal = goalById(block.goalId);
      nodes.push({ id, type: "schedule", layoutIndex: index, label: block.title, detail: `${block.date || "Any day"} · ${block.start}-${block.end} · ${block.category}` });
      if (goal) edges.push({ id: `edge-schedule-${block.id}`, from: id, to: `goal-${goal.id}`, label: "protects" });
    });
  }
  if (filters.focus) {
    state.focusSessions.slice(0, 6).forEach((session, index) => {
      const id = `focus-${session.id}`;
      const goal = goalById(session.goalId);
      nodes.push({ id, type: "focus", layoutIndex: index, label: session.task || "Focus session", detail: `${session.minutes} min · ${session.date}` });
      if (goal) edges.push({ id: `edge-focus-${session.id}`, from: id, to: `goal-${goal.id}`, label: "compounds" });
    });
  }
  if (filters.opportunities) {
    state.opportunities.slice(0, 8).forEach((opportunity, index) => {
      const id = `opportunity-${opportunity.id}`;
      const goal = goalById(opportunity.goalId);
      nodes.push({ id, type: "opportunity", layoutIndex: index, label: opportunity.title, detail: "Opportunity" });
      if (goal) edges.push({ id: `edge-opportunity-${opportunity.id}`, from: id, to: `goal-${goal.id}`, label: "opens" });
    });
  }

  const nodeIds = new Set(nodes.map((node) => node.id));
  const visibleCustomEdges = state.customEdges
    .filter((edge) => nodeIds.has(edge.from) && nodeIds.has(edge.to))
    .map((edge) => ({ ...edge, custom: true }));
  return { nodes, edges: [...edges, ...visibleCustomEdges] };
}

function renderGoals() {
  const { nodes, edges } = graphNodesAndEdges();
  if (!nodes.some((node) => node.id === state.selectedGraphNode)) state.selectedGraphNode = "ideal";
  const selectedNode = nodes.find((node) => node.id === state.selectedGraphNode) || nodes[0];
  const selectedEntity = graphEntityForNode(selectedNode.id);
  const selectedNote = selectedNode.note || "";
  const progress = dreamProgress();
  const incoming = edges.filter((edge) => edge.to === selectedNode.id).length;
  const outgoing = edges.filter((edge) => edge.from === selectedNode.id).length;
  const nodeOptions = nodes.map((node) => `<option value="${node.id}">${escapeHtml(node.label)}</option>`).join("");
  const filters = { ...defaultState.graphFilters, ...state.graphFilters };
  const graphFullscreen = document.querySelector("[data-page-panel='goals']")?.classList.contains("is-graph-fullscreen");
  const visibleNodeIds = new Set(nodes.map((node) => node.id));
  const visibleCustomEdges = state.customEdges.filter((edge) => visibleNodeIds.has(edge.from) && visibleNodeIds.has(edge.to));
  const graphHeight = Math.max(
    1040,
    ...nodes.map((node, index) => {
      const position = graphNodePosition(node.id, node.layoutIndex ?? index, node.type);
      return position.y + graphNodeSize(node.type).height + 180;
    })
  );
  goalList.innerHTML = `
    <section class="dream-progress-panel">
      <div>
        <span>Dream progress</span>
        <strong>${progress.percent}%</strong>
      </div>
      <div class="dream-progress-track" aria-label="Dream progress">
        <span style="width:${progress.percent}%"></span>
      </div>
      <p>${progress.completedGoals}/${progress.totalGoals} goals completed · ${progress.completedTasks}/${progress.totalTasks} tasks done</p>
    </section>
    <section class="graph-toolbar compact-graph-toolbar">
      <div class="graph-toolbar-top">
        <div class="graph-filter-bar">
          <label><input type="checkbox" data-graph-filter="tasks" ${filters.tasks ? "checked" : ""} /> Tasks</label>
          <label><input type="checkbox" data-graph-filter="schedule" ${filters.schedule ? "checked" : ""} /> Schedule</label>
          <label><input type="checkbox" data-graph-filter="focus" ${filters.focus ? "checked" : ""} /> Focus</label>
          <label><input type="checkbox" data-graph-filter="opportunities" ${filters.opportunities ? "checked" : ""} /> Opportunities</label>
        </div>
        <button class="secondary-action" type="button" data-toggle-graph-fullscreen>${graphFullscreen ? "Exit full screen" : "Full screen"}</button>
      </div>
      <div class="graph-edge-controls">
        <label>
          From
          <select id="graphEdgeFrom">${nodeOptions}</select>
        </label>
        <label>
          To
          <select id="graphEdgeTo">${nodeOptions}</select>
        </label>
        <label>
          Connection note
          <input id="graphEdgeLabel" type="text" placeholder="optional note" />
        </label>
        <div class="graph-toolbar-actions">
          <button class="primary-action" type="button" data-add-edge>Add edge</button>
          <button class="secondary-action" type="button" data-reset-graph>Reset layout</button>
        </div>
      </div>
    </section>
    ${
      visibleCustomEdges.length
        ? `<section class="custom-edge-list">
            ${visibleCustomEdges.map((edge) => {
              const from = nodes.find((node) => node.id === edge.from);
              const to = nodes.find((node) => node.id === edge.to);
              return `
                <article>
                  <span>${escapeHtml(from?.label || "Node")} → ${escapeHtml(to?.label || "Node")}</span>
                  <strong>${escapeHtml(edge.label || "connects")}</strong>
                  <button class="text-button" type="button" data-delete-edge="${edge.id}">Remove</button>
                </article>
              `;
            }).join("")}
          </section>`
        : ""
    }
    <section class="graph-canvas" id="graphCanvas" style="min-height:${graphHeight}px;">
      <svg class="graph-lines" viewBox="0 0 1120 ${graphHeight}" preserveAspectRatio="none" aria-hidden="true" style="height:${graphHeight}px;">
        <defs>
          <marker id="edgeArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z"></path>
          </marker>
        </defs>
        ${edges.map((edge) => {
          const from = nodes.find((node) => node.id === edge.from);
          const to = nodes.find((node) => node.id === edge.to);
          if (!from || !to) return "";
          const a = graphNodePosition(from.id, from.layoutIndex ?? nodes.indexOf(from), from.type);
          const b = graphNodePosition(to.id, to.layoutIndex ?? nodes.indexOf(to), to.type);
          const fromSize = graphNodeSize(from.type);
          const toSize = graphNodeSize(to.type);
          const x1 = a.x + fromSize.width / 2;
          const y1 = a.y + fromSize.height / 2;
          const x2 = b.x + toSize.width / 2;
          const y2 = b.y + toSize.height / 2;
          const midX = (x1 + x2) / 2;
          return `
            <g class="${edge.custom ? "custom-edge" : ""}">
              <path d="M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}" marker-end="url(#edgeArrow)" />
            </g>
          `;
        }).join("")}
      </svg>
      ${nodes.map((node, index) => {
        const position = graphNodePosition(node.id, node.layoutIndex ?? index, node.type);
        const compactNode = node.type === "task" || node.type === "schedule";
        const typeLabel = node.type === "ideal" ? "ideal" : node.type;
        const nodeTitle = compactNode ? node.label : node.label;
        const nodeDetail = compactNode ? node.detail : node.detail;
        return `
          <article
            class="graph-node graph-node-${node.type} ${node.done ? "is-done" : ""} ${state.selectedGraphNode === node.id ? "is-selected" : ""}"
            data-graph-node="${node.id}"
            aria-label="${escapeHtml(node.label)}"
            title="${escapeHtml(node.label)}"
            style="left:${position.x}px; top:${position.y}px;"
          >
            <span>${escapeHtml(node.done ? `${typeLabel} · done` : typeLabel)}</span>
            <strong>${escapeHtml(nodeTitle)}</strong>
            <p>${escapeHtml(nodeDetail)}</p>
          </article>
        `;
      }).join("")}
      <aside class="graph-detail-panel">
        <span>${escapeHtml(selectedNode.type === "ideal" ? "ideal" : selectedNode.type)}</span>
        <h3>${escapeHtml(selectedNode.label)}</h3>
        <p>${escapeHtml(selectedNode.detail)}</p>
        ${selectedNote ? `<p class="graph-note">${escapeHtml(selectedNote)}</p>` : ""}
        <div class="graph-detail-actions">
          ${
            selectedEntity.type === "goal"
              ? `<button class="secondary-action" type="button" data-toggle-goal-done="${selectedEntity.item?.id}">${selectedEntity.item?.done ? "Mark active" : "Mark complete"}</button>`
              : ""
          }
          ${
            selectedEntity.type === "goal" || selectedEntity.type === "task"
              ? `<button class="secondary-action" type="button" data-edit-node-note="${selectedNode.id}">${selectedNote ? "Edit note" : "Add note"}</button>`
              : ""
          }
        </div>
        <div class="graph-detail-stats">
          <b>${incoming}</b><small>feeds in</small>
          <b>${outgoing}</b><small>feeds out</small>
        </div>
      </aside>
    </section>
  `;
}

function ambitionKind() {
  const text = `${state.profile.ambition} ${state.profile.target}`.toLowerCase();
  const selected = state.profile.goalTypes || [];
  const pathwayKind = pathwayKindFromText(text);
  if (pathwayKind) return pathwayKind;
  if (selected.includes("aerospace")) return "aerospace";
  if (selected.includes("university")) return "university";
  if (selected.includes("travel") && (state.profile.constraints || []).includes("money")) return "budgetTravel";
  if (selected.includes("travel")) return "travel";
  if (selected.includes("creative")) return "creative";
  if (selected.includes("startup")) return "startup";
  if (selected.includes("health")) return "health";
  if (selected.includes("research")) return "research";
  if (selected.includes("career")) return "career";
  if (text.includes("moon") || text.includes("space") || text.includes("astronomy") || text.includes("nasa") || text.includes("aerospace")) return "aerospace";
  if (text.includes("harvard") || text.includes("college") || text.includes("university") || text.includes("ivy")) return "university";
  if ((text.includes("japan") || text.includes("tokyo") || text.includes("travel") || text.includes("ramen")) && (text.includes("money") || text.includes("budget") || text.includes("broke") || text.includes("cheap"))) return "budgetTravel";
  if (text.includes("japan") || text.includes("tokyo") || text.includes("travel") || text.includes("ramen")) return "travel";
  if (text.includes("game") || text.includes("portfolio")) return "creative";
  if (text.includes("startup") || text.includes("company")) return "startup";
  if (text.includes("health") || text.includes("fitness")) return "health";
  return "general";
}

function suggestedGoals() {
  const target = state.profile.target || "the target";
  const stage = state.profile.stage || "current stage";
  const kind = ambitionKind();
  const selected = [...new Set(state.profile.goalTypes || [])].filter((type) => goalTypeBlueprints[type]);
  const sets = {
    politics: [
      ["Civics and government literacy", `Understand how representation, elections, parliament, parties, and policy work in ${target}`],
      ["Community trust and service", "Build a record of useful local work before chasing titles"],
      ["Public communication", "Practice speeches, debate, media, writing, and clear policy explanations"],
      ["Campaign and office pathway", "Find volunteering, electorate office, youth parliament, local council, or party routes"]
    ],
    sport: [
      ["Training system", `Build a weekly training, recovery, and performance rhythm for ${target}`],
      ["Competition pathway", "Map teams, trials, competitions, ranking systems, leagues, or showcases"],
      ["Performance evidence", "Track results, video, coach feedback, stats, fitness tests, and improvement signals"],
      ["Support team", "Find coaches, teammates, physio/support, mentors, and academic balance"]
    ],
    university: [
      ["Academic readiness", `Grades, course rigor, and study systems for ${target}`],
      ["Testing and requirements", `Track SAT/ACT/English tests, prerequisites, and ${target} deadlines`],
      ["Activities and leadership", "Build a coherent extracurricular story with evidence"],
      ["Application materials", "Essays, recommendations, portfolio, interviews, and financial aid"]
    ],
    creative: [
      ["Portfolio proof", "Create visible work that shows taste, process, and execution"],
      ["Competition pipeline", "Use jams, festivals, briefs, or student challenges as deadlines"],
      ["Mentor feedback", "Get critique from people close to the field"],
      ["Opportunity applications", "Apply to internships, assistant roles, grants, or programs"]
    ],
    startup: [
      ["Problem validation", "Talk to users and prove the pain exists"],
      ["Prototype build", "Create a small working version"],
      ["Distribution learning", "Test channels, community, and positioning"],
      ["Funding or revenue path", "Map grants, competitions, customers, or investors"]
    ],
    health: [
      ["Baseline routine", "Sleep, meals, movement, and recovery rhythm"],
      ["Social sustainability", "Protect relationships while changing habits"],
      ["Progress tracking", "Track signals without becoming obsessive"],
      ["Support system", "Use doctors, friends, coaches, or accountability"]
    ],
    budgetTravel: [
      ["Trip budget runway", `Work out the real cost of ${target}: flights, food, transport, emergency buffer`],
      ["Income and savings plan", "Create a realistic weekly savings target and small income options"],
      ["Low-cost Japan itinerary", "Find ramen, hostels, transit passes, and free neighborhoods to explore"],
      ["Travel readiness", "Passport, visa rules, dates, language basics, and safety planning"]
    ],
    travel: [
      ["Destination plan", `Turn ${target} into dates, places, routes, and practical constraints`],
      ["Experience wishlist", "Prioritize what actually matters: food, neighborhoods, culture, people"],
      ["Logistics and documents", "Passport, visa, transport, accommodation, insurance"],
      ["Money plan", "Estimate costs and decide what to save each week"]
    ],
    aerospace: [
      ["Aerospace career map", `Turn ${target} into possible routes across science, engineering, design, data, and operations`],
      ["Technical foundation", "Build astronomy, physics, coding, engineering, or data literacy"],
      ["Project evidence", "Create a visible project: simulation, research note, club build, essay, or portfolio piece"],
      ["Programs and internships", "Find camps, observatories, labs, competitions, internships, scholarships, and clubs"]
    ],
    research: [
      ["Research question map", `Break ${target} into questions, methods, and reading areas`],
      ["Reading system", "Build a repeatable note-taking and paper review rhythm"],
      ["Mentor pipeline", "Find teachers, professors, labs, or communities to contact"],
      ["Output proof", "Turn learning into posters, essays, reports, code, or submissions"]
    ],
    career: [
      ["Skill evidence", `Build proof that fits ${target}: portfolio, resume bullets, projects, or references`],
      ["Opportunity pipeline", "Track internships, shadowing, programs, part-time work, or volunteering"],
      ["Network map", "Identify people, communities, and weak ties that can open doors"],
      ["Application rhythm", "Create a weekly system for outreach, applications, and follow-ups"]
    ],
    general: [
      ["Clarify the target", `Turn “${state.profile.ambition || "the ambition"}” into a measurable direction`],
      ["Build weekly rhythm", `Create a repeatable routine that fits ${stage}`],
      ["Find opportunities", "Identify competitions, programs, people, or deadlines"],
      ["Review and adapt", "Use diary reflections to adjust the plan"]
    ]
  };
  const explicitKind = pathwayKindFromText(profileText());
  if (explicitKind && sets[explicitKind]) return sets[explicitKind];
  if (selected.length > 1) {
    return selected.slice(0, 8).map((type) => {
      const [title, outcome] = goalTypeBlueprints[type];
      return [title, `${outcome} for ${target}`];
    });
  }
  return sets[kind] || sets.general;
}

function suggestedTodosForGoals(goals) {
  const kind = ambitionKind();
  const target = state.profile.target || "target program";
  const first = goals[0]?.id;
  const second = goals[1]?.id || first;
  const third = goals[2]?.id || first;
  const fourth = goals[3]?.id || first;
  const sets = {
    politics: [
      ["Read one explainer on how federal parliament works", "School", first],
      ["Find one local community issue to understand deeply", "Goal work", second],
      ["Draft a short speech on a policy you care about", "Goal work", third],
      ["Research youth parliament, council, campaign, or electorate office routes", "Admin", fourth]
    ],
    sport: [
      ["Write this week's training and recovery plan", "Health", first],
      ["Find the next trial, competition, or team deadline", "Admin", second],
      ["Ask a coach for one measurable improvement target", "Goal work", third],
      ["Update performance notes or highlight clips", "Goal work", fourth]
    ],
    university: [
      ["Review current grades and hardest classes", "School", first],
      [`List ${target} application requirements`, "Admin", second],
      ["Draft activities and leadership inventory", "Goal work", third],
      ["Write one essay idea from real experience", "Goal work", fourth]
    ],
    creative: [
      ["Outline one portfolio project", "Goal work", first],
      ["Find three competition deadlines", "Other", second],
      ["Ask one mentor for feedback", "Admin", third],
      ["Update application tracker", "Admin", fourth]
    ],
    startup: [
      ["Write five user interview questions", "Goal work", first],
      ["Sketch the smallest prototype", "Goal work", second],
      ["Post one problem statement for feedback", "Other", third],
      ["List funding or revenue options", "Admin", fourth]
    ],
    health: [
      ["Plan tomorrow's meals and movement", "Health", first],
      ["Block one recovery window", "Health", second],
      ["Log one useful progress signal", "Admin", third],
      ["Ask for one support commitment", "Family", fourth]
    ],
    budgetTravel: [
      ["Price flights and one cheap accommodation option", "Admin", first],
      ["Set a weekly savings number", "Work", second],
      ["Find five affordable ramen spots or food areas", "Other", third],
      ["Check passport and entry requirements", "Admin", fourth]
    ],
    travel: [
      ["Choose a rough travel month", "Admin", first],
      ["Make a wishlist of ramen shops and neighborhoods", "Other", second],
      ["Check passport and visa requirements", "Admin", third],
      ["Estimate daily food and transport costs", "Goal work", fourth]
    ],
    aerospace: [
      ["Choose one route: engineering, astronomy, data, operations, design, or policy", "Goal work", first],
      ["Watch one credible intro lecture and save notes", "School", second],
      ["Make one small aerospace or astronomy project idea", "Goal work", third],
      ["Find three clubs, camps, observatories, labs, or competitions", "Admin", fourth]
    ],
    research: [
      ["Write three possible research questions", "Goal work", first],
      ["Read and summarize one starter paper or article", "School", second],
      ["List five possible mentors or labs", "Admin", third],
      ["Create one page of output from what you learned", "Goal work", fourth]
    ],
    career: [
      ["List five skills the target requires", "Goal work", first],
      ["Find three internships or programs", "Admin", second],
      ["Message one person for advice", "Other", third],
      ["Update one resume or portfolio section", "Work", fourth]
    ],
    general: [
      ["Clarify one measurable target", "Goal work", first],
      ["Protect one study block", "School", second],
      ["Find one opportunity deadline", "Admin", third],
      ["Write a diary reflection", "Other", fourth]
    ]
  };
  return (sets[kind] || sets.general).map(([text, category, goalId], index) => ({ id: crypto.randomUUID(), text, category, dueDate: dateOffsetValue(index), goalId, done: false, note: "" }));
}

function suggestedOpportunitiesForGoals(goals) {
  const kind = ambitionKind();
  const first = goals[0]?.id;
  const second = goals[1]?.id || first;
  const third = goals[2]?.id || first;
  const target = state.profile.target || "target";
  const explicitKind = pathwayKindFromText(profileText());
  if (explicitKind === "politics") {
    return [
      ["Australian Parliament pathway research", first],
      ["Australian Electoral Commission candidate information", second],
      ["Youth parliament, local council, or campaign volunteering", third]
    ].map(([title, goalId]) => ({ id: crypto.randomUUID(), title, goalId }));
  }
  if (explicitKind === "sport") {
    return [
      ["Local club, team, or representative trials", first],
      ["Competition calendar and ranking requirements", second],
      ["Coach, sports scholarship, or athlete development program", third]
    ].map(([title, goalId]) => ({ id: crypto.randomUUID(), title, goalId }));
  }
  const selected = [...new Set(state.profile.goalTypes || [])].filter((type) => opportunityBlueprints[type]);
  if (selected.length) {
    const goalIdForType = (type, fallbackIndex) => {
      const blueprintTitle = goalTypeBlueprints[type]?.[0];
      return goals.find((goal) => goal.title === blueprintTitle)?.id || goals[fallbackIndex % goals.length]?.id || first;
    };
    return selected.flatMap((type, index) =>
      opportunityBlueprints[type].map((title) => ({
        id: crypto.randomUUID(),
        title,
        goalId: goalIdForType(type, index)
      }))
    ).slice(0, 48);
  }
  const sets = {
    politics: [
      ["Australian Parliament pathway research", first],
      ["Australian Electoral Commission candidate information", second],
      ["Youth parliament, local council, or campaign volunteering", third]
    ],
    sport: [
      ["Local club, team, or representative trials", first],
      ["Competition calendar and ranking requirements", second],
      ["Coach, sports scholarship, or athlete development program", third]
    ],
    university: [
      [`${target} admissions requirements`, first],
      ["Scholarship and financial aid deadlines", second],
      ["Leadership or research program shortlist", third]
    ],
    creative: [
      ["Student competition shortlist", first],
      ["Internship search route", second],
      ["Mentor or critique community", third]
    ],
    startup: [
      ["Student accelerator shortlist", first],
      ["Pitch competition deadlines", second],
      ["Potential user community", third]
    ],
    health: [
      ["Campus wellbeing support", first],
      ["Coach or accountability option", second],
      ["Medical or professional check-in", third]
    ],
    budgetTravel: [
      ["Japan budget travel guide", first],
      ["Part-time or freelance income option", second],
      ["Cheap ramen and transit research list", third]
    ],
    travel: [
      ["Japan itinerary examples", first],
      ["Accommodation comparison", second],
      ["Language exchange or local culture group", third]
    ],
    aerospace: [
      ["Aerospace internship board", first],
      ["Astronomy club or observatory", second],
      ["NASA/ESA student challenge", third]
    ],
    research: [
      [`Starter reading list for ${target}`, first],
      ["Teacher, professor, or lab contact list", second],
      ["Student research competition or journal", third]
    ],
    career: [
      [`Internship route for ${target}`, first],
      ["Scholarship, program, or volunteering shortlist", second],
      ["Portfolio/resume feedback source", third]
    ],
    general: [
      ["Relevant program shortlist", first],
      ["Competition or application deadline", second],
      ["Mentor or community lead", third]
    ]
  };
  return (sets[kind] || sets.general).map(([title, goalId]) => ({ id: crypto.randomUUID(), title, goalId }));
}

function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON returned");
  return JSON.parse(text.slice(start, end + 1));
}

async function generateOpenModelPlan() {
  const token = (state.settings.hfToken || "").trim();
  const model = (state.settings.hfModel || "Qwen/Qwen2.5-7B-Instruct").trim();
  if (!token) return null;

  const prompt = `
Create a life planning graph for this user. Do not use generic college/game/startup defaults unless they fit the text.
Account:
${JSON.stringify({ profile: state.profile, settings: { tone: state.settings.tone, review: state.settings.review } })}

Return only JSON:
{
  "target": "short target label",
  "goals": [{"title":"specific goal","outcome":"specific outcome"}],
  "todos": [{"text":"specific task","category":"Goal work|School|Family|Work|Health|Admin|Other","goalTitle":"matching goal title"}],
  "opportunities": [{"title":"specific opportunity or research route","goalTitle":"matching goal title"}]
}
Use 4 goals, 4 todos, and 3 opportunities.`;

  const response = await fetch("https://router.huggingface.co/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You are Vector, a planner that adapts to a user's saved account context and produces practical goal maps." },
        { role: "user", content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 1100
    })
  });

  if (!response.ok) throw new Error(await response.text());
  const payload = await response.json();
  return extractJson(payload.choices?.[0]?.message?.content || "");
}

function applyGeneratedPlan(plan) {
  if (!plan?.goals?.length) return false;
  state.profile.target = plan.target || state.profile.target;
  state.goals = plan.goals.slice(0, 6).map((goal) => ({
    id: crypto.randomUUID(),
    title: goal.title,
    outcome: goal.outcome || "Meaningful progress",
    done: false,
    note: ""
  }));
  const goalForTitle = (title) => state.goals.find((goal) => goal.title.toLowerCase() === String(title || "").toLowerCase()) || state.goals[0];
  state.todos = (plan.todos || []).slice(0, 8).map((todo, index) => ({
    id: crypto.randomUUID(),
    text: todo.text,
    category: todo.category || "Goal work",
    dueDate: todo.dueDate || dateOffsetValue(index),
    goalId: goalForTitle(todo.goalTitle).id,
    done: false,
    note: ""
  }));
  state.opportunities = (plan.opportunities || []).slice(0, 6).map((opportunity) => ({
    id: crypto.randomUUID(),
    title: opportunity.title,
    goalId: goalForTitle(opportunity.goalTitle).id
  }));
  state.schedule.forEach((block) => {
    block.goalId = state.goals[0]?.id;
  });
  state.focusSessions.forEach((session) => {
    session.goalId = state.goals[0]?.id;
  });
  state.nodePositions = {};
  state.customEdges = [];
  return true;
}

async function regeneratePlan({ replaceStaleDefaults = true } = {}) {
  try {
    const plan = await generateOpenModelPlan();
    if (plan && applyGeneratedPlan(plan)) return "open model";
  } catch (error) {
    // Fall back quietly; the local planner still needs to work offline.
  }
  applySuggestedGoals({ replaceStaleDefaults });
  return "local planner";
}

function renderSuggestions() {
  const existing = new Set(state.goals.map((goal) => goal.title.toLowerCase()));
  suggestionList.innerHTML = suggestedGoals()
    .map(([title, outcome]) => {
      const selected = existing.has(title.toLowerCase());
      return `
        <label class="suggestion-option ${selected ? "is-selected" : ""}">
          <input type="checkbox" data-suggestion-title="${escapeHtml(title)}" data-suggestion-outcome="${escapeHtml(outcome)}" ${selected ? "checked" : ""} />
          <span>
            <strong>${escapeHtml(title)}</strong>
            <em>${escapeHtml(outcome)}</em>
          </span>
        </label>
      `;
    })
    .join("");
}

function selectedValues(selector) {
  return [...document.querySelectorAll(`${selector}:checked`)].map((item) => item.value);
}

function syncChoiceControls() {
  document.querySelectorAll("[data-goal-type]").forEach((input) => {
    input.checked = (state.profile.goalTypes || []).includes(input.value);
  });
  document.querySelectorAll("[data-constraint]").forEach((input) => {
    input.checked = (state.profile.constraints || []).includes(input.value);
  });
}

function renderOpportunities() {
  opportunityList.innerHTML = state.opportunities
    .map((opportunity) => {
      const goal = goalById(opportunity.goalId);
      return `
        <article class="opportunity-card">
          <span>Lead</span>
          <strong>${escapeHtml(opportunity.title)}</strong>
          <em>${escapeHtml(goal.title)}</em>
          <div class="opportunity-actions">
            <button type="button" class="text-button" data-opportunity-to-todo="${opportunity.id}">Add to to-do</button>
            <button type="button" class="text-button" data-delete-opportunity="${opportunity.id}">Remove</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function pathwaySearchUrl(query) {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

const pathwayPresets = {
  politics: { target: "public leadership", kind: "politics" },
  "software-engineering": { target: "software engineering", kind: "software-engineering" },
  medicine: { target: "medicine", kind: "medicine" },
  sport: { target: "professional sports", kind: "sport" },
  creative: { target: "a creative career", kind: "creative" },
  research: { target: "academic research", kind: "research" },
  startup: { target: "startup founder", kind: "startup" },
  travel: { target: "international relocation", kind: "travel" }
};

function pathwayRoutesFor(kind, target, region, generic) {
  if (kind === "politics") {
    return [
      {
        title: "Elected office route",
        detail: "The formal electoral path toward public leadership.",
        steps: [
          ["Understand the system", `Research parliament, elections, parties, electorates, cabinet, and how candidates are selected in ${region}.`],
          ["Start local", "Track local council, school representative, youth parliament, electorate office, and community board opportunities."],
          ["Build voter trust", "Serve a visible local issue consistently before trying to hold a title."],
          ["Learn campaign mechanics", "Study canvassing, fundraising, field operations, policy platforms, preferences, and election law."]
        ]
      },
      {
        title: "Policy and law route",
        detail: "Build credibility through policy knowledge, research, legislation, and institutions.",
        steps: [
          ["Choose policy areas", "Pick two or three issues you care about and learn the evidence, stakeholders, costs, and tradeoffs."],
          ["Develop research proof", "Write briefings, essays, submissions, explainers, or debate cases that show serious policy thinking."],
          ["Find institutional exposure", "Look for internships in offices, think tanks, advocacy groups, law, public service, or policy programs."],
          ["Track qualification paths", "Compare politics, law, economics, international relations, communications, and public policy study routes."]
        ]
      },
      {
        title: "Community organizing route",
        detail: "Become useful to people before asking them to follow you.",
        steps: [
          ["Map communities", "Identify local groups, cultural communities, student groups, unions, clubs, charities, or campaigns connected to your values."],
          ["Do practical service", "Volunteer, organize events, solve a small local problem, and keep evidence of impact."],
          ["Build coalitions", "Practice listening, negotiation, conflict handling, and shared decision making."],
          ["Earn endorsements", "Create real relationships with mentors, organizers, teachers, local leaders, and community members."]
        ]
      },
      {
        title: "Public communication route",
        detail: "Train the media, speech, debate, writing, and trust-building side of leadership.",
        steps: [
          ["Practice speaking", "Join debate, Model UN, speeches, panels, student leadership, or community meetings."],
          ["Publish ideas", "Write short policy posts, op-eds, newsletters, scripts, or explainers with clear evidence."],
          ["Learn media literacy", "Study interviews, crisis communication, misinformation, framing, and public accountability."],
          ["Build a portfolio", "Collect speeches, writing samples, campaign materials, event photos, and testimonials."]
        ]
      },
      {
        title: "Party and campaign route",
        detail: "Learn how political movements actually recruit, organize, and win.",
        steps: [
          ["Compare parties and movements", "Study platforms, factions, candidate selection, membership rules, youth wings, and volunteering expectations."],
          ["Volunteer on campaigns", "Try door-knocking, phone banking, event support, social media, research, and voter outreach."],
          ["Find staff pathways", "Look for electorate office, ministerial office, campaign assistant, policy assistant, and organizer roles."],
          ["Build reputation", "Become reliable, ethical, prepared, and useful inside real political teams."]
        ]
      }
    ];
  }

  const routes = {
    creative: [
      ["Choose a medium", "Decide whether the current push is film, games, writing, design, art, music, or a mixed portfolio."],
      ["Make finished work", "Build small complete projects with a clear brief, process notes, and a visible final result."],
      ["Use external deadlines", "Find festivals, jams, competitions, open calls, student publications, or portfolio reviews."],
      ["Build collaborators", "Meet peers, mentors, editors, producers, developers, artists, or critique groups close to the work."]
    ],
    medicine: [
      ["Map prerequisites", "Research required subjects, admissions tests, clinical exposure, and university or graduate entry routes."],
      ["Build care exposure", "Find volunteering, shadowing, first aid, hospital/community roles, or health-related service."],
      ["Strengthen science evidence", "Prioritize biology, chemistry, research literacy, and disciplined study systems."],
      ["Track admissions gates", "Create a timeline for applications, tests, interviews, references, and backup health careers."]
    ],
    sport: [
      ["Map the sport pathway", "Identify the relevant teams, leagues, trials, competitions, age pathways, selection rules, and performance standards."],
      ["Build training evidence", "Track training, match results, fitness tests, video, coach feedback, injury history, and improvement over time."],
      ["Balance support and recovery", "Plan recovery, nutrition, school/workload, strength, mindset, and medical or physio support."],
      ["Find opportunity routes", "Search clubs, academy programs, scholarships, showcases, competitions, coaching roles, or sports science pathways."]
    ],
    "software-engineering": [
      ["Learn fundamentals", "Build programming, data structures, debugging, and version control habits."],
      ["Create proof", "Ship projects, contribute to open source, and publish a technical portfolio."],
      ["Find experience", "Search internships, hackathons, student developer roles, and technical communities."],
      ["Prepare interviews", "Practice algorithms, system thinking, behavioral stories, and code walkthroughs."]
    ],
    research: [
      ["Pick a question area", "Choose a narrow research area and start a reading list around real questions, methods, and debates."],
      ["Build method skills", "Learn the statistics, writing, coding, lab, archive, or fieldwork skills the area expects."],
      ["Find mentors", "Look for teachers, supervisors, labs, summer programs, journals, conferences, or student research groups."],
      ["Create research output", "Turn reading into abstracts, posters, essays, code, literature reviews, or submissions."]
    ],
    startup: [
      ["Define the problem", "Interview people, write the pain clearly, and avoid building before the problem is real."],
      ["Prototype tightly", "Make the smallest working version that proves the core value."],
      ["Find users", "Test channels, communities, partnerships, school programs, grants, and competitions."],
      ["Map money and risk", "Compare revenue, grants, savings, runway, legal setup, and time cost."]
    ],
    travel: [
      ["Choose the route", `Compare study, work, remote work, exchange, internship, visa, and savings paths for ${region}.`],
      ["Map requirements", "Track documents, eligibility, language, housing, health cover, budget, and deadlines."],
      ["Build portable proof", "Develop skills, portfolio, work history, references, or academic proof that travels well."],
      ["Create backup plans", "Plan cheaper timelines, alternate cities, remote options, and emergency savings."]
    ],
    general: [
      ["Map the role", generic[1]],
      ["Find entry routes", "Search internships, apprenticeships, student programs, volunteering, competitions, and junior roles."],
      ["Build proof", "Create projects, essays, portfolios, service records, or references that show real evidence."],
      ["Talk to people", "Find mentors, professionals, students, alumni, or communities close to the path."]
    ]
  };
  return [{
    title: generic[0] || "Career pathway",
    detail: `A grounded route for ${target}.`,
    steps: routes[kind] || routes.general
  }];
}

function buildPathwaySuggestion() {
  const preset = pathwayPresets[pathwayPreset.value] || pathwayPresets.career || pathwayPresets.politics;
  const target = preset.target;
  const region = pathwayRegion.value.trim() || "your region";
  const kind = preset.kind;
  const generic = goalTypeBlueprints[kind] || ["Career pathway", "Skills, proof, mentors, opportunities, and entry routes"];
  const pathways = pathwayRoutesFor(kind, target, region, generic);
  const steps = pathways.flatMap((pathway) => pathway.steps);
  const searches = [
    [`How to become ${target} ${region}`, pathwaySearchUrl(`how to become ${target} ${region}`)],
    [`${target} multiple career pathways ${region}`, pathwaySearchUrl(`${target} multiple career pathways ${region}`)],
    [`${target} internship volunteering youth program ${region}`, pathwaySearchUrl(`${target} internship volunteering youth program ${region}`)],
    [`official requirements ${target} ${region}`, pathwaySearchUrl(`official requirements ${target} ${region}`)]
  ];
  if (kind === "politics") {
    searches.push(
      [`youth parliament local council campaign volunteering ${region}`, pathwaySearchUrl(`youth parliament local council campaign volunteering ${region}`)],
      [`public policy law political internships students ${region}`, pathwaySearchUrl(`public policy law political internships students ${region}`)]
    );
  }
  return { kind, target, region, pathways, steps, searches };
}

function renderPathwayResearch() {
  if (!pathwayPreset.value) {
    const inferredKind = pathwayKindFromText(`${state.profile.target} ${state.profile.ambition}`) || ambitionKind();
    pathwayPreset.value = pathwayPresets[inferredKind] ? inferredKind : "politics";
  }
  if (!pathwayRegion.value) pathwayRegion.value = state.profile.ambition?.toLowerCase().includes("australia") ? "Australia" : "";
  const suggestion = buildPathwaySuggestion();
  pathwayResults.innerHTML = `
    <div class="pathway-route-stack">
      ${suggestion.pathways.map((pathway) => `
        <article class="pathway-route">
          <span>${escapeHtml(suggestion.kind.replaceAll("-", " "))}</span>
          <h3>${escapeHtml(pathway.title)}</h3>
          <p>${escapeHtml(pathway.detail)}</p>
          <ol>
            ${pathway.steps.map(([title, detail]) => `<li><strong>${escapeHtml(title)}</strong><p>${escapeHtml(detail)}</p></li>`).join("")}
          </ol>
        </article>
      `).join("")}
    </div>
    <article class="pathway-links">
      <span>Research links</span>
      ${suggestion.searches.map(([label, url]) => `<a href="${url}" target="_blank" rel="noreferrer">${escapeHtml(label)}</a>`).join("")}
    </article>
  `;
}

function renderDiary() {
  diaryList.innerHTML = state.diary
    .map((entry) => `
      <article class="diary-entry">
        <time>${escapeHtml(entry.date)}</time>
        <small>${escapeHtml(entry.context || state.profile.ambition || "Vector reflection")}</small>
        <p>${escapeHtml(entry.text)}</p>
        <button type="button" class="text-button" data-delete-diary="${entry.id}">Remove</button>
      </article>
    `)
    .join("");
}

function renderAll() {
  renderShell();
  renderProfile();
  renderFocusBackground();
  renderDashboard();
  renderGoalOptions();
  renderSuggestions();
  renderTodos();
  renderSchedule();
  renderPomodoro();
  renderGoals();
  renderOpportunities();
  renderPathwayResearch();
  renderDiary();
}

pageButtons.forEach((button) => {
  button.addEventListener("click", () => setPage(button.dataset.page));
});

startVector.addEventListener("click", () => {
  showAuthScreen();
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const submitButton = authForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    const label = authEmail.value.trim();
    const userId = normalizeUserId(label);
    const password = authPassword.value;
    if (!userId || !password) {
      window.alert("Please enter both a username and password.");
      return;
    }

    const users = loadUsers();
    const hash = passwordHash(userId, password);
    if (users[userId] && users[userId].passwordHash !== hash) {
      window.alert("That password does not match this user.");
      authPassword.focus();
      return;
    }

    if (!users[userId]) {
      users[userId] = {
        label,
        passwordHash: hash,
        createdAt: new Date().toISOString()
      };
      saveUsers(users);
    } else if (users[userId].label !== label) {
      users[userId].label = users[userId].label || label;
      saveUsers(users);
    }

    state = stateForUser(userId, users[userId].label || label);
    localStorage.setItem(currentUserKey, userId);
    authPassword.value = "";
    normalizeState();
    saveState();
    renderShell();
    if (state.auth.setupComplete) {
      renderAll();
      setPage("dashboard");
    } else {
      syncSetupFields();
      setSetupStep(0);
    }
  } finally {
    submitButton.disabled = false;
  }
});

signOut.addEventListener("click", () => {
  saveState();
  localStorage.removeItem(currentUserKey);
  state = signedOutState();
  normalizeState();
  renderAll();
  authPassword.value = "";
  setPage("dashboard");
});

function syncSetupFields() {
  setupName.value = state.profile.name || "";
  setupAmbition.value = state.profile.ambition || "";
  setupTarget.value = state.profile.target || "";
  setupStage.value = state.profile.stage || "high school";
  setupTime.value = state.profile.time || "6-10 hours/week";
  setupPressure.value = state.profile.pressure || "medium";
  setupHorizon.value = state.profile.horizon || "3 years";
  syncChoiceControls();
}

function setSetupStep(step) {
  onboardingStep = Math.max(0, Math.min(2, step));
  setupSteps.forEach((item, index) => item.classList.toggle("is-active", index === onboardingStep));
  setupDots.forEach((item, index) => item.classList.toggle("is-current", index === onboardingStep));
  setupBack.disabled = onboardingStep === 0;
  setupNext.textContent = onboardingStep === 2 ? "Enter Vector" : "Next";
}

async function finishSetup() {
  setupNext.disabled = true;
  try {
    state.profile = {
      name: setupName.value.trim() || "Student",
      ambition: setupAmbition.value.trim(),
      target: setupTarget.value.trim(),
      stage: setupStage.value,
      time: setupTime.value,
      pressure: setupPressure.value,
      horizon: setupHorizon.value,
      goalTypes: selectedValues("#setupScreen [data-goal-type]"),
      constraints: selectedValues("#setupScreen [data-constraint]")
    };
    if (!state.profile.goalTypes.length) state.profile.goalTypes = inferGoalTypes(state.profile);
    await regeneratePlan({ replaceStaleDefaults: true });
    state.auth.setupComplete = true;
    saveState();
    renderAll();
    setPage("dashboard");
  } catch (error) {
    window.alert("Vector could not finish setup. Please try again.");
  } finally {
    setupNext.disabled = false;
  }
}

setupBack.addEventListener("click", () => setSetupStep(onboardingStep - 1));
setupNext.addEventListener("click", () => {
  if (onboardingStep < 2) {
    setSetupStep(onboardingStep + 1);
  } else {
    finishSetup();
  }
});

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = profileForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    state.profile = {
      name: profileName.value.trim() || "Student",
      time: profileTime.value,
      ambition: profileAmbition.value.trim(),
      target: profileTarget.value.trim(),
      stage: profileStage.value,
      pressure: profilePressure.value,
      horizon: profileHorizon.value,
      goalTypes: selectedValues("#profileForm [data-goal-type]"),
      constraints: selectedValues("#profileForm [data-constraint]")
    };
    if (!state.profile.goalTypes.length) state.profile.goalTypes = inferGoalTypes(state.profile);
    await regeneratePlan({ replaceStaleDefaults: true });
    state.auth.setupComplete = true;
    saveState();
    renderAll();
    setPage("dashboard");
  } catch (error) {
    window.alert("Vector could not save your profile. Please try again.");
  } finally {
    submitButton.disabled = false;
  }
});

function applySuggestedGoals({ replaceStaleDefaults = false } = {}) {
  const suggestions = suggestedGoals().map(([title, outcome]) => ({ id: crypto.randomUUID(), title, outcome, done: false, note: "" }));
  const defaultTitles = new Set(defaultState.goals.map((goal) => goal.title));
  const allPlanningText = [
    ...state.goals.map((goal) => `${goal.title} ${goal.outcome}`),
    ...state.todos.map((todo) => todo.text),
    ...state.opportunities.map((opportunity) => opportunity.title)
  ].join(" ").toLowerCase();
  const kind = ambitionKind();
  const staleForKind =
    (kind === "university" && (allPlanningText.includes("game design") || allPlanningText.includes("japan relocation") || allPlanningText.includes("studio"))) ||
    ((kind === "travel" || kind === "budgetTravel") && (allPlanningText.includes("harvard") || allPlanningText.includes("academic readiness") || allPlanningText.includes("testing and requirements") || allPlanningText.includes("application materials"))) ||
    (kind === "creative" && (allPlanningText.includes("harvard") || allPlanningText.includes("trip budget") || allPlanningText.includes("passport"))) ||
    (kind === "health" && (allPlanningText.includes("harvard") || allPlanningText.includes("game design") || allPlanningText.includes("japan itinerary"))) ||
    (kind === "aerospace" && (allPlanningText.includes("japan") || allPlanningText.includes("harvard") || allPlanningText.includes("ramen") || allPlanningText.includes("game design") || allPlanningText.includes("space / moon"))) ||
    (kind === "research" && (allPlanningText.includes("japan") || allPlanningText.includes("ramen") || allPlanningText.includes("travel readiness"))) ||
    (kind === "career" && (allPlanningText.includes("ramen") || allPlanningText.includes("japan itinerary") || allPlanningText.includes("harvard")));
  const shouldReplace = replaceStaleDefaults || state.goals.some((goal) => defaultTitles.has(goal.title)) || staleForKind;
  if (shouldReplace) {
    const oldGoalIds = new Set(state.goals.map((goal) => goal.id));
    state.goals = suggestions;
    state.todos = suggestedTodosForGoals(state.goals);
    state.opportunities = suggestedOpportunitiesForGoals(state.goals);
    state.schedule.forEach((block, index) => {
      block.goalId = state.goals[index % state.goals.length]?.id;
    });
    state.focusSessions.forEach((session, index) => {
      session.goalId = state.goals[index % state.goals.length]?.id;
    });
    state.nodePositions = {};
    state.customEdges = [];
    return;
  }

  suggestions.forEach((suggestion) => {
    if (!state.goals.some((goal) => goal.title.toLowerCase() === suggestion.title.toLowerCase())) {
      state.goals.push(suggestion);
    }
  });
}

refreshSuggestions.addEventListener("click", async () => {
  await regeneratePlan({ replaceStaleDefaults: false });
  saveState();
  renderAll();
});

if (regenerateDashboard) {
  regenerateDashboard.addEventListener("click", async () => {
    await regeneratePlan({ replaceStaleDefaults: true });
    saveState();
    renderAll();
  });
}

settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.settings = {
    review: settingsReview.value,
    defaultCategory: settingsCategory.value,
    tone: settingsTone.value,
    hfToken: settingsHfToken.value.trim(),
    hfModel: settingsHfModel.value.trim() || "Qwen/Qwen2.5-7B-Instruct",
    focusBackground: focusBackground.value,
    alarmVolume: Number(alarmVolume.value)
  };
  saveState();
  renderAll();
});

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoText.value.trim();
  if (!text) return;
  const todo = { id: crypto.randomUUID(), text, category: todoCategory.value, dueDate: todoDue?.value || todayValue(), goalId: todoGoal.value, done: false, note: "" };
  state.todos.unshift(todo);
  state.graphFilters = { ...defaultState.graphFilters, ...state.graphFilters, tasks: true };
  state.selectedGraphNode = `todo-${todo.id}`;
  todoText.value = "";
  todoCategory.value = state.settings.defaultCategory;
  if (todoDue) todoDue.value = todayValue();
  saveState();
  renderAll();
});

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = habitText.value.trim();
  if (!text) return;
  state.habits.unshift({
    id: crypto.randomUUID(),
    text,
    goalId: habitGoal.value,
    streak: 0,
    lastDoneDate: "",
    dates: []
  });
  habitText.value = "";
  saveState();
  renderAll();
});

scheduleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = scheduleTitle.value.trim();
  if (!title) return;
  const blockData = {
    date: scheduleDate.value || todayValue(),
    start: scheduleStart.value || "09:00",
    end: scheduleEnd.value || "09:30",
    title,
    category: scheduleCategory.value,
    goalId: scheduleGoal.value
  };
  const existingBlock = state.schedule.find((block) => block.id === editingScheduleId);
  if (existingBlock) {
    Object.assign(existingBlock, blockData);
    state.selectedGraphNode = `schedule-${existingBlock.id}`;
  } else {
    const block = { id: crypto.randomUUID(), ...blockData };
    state.schedule.push(block);
    state.selectedGraphNode = `schedule-${block.id}`;
  }
  state.graphFilters = { ...defaultState.graphFilters, ...state.graphFilters, schedule: true };
  editingScheduleId = "";
  scheduleTitle.value = "";
  scheduleCategory.value = state.settings.defaultCategory;
  saveState();
  renderAll();
  setPage("schedule");
});

scheduleDate.addEventListener("change", () => renderSchedule());

pomodoroSource.addEventListener("change", () => {
  applyPomodoroSource(pomodoroSource.value);
});

studyModeSource.addEventListener("change", () => {
  applyPomodoroSource(studyModeSource.value);
});

pomodoroMinutes.addEventListener("change", () => {
  if (!pomodoroTimer && pomodoroMode === "focus") resetPomodoroTimer();
  else renderPomodoro();
});

pomodoroBreak.addEventListener("change", () => {
  if (!pomodoroTimer && pomodoroMode !== "focus") resetPomodoroTimer();
  else renderPomodoro();
});

pomodoroCycles.addEventListener("change", () => {
  if (!pomodoroTimer) renderPomodoro();
});

studyModeMinutes.addEventListener("input", () => {
  syncStudyModeNumber(studyModeMinutes, pomodoroMinutes, { resetWhenFocus: true });
});

studyModeBreak.addEventListener("input", () => {
  syncStudyModeNumber(studyModeBreak, pomodoroBreak);
});

studyModeCycles.addEventListener("input", () => {
  syncStudyModeNumber(studyModeCycles, pomodoroCycles);
});

function saveAlarmVolume(value) {
  state.settings.alarmVolume = Math.max(0, Math.min(100, Number(value || 0)));
  alarmVolume.value = state.settings.alarmVolume;
  studyModeVolume.value = state.settings.alarmVolume;
  saveState();
}

alarmVolume.addEventListener("input", () => saveAlarmVolume(alarmVolume.value));

studyModeVolume.addEventListener("input", () => saveAlarmVolume(studyModeVolume.value));

focusBackground.addEventListener("change", () => {
  state.settings.focusBackground = focusBackground.value;
  saveState();
  renderFocusBackground();
});

pomodoroStart.addEventListener("click", () => {
  if (pomodoroTimer) return;
  getAlarmAudioContext();
  if (pomodoroMode === "done" || pomodoroRemaining <= 0) resetPomodoroTimer();
  startPomodoroCountdown();
});

studyModeStart.addEventListener("click", () => pomodoroStart.click());

pomodoroPause.addEventListener("click", () => {
  if (pomodoroEndsAt) pomodoroRemaining = Math.max(0, Math.ceil((pomodoroEndsAt - Date.now()) / 1000));
  clearInterval(pomodoroTimer);
  pomodoroTimer = null;
  pomodoroEndsAt = 0;
  renderPomodoro();
});

studyModePause.addEventListener("click", () => pomodoroPause.click());

pomodoroReset.addEventListener("click", resetPomodoroTimer);

studyModeReset.addEventListener("click", () => pomodoroReset.click());

studyModeSizeToggle.addEventListener("click", () => {
  studyModeScreen.classList.toggle("is-minimized");
  renderPomodoro();
});

focusBackgroundChoices.addEventListener("click", (event) => {
  const backgroundId = event.target.dataset.focusBg;
  if (!backgroundId) return;
  state.settings.focusBackground = backgroundId;
  saveState();
  renderFocusBackground();
});

studyModeOpen.addEventListener("click", () => {
  studyModeScreen.classList.remove("is-hidden");
  renderPomodoro();
});

studyModeClose.addEventListener("click", () => {
  studyModeScreen.classList.add("is-hidden");
});

function logCompletedFocusSession({ returnToFocusPage = false } = {}) {
  if (!pomodoroCompletedFocusCount) return;
  const minutes = Math.max(1, Number(pomodoroMinutes.value || 25)) * pomodoroCompletedFocusCount;
  const source = pomodoroSourceItems().find((item) => item.value === pomodoroSource.value);
  state.focusSessions.unshift({
    id: crypto.randomUUID(),
    task: pomodoroTask.value.trim() || "Focus session",
    goalId: pomodoroGoal.value,
    minutes,
    date: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
    sourceType: source?.type || "custom",
    sourceId: source?.sourceId || ""
  });
  pomodoroTask.value = "";
  pomodoroSource.value = "";
  resetPomodoroTimer();
  saveState();
  renderAll();
  if (returnToFocusPage) setPage("pomodoro");
}

pomodoroLog.addEventListener("click", () => {
  logCompletedFocusSession({ returnToFocusPage: true });
});

studyModeLog.addEventListener("click", () => {
  logCompletedFocusSession();
});

goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = goalTitle.value.trim();
  if (!title) return;
  state.goals.push({
    id: crypto.randomUUID(),
    title,
    outcome: goalOutcome.value.trim() || "Long-term progress",
    done: false,
    note: ""
  });
  goalTitle.value = "";
  goalOutcome.value = "";
  saveState();
  renderAll();
});

opportunityForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = opportunityTitle.value.trim();
  if (!title) return;
  state.opportunities.unshift({ id: crypto.randomUUID(), title, goalId: opportunityGoal.value });
  opportunityTitle.value = "";
  saveState();
  renderAll();
});

pathwaySearch.addEventListener("click", () => {
  renderPathwayResearch();
});

pathwayApply.addEventListener("click", () => {
  const suggestion = buildPathwaySuggestion();
  const routeGoals = suggestion.pathways.map((pathway) => ({
    id: crypto.randomUUID(),
    title: pathway.title,
    outcome: pathway.detail
  }));
  const stepGoals = suggestion.pathways.flatMap((pathway) =>
    pathway.steps.slice(0, 2).map(([title, detail]) => ({
      id: crypto.randomUUID(),
      title,
      outcome: detail
    }))
  );
  const newGoals = [...routeGoals, ...stepGoals].slice(0, 10).map((goal) => ({
    id: crypto.randomUUID(),
    title: goal.title,
    outcome: goal.outcome
  }));
  state.goals = newGoals;
  state.todos = suggestedTodosForGoals(state.goals);
  state.opportunities = suggestion.searches.map(([title], index) => ({
    id: crypto.randomUUID(),
    title,
    goalId: state.goals[index % state.goals.length].id
  }));
  state.nodePositions = {};
  state.customEdges = [];
  saveState();
  renderAll();
  setPage("goals");
});

diaryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = diaryText.value.trim();
  if (!text) return;
  state.diary.unshift({
    id: crypto.randomUUID(),
    text,
    context: state.profile.ambition,
    date: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" })
  });
  diaryText.value = "";
  saveState();
  renderAll();
});

resetWorkspace.addEventListener("click", () => {
  if (!confirm("Reset this local Vector workspace?")) return;
  const userId = normalizeUserId(state.auth.email);
  if (state.auth.signedIn && userId) {
    localStorage.removeItem(userStateKey(userId));
    const users = loadUsers();
    state = stateForUser(userId, users[userId]?.label || state.auth.email);
  } else {
    localStorage.removeItem(storageKey);
    state = signedOutState();
  }
  normalizeState();
  saveState();
  renderAll();
  if (state.auth.signedIn && !state.auth.setupComplete) {
    syncSetupFields();
    setSetupStep(0);
  } else {
    setPage("dashboard");
  }
});

document.addEventListener("click", (event) => {
  if (!event.isTrusted) return;
  const target = event.target.closest("button, .choice-grid label, input[type='checkbox']");
  if (!target || target.disabled || target.getAttribute("aria-disabled") === "true") return;
  playUiClickSound();
}, true);

document.addEventListener("click", (event) => {
  const selectedGraphNode = event.target.closest("[data-graph-node]");
  if (selectedGraphNode) {
    if (selectedGraphNode.classList.contains("is-dragging")) return;
    state.selectedGraphNode = selectedGraphNode.dataset.graphNode;
    saveState();
    renderAll();
    setPage("goals");
    return;
  }

  const addEdge = event.target.closest("[data-add-edge]");
  const resetGraph = event.target.closest("[data-reset-graph]");
  const fullscreenGraph = event.target.closest("[data-toggle-graph-fullscreen]");
  const goalDoneId = event.target.dataset.toggleGoalDone;
  const noteNodeId = event.target.dataset.editNodeNote;
  const edgeId = event.target.dataset.deleteEdge;
  if (fullscreenGraph) {
    document.querySelector("[data-page-panel='goals']")?.classList.toggle("is-graph-fullscreen");
    fullscreenGraph.textContent = document.querySelector("[data-page-panel='goals']")?.classList.contains("is-graph-fullscreen") ? "Exit full screen" : "Full screen";
    return;
  }
  if (goalDoneId) {
    const goal = state.goals.find((item) => item.id === goalDoneId);
    if (goal) {
      goal.done = !goal.done;
      saveState();
      renderAll();
      setPage("goals");
    }
    return;
  }
  if (noteNodeId) {
    const { type, item } = graphEntityForNode(noteNodeId);
    if (item && (type === "goal" || type === "task")) {
      const nextNote = window.prompt(type === "goal" ? "Goal note" : "Task note", item.note || "");
      if (nextNote !== null) {
        item.note = nextNote.trim();
        saveState();
        renderAll();
        setPage("goals");
      }
    }
    return;
  }
  if (addEdge) {
    const from = document.querySelector("#graphEdgeFrom")?.value;
    const to = document.querySelector("#graphEdgeTo")?.value;
    const label = document.querySelector("#graphEdgeLabel")?.value.trim() || "connects";
    if (from && to && from !== to) {
      state.customEdges.push({ id: crypto.randomUUID(), from, to, label });
      saveState();
      renderAll();
      setPage("goals");
    }
    return;
  }
  if (resetGraph) {
    state.nodePositions = {};
    saveState();
    renderAll();
    setPage("goals");
    return;
  }
  if (edgeId) {
    state.customEdges = state.customEdges.filter((edge) => edge.id !== edgeId);
    saveState();
    renderAll();
    setPage("goals");
    return;
  }

  const todoId = event.target.dataset.deleteTodo;
  const scheduleId = event.target.dataset.deleteSchedule;
  const editScheduleId = event.target.dataset.editSchedule;
  const focusId = event.target.dataset.deleteFocus;
  const editFocusId = event.target.dataset.editFocus;
  const goalId = event.target.dataset.deleteGoal;
  const opportunityId = event.target.dataset.deleteOpportunity;
  const opportunityTodoId = event.target.dataset.opportunityToTodo;
  const habitId = event.target.dataset.deleteHabit;
  const diaryId = event.target.dataset.deleteDiary;

  if (opportunityTodoId) {
    const opportunity = state.opportunities.find((item) => item.id === opportunityTodoId);
    if (opportunity) {
      state.todos.unshift({
        id: crypto.randomUUID(),
        text: opportunity.title,
        category: "Admin",
        dueDate: todayValue(),
        goalId: opportunity.goalId,
        done: false,
        note: ""
      });
      state.graphFilters = { ...defaultState.graphFilters, ...state.graphFilters, tasks: true };
      saveState();
      renderAll();
      setPage("todos");
    }
    return;
  }

  if (editScheduleId) {
    const block = state.schedule.find((item) => item.id === editScheduleId);
    if (block) {
      editingScheduleId = block.id;
      scheduleDate.value = block.date;
      scheduleStart.value = block.start;
      scheduleEnd.value = block.end;
      scheduleTitle.value = block.title;
      scheduleCategory.value = block.category;
      scheduleGoal.value = block.goalId;
      renderSchedule();
      setPage("schedule");
      scheduleTitle.focus();
    }
    return;
  }

  if (editFocusId) {
    const session = state.focusSessions.find((item) => item.id === editFocusId);
    if (session) {
      const nextTask = window.prompt("Focus session task", session.task || "Focus session");
      if (nextTask !== null) session.task = nextTask.trim() || "Focus session";
      const nextMinutes = window.prompt("Minutes logged", String(session.minutes || 25));
      if (nextMinutes !== null) session.minutes = Math.max(1, Math.min(720, Number(nextMinutes) || session.minutes || 25));
      saveState();
      renderAll();
      setPage("pomodoro");
    }
    return;
  }

  if (todoId) state.todos = state.todos.filter((todo) => todo.id !== todoId);
  if (habitId) state.habits = state.habits.filter((habit) => habit.id !== habitId);
  if (scheduleId) {
    state.schedule = state.schedule.filter((block) => block.id !== scheduleId);
    if (editingScheduleId === scheduleId) editingScheduleId = "";
  }
  if (focusId) state.focusSessions = state.focusSessions.filter((session) => session.id !== focusId);
  if (goalId && state.goals.length > 1) {
    state.goals = state.goals.filter((goal) => goal.id !== goalId);
    state.todos.forEach((todo) => {
      if (todo.goalId === goalId) todo.goalId = state.goals[0].id;
    });
    state.habits.forEach((habit) => {
      if (habit.goalId === goalId) habit.goalId = state.goals[0].id;
    });
    state.schedule.forEach((block) => {
      if (block.goalId === goalId) block.goalId = state.goals[0].id;
    });
    state.focusSessions.forEach((session) => {
      if (session.goalId === goalId) session.goalId = state.goals[0].id;
    });
    state.opportunities.forEach((opportunity) => {
      if (opportunity.goalId === goalId) opportunity.goalId = state.goals[0].id;
    });
  }
  if (opportunityId) state.opportunities = state.opportunities.filter((opportunity) => opportunity.id !== opportunityId);
  if (diaryId) state.diary = state.diary.filter((entry) => entry.id !== diaryId);

  if (todoId || habitId || scheduleId || focusId || goalId || opportunityId || diaryId) {
    saveState();
    renderAll();
  }
});

document.addEventListener("change", (event) => {
  const graphFilter = event.target.dataset.graphFilter;
  if (graphFilter) {
    state.graphFilters = { ...defaultState.graphFilters, ...state.graphFilters, [graphFilter]: event.target.checked };
    state.nodePositions = {};
    saveState();
    renderAll();
    setPage("goals");
    return;
  }
});

let activeGraphDrag = null;

document.addEventListener("pointerdown", (event) => {
  const node = event.target.closest("[data-graph-node]");
  if (!node) return;
  const canvas = node.closest("#graphCanvas");
  if (!canvas) return;
  event.preventDefault();
  node.setPointerCapture(event.pointerId);
  const id = node.dataset.graphNode;
  const start = state.nodePositions[id] || { x: node.offsetLeft, y: node.offsetTop };
  activeGraphDrag = {
    id,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    node,
    start
  };
  node.classList.add("is-dragging");
});

document.addEventListener("pointermove", (event) => {
  if (!activeGraphDrag || event.pointerId !== activeGraphDrag.pointerId) return;
  const x = Math.max(12, Math.min(860, activeGraphDrag.start.x + event.clientX - activeGraphDrag.startX));
  const y = Math.max(12, Math.min(820, activeGraphDrag.start.y + event.clientY - activeGraphDrag.startY));
  state.nodePositions[activeGraphDrag.id] = { x, y };
  activeGraphDrag.node.style.left = `${x}px`;
  activeGraphDrag.node.style.top = `${y}px`;
});

document.addEventListener("pointerup", (event) => {
  if (!activeGraphDrag || event.pointerId !== activeGraphDrag.pointerId) return;
  activeGraphDrag.node.classList.remove("is-dragging");
  activeGraphDrag = null;
  saveState();
  renderAll();
  setPage("goals");
});

document.addEventListener("change", (event) => {
  const suggestionTitle = event.target.dataset.suggestionTitle;
  if (suggestionTitle) {
    const suggestionOutcome = event.target.dataset.suggestionOutcome;
    if (event.target.checked) {
      if (!state.goals.some((goal) => goal.title.toLowerCase() === suggestionTitle.toLowerCase())) {
        state.goals.push({ id: crypto.randomUUID(), title: suggestionTitle, outcome: suggestionOutcome });
      }
    } else {
      const removed = state.goals.find((goal) => goal.title.toLowerCase() === suggestionTitle.toLowerCase());
      if (removed && state.goals.length > 1) {
        state.goals = state.goals.filter((goal) => goal.id !== removed.id);
        state.todos.forEach((todo) => {
          if (todo.goalId === removed.id) todo.goalId = state.goals[0].id;
        });
        state.schedule.forEach((block) => {
          if (block.goalId === removed.id) block.goalId = state.goals[0].id;
        });
        state.focusSessions.forEach((session) => {
          if (session.goalId === removed.id) session.goalId = state.goals[0].id;
        });
        state.opportunities.forEach((opportunity) => {
          if (opportunity.goalId === removed.id) opportunity.goalId = state.goals[0].id;
        });
      }
    }
    saveState();
    renderAll();
    return;
  }

  const todoId = event.target.dataset.todoCheck;
  const habitCheckId = event.target.dataset.habitCheck;
  if (habitCheckId) {
    const habit = state.habits.find((item) => item.id === habitCheckId);
    if (!habit) return;
    const today = todayValue();
    if (!Array.isArray(habit.dates)) habit.dates = [];
    if (event.target.checked) {
      if (!habit.dates.includes(today)) habit.dates.push(today);
    } else {
      habit.dates = habit.dates.filter((date) => date !== today);
    }
    habit.dates = [...new Set(habit.dates)].sort();
    habit.lastDoneDate = habit.dates[habit.dates.length - 1] || "";
    habit.streak = habitStreak(habit);
    saveState();
    renderAll();
    return;
  }
  if (!todoId) return;
  const todo = state.todos.find((item) => item.id === todoId);
  if (!todo) return;
  todo.done = event.target.checked;
  saveState();
  renderAll();
});

normalizeState();
saveState();
renderAll();
setPage(state.auth.signedIn ? "dashboard" : "dashboard");
