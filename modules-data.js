// OPERATION URBAN NEXUS - NAIROBI HEALTH PROTOCOL
// Complete modules and clues data for Nairobi Health Scientific Conference 2025
// 18 Questions across 6 modules (3 questions per module)
// Using ACTUAL conference booths (A01-A30) and approved posters

const MODULES_DATA = {
    module1: {
        id: 'module1',
        number: 1,
        name: 'Community Health Innovation Core',
        shortName: 'Community Health',
        description: 'CHVs, digital health, and primary care innovations',
        theme: 'Community Health Innovation',
        totalPoints: 550,
        completionBonus: 100,
        requiredClues: 2,
        questions: [
            {
                questionId: "m1q1",
                type: "dual-key",
                title: "The Digital Health Connectors",
                clue: `Empowering youth with health in mind,
A digital wallet of care you’ll find.
I work across Kenya and beyond the equator —
My name begins with “T,” and ends with “Africa.”
The FIRST KEY WORD speaks of solutions accessible everywhere.

I bloom where mothers bring life anew,
Guiding their care with a digital view.
From SMS to skilled midwife’s hand,
Find this flower across the land.
The SECOND KEY WORD describes systems that are wise and bright.
Using data and digital tools to get maternal care right.

Now find **Paper ID 150**: **'(CO.CO) Mobile Application'**
This app tracks community mobilizers across the nation.

**Question: What does the acronym CO.CO stand for according to this study?**`,
                booth1: "FIRST KEY WORD",
                booth2: "SECOND KEY WORD",
                codeWord1: "ACCESSIBLE",
                codeWord2: "DIGITAL",
                correctAnswer: "Community Connect",
                alternateAnswers: ["community connect", "CO.CO", "COCO"],
                posterReference: "Paper ID 150",
                points: 200,
                difficulty: "easy",
                maxAttempts: 3,
                hint: "Tiko Africa focuses on accessible SRHR services for girls. Jacaranda Health uses digital maternal health solutions. The app name is two words.",
                hintPenalty: 50
            },
            {
                questionId: "m1q2",
                type: "poster",
                title: "Pharmacy Family Planning Access",
                clue: `Where medicines meet reproductive choice so free,
Pharmacies expand access for young women, you see.
Search for **Paper ID 98**: **'Pharmacy-Based Family Planning Models'**
This research shows how pharmacies strengthen health system channels.

The study demonstrates expanding access beyond the conventional way,
Reaching adolescents and young women every day.

**Question: According to this poster, what is the family planning drug mentioned in the study?**`,
                correctAnswer: "DMPA-SC",
                alternateAnswers: [
                    "DMPA",
                    "DMPA-SC self-injection",
                    "timely access",
                    "client-centered services",
                    "reaching adolescents",
                    "access expansion"
                ],
                posterReference: "Paper ID 98",
                points: 150,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "Focus on how pharmacy models help reach more people, especially young women and adolescents.",
                hintPenalty: 40
            },
            {
                questionId: "m1q3",
                type: "hybrid",
                title: "Community Health Mobilization",
                clue: `From Kibera’s heart my light began,
Bringing hope and health to every man.
With clean water and care, I make change flow —
Find this shining hope where communities grow.
Get the KEY WORD here.

Then reference **Paper ID 150** about tracking mobilizers' reach,
The CO.CO application helps them serve and teach.

**Question: How many clients were referred to various service delivery channels?**`,
                booth1: "KEY WORD",
                codeWord1: "COMMUNITY",
                correctAnswer: "18194",
                alternateAnswers: [
                    "18,194",
                    "mobilizers",
                    "health mobilizers",
                    "community health mobilizers",
                    "CHVs"
                ],
                posterReference: "Paper ID 150",
                points: 200,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "SHOFCO works extensively in urban slums with community health programs. The poster discusses how many clients were reached and referred in 2024.",
                hintPenalty: 50
            }
        ]
    },

    module2: {
        id: 'module2',
        number: 2,
        name: 'Urban Financing Blueprint',
        shortName: 'Health Financing',
        description: 'County health budgets, insurance systems, and financing models',
        theme: 'Sustainable Health Financing',
        totalPoints: 550,
        completionBonus: 100,
        requiredClues: 2,
        questions: [
            {
                questionId: "m2q1",
                type: "dual-key",
                title: "The Health Insurance Transformation",
                clue: `I guard your dreams when storms appear,
Through saving, investing, and keeping you clear.
Strong as a king with a golden mane,
My name roars loudly in finance’s domain.
The FIRST KEY WORD describes coverage that's there when you need,
Protecting against illness with policies that succeed.

Then visit the business school where health economics they teach,
Training leaders in financing models within their reach.
The SECOND KEY WORD is about planning with wisdom and care,
Long-term thinking for health systems everywhere.

Now find **Paper ID 81**: **'Kenya's Enhanced Public Officers Medical Scheme'**
This research examines SHA's equity and UHC dream.

**Question: In what year did Kenya transition from NHIF to SHA according to this research?**`,
                booth1: "FIRST KEY WORD",
                booth2: "SECOND KEY WORD",
                codeWord1: "PROTECTION",
                codeWord2: "STRATEGIC",
                correctAnswer: "2024",
                alternateAnswers: ["twenty twenty-four", "twenty twenty four", "2024"],
                posterReference: "Paper ID 81",
                points: 200,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "ICEA Lion provides insurance protection. Strathmore teaches strategic business planning. The transition happened very recently.",
                hintPenalty: 50
            },
            {
                questionId: "m2q2",
                type: "poster",
                title: "Maternal Service Investment Returns",
                clue: `In Mathare North where mothers come to give birth,
Training and equipment show investment's worth.
Search for **Paper ID 67**: **'Impact of Trainings and Equipment on Maternal Service Delivery'**
In Ruaraka Sub-County, improvements you can see.

The study shows how targeted investments create change,
Building maternal care capacity across the range.

**Question: What level was Mathare North Hospital elevated to, necessitating improved maternal care capacity?**`,
                correctAnswer: "Level 4",
                alternateAnswers: ["4", "four", "level four", "level 4", "Level Four", "Level 4"],
                posterReference: "Paper ID 67",
                points: 150,
                difficulty: "easy",
                maxAttempts: 3,
                hint: "The hospital was upgraded to a higher level in 2023. It's a single digit number.",
                hintPenalty: 40
            },
            {
                questionId: "m2q3",
                type: "hybrid",
                title: "Partnership for Health Financing",
                clue: `Alone we’re strong, together we’re might,
Linking NGOs to shine the light.
A voice for health across the land,
Find this network that joins every hand. Get a KEY WORD from the booth.

Then examine how financing reforms affect equity's quest,
**Paper ID 81** shows SHA's strategic purchasing test.

**Question: According to this study, name one structured analytical framework used for the analysis**`,
                booth1: "KEY WORD",
                codeWord1: "PARTNERSHIP",
                correctAnswer: "SPARC",
                alternateAnswers: [
                    "RESYST",
                    "sparc",
                    "Sparc",
                    "resyst",
                    "Resyst",
                    "public officer benefits"
                ],
                posterReference: "Paper ID 81",
                points: 200,
                difficulty: "hard",
                maxAttempts: 3,
                hint: "HENNET coordinates partnerships among health NGOs. Methodology section:This assessment applies a structured analytical framework derived... .",
                hintPenalty: 50
            }
        ]
    },

    module3: {
        id: 'module3',
        number: 3,
        name: 'Workforce Capacity Matrix',
        shortName: 'Health Workforce',
        description: 'Training, mental health support, and workforce development',
        theme: 'Human Resources for Health',
        totalPoints: 550,
        completionBonus: 100,
        requiredClues: 2,
        questions: [
            {
                questionId: "m3q1",
                type: "dual-key",
                title: "HIV Care Workforce Specialization",
                clue: `In labs of learning, we search and strive,
For vaccines to keep hope alive.
From Nairobi’s halls, our mission grew —
Find the team where science rings true
The FIRST KEY WORD is about studies deep and true,
Clinical trials and research through and through.

We build up systems, train, and equip,
To make health stronger, not let it slip.
From oxygen plants to clinics’ reform,
Find this center driving the norm.
The SECOND KEY WORD speaks of building what teams need,
Skills and resources to help them succeed.

Find **Paper ID 122**: **'Viral Suppression Among Children with HIV'**
From Silanga Dispensary, success in children they achieve.

**Question: What percentage of children achieved viral suppression according to this study?**`,
                booth1: "FIRST KEY WORD",
                booth2: "SECOND KEY WORD",
                codeWord1: "RESEARCH",
                codeWord2: "CAPACITY",
                correctAnswer: "75",
                alternateAnswers: [
                    "75%",
                    "Seventy five",
                    "Seventy five percent","seventy five percent",
                    "seventy five"
                ],
                posterReference: "Paper ID 122",
                points: 200,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "KAVI conducts clinical research. CPHD builds health system capacity. The poster should state the specific percentage of children with suppressed viral loads.",
                hintPenalty: 50
            },
            {
                questionId: "m3q2",
                type: "poster",
                title: "Mental Health Integration in Adolescents",
                clue: `Where young people living with HIV face battles within,
Depression and anxiety - the struggle to begin.
Search for **Paper ID 48**: **'Depression and Anxiety Among Adolescents Living with HIV'**
In Embakasi West, at Umoja Health Centre they give.

Healthcare workers trained to recognize mental distress,
Supporting adolescents toward wellness and success.

**Question: According to this study, what age range of adolescents living with HIV was examined? (Please note: Poster is missing. Answer is 10-19)**`,
                correctAnswer: "10-19 years",
                alternateAnswers: ["10-19", "10 to 19", "ten to nineteen", "10-19 years", "adolescents 10-19"],
                posterReference: "Paper ID 48",
                points: 150,
                difficulty: "easy",
                maxAttempts: 3,
                hint: "The study focuses on adolescents. The age range is clearly stated in the poster title.",
                hintPenalty: 40
            },
            {
                questionId: "m3q3",
                type: "hybrid",
                title: "Research Training Excellence",
                clue: `We turn data to insight, and numbers to might,
Research for Africa, shining bright.
From cities to schools, our studies run deep —
Find this center where evidence keeps. Get a KEY WORD from the booth.

Then explore mental health among the most vulnerable here,
**Paper ID 136** shows refugee children's care so dear.

**Question: What age group of children does this mental health intervention target in urban refugee settings?**`,
                booth1: "KEY WORD",
                codeWord1: "KNOWLEDGE",
                correctAnswer: "0-3 years",
                alternateAnswers: ["0-3", "zero to three", "0 to 3", "under 3", "0-3 years", "ages 0-3"],
                posterReference: "Paper ID 136",
                points: 200,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "APHRC is a leading research institution. The intervention targets very young children in Kamukunji's refugee communities.",
                hintPenalty: 50
            }
        ]
    },

    module4: {
        id: 'module4',
        number: 4,
        name: 'Supply Chain Integrity Network',
        shortName: 'Supply Chain',
        description: 'Pharmaceutical quality, laboratory systems, and medical supplies',
        theme: 'Health Supply Chain Management',
        totalPoints: 550,
        completionBonus: 100,
        requiredClues: 2,
        questions: [
            {
                questionId: "m4q1",
                type: "dual-key",
                title: "Pharmaceutical Quality Assurance",
                clue: `In medicine and diagnostics I’m known worldwide,
My Swiss roots are a point of pride.
Where science meets trust, you’ll see my mark —
Seek the booth that sparks the spark.
The FIRST KEY WORD ensures standards are met with care,
Manufacturing that's world-class everywhere.

Detecting disease is the work I do,
With samples and science to guide the clue.
From microbes to medicine, I play my part —
Find the booth with a diagnostic heart.
The SECOND KEY WORD means results you can trust,
Precision in testing is truly a must.

Now find **Paper ID 56**: **'Usability of hydroxyurea for sickle cell disease patients in 
Low-resource settings –retrospective cohort study in 
Informal settlements of Nairobi, Kenya
'**

**Question: According to this study, what are VOC's in full?**`,
                booth1: "FIRST KEY WORD",
                booth2: "SECOND KEY WORD",
                codeWord1: "QUALITY",
                codeWord2: "RELIABLE",
                correctAnswer: "Vaso-occlusive crises",
                alternateAnswers: [
                    "vaso-occlusive crises",
                    "Vaso-Occlusive Crises",
                    "Vaso-occlusive Crises",
                    "patient safety",
                    "treatment failure",
                    "antimicrobial resistance"
                ],
                posterReference: "Paper ID 28",
                points: 200,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "Roche ensures pharmaceutical quality. BioMérieux provides reliable diagnostics.",
                hintPenalty: 50
            },
            {
                questionId: "m4q2",
                type: "poster",
                title: "Medicine Disposal and Resistance",
                clue: `
Look for **Paper ID 67**: **'Impact of trainings and equipment provision on maternal service delivery in mathare north hospital'**


**Question: What was the total population served by this hospital in 2023, according to this study?**`,
                correctAnswer: "51,484",
                alternateAnswers: [
                    "51484",
                    "51.484",
                    "antibiotic resistance",
                    "antimicrobial resistance",
                    "drug resistance"
                ],
                posterReference: "Paper ID 67",
                points: 150,
                difficulty: "easy",
                maxAttempts: 3,
                hint: "The poster gives a number starting with 51",
                hintPenalty: 40
            },
            {
                questionId: "m4q3",
                type: "dual-key",
                title: "Laboratory Excellence and Oxygen Supply",
                clue: `Where science and integrity meet as one,
In pathology work, we get it done.
A doctor’s vision built this name —
Seek the lab that earned its fame.
The FIRST KEY WORD describes testing that's exact,
Diagnostic precision as a matter of fact.

Invisible but vital, I help you breathe,
In hospitals’ halls, I take the lead.
Cylinders roll where care is due,
Find the booth that brings life to you.
The SECOND KEY WORD is about delivery without delay,
Getting oxygen to facilities along the way.

**Question: What technology does Hewatele Limited specialize in for producing medical oxygen on-site?**`,
                booth1: "FIRST KEY WORD",
                booth2: "SECOND KEY WORD",
                codeWord1: "ACCURATE",
                codeWord2: "EFFICIENT",
                correctAnswer: "PSA plants",
                alternateAnswers: [
                    "PSA",
                    "pressure swing adsorption",
                    "PSA plants",
                    "PSA technology",
                    "oxygen plants",
                    "on-site oxygen production"
                ],
                points: 200,
                difficulty: "hard",
                maxAttempts: 3,
                hint: "Dr. Kalebi Labs uses Total Lab Automation for accurate results. Hewatele produces oxygen using a 3-letter technology acronym.",
                hintPenalty: 50
            }
        ]
    },

    module5: {
        id: 'module5',
        number: 5,
        name: 'Climate-Resilient Health Protocols',
        shortName: 'Climate & Health',
        description: 'Heat exposure, environmental health, and climate adaptation',
        theme: 'Environmental and Climate Change',
        totalPoints: 550,
        completionBonus: 100,
        requiredClues: 2,
        questions: [
            {
                questionId: "m5q1",
                type: "dual-key",
                title: "Heat and Maternal Health Crisis",
                clue: `Helping mothers and babies thrive,
My medicines keep hope alive.
My name starts with “F” and sounds quite caring —
Find my booth — it’s F*****g.
The FIRST KEY WORD speaks of keeping mothers from harm,
Safety for mothers despite climate's alarm.

The SECOND KEY WORD (From the same booth) describes temperatures that rise,
Beyond what's bearable under Kenya's skies.

Find **Paper ID 15**: **'Heat Exposure & Maternal Health in Rural Kenya'**
HEARTH-Kenya responds to women's voices of concern.

**Question: According to this study, how do women describe their birthing facilities in terms of temperature?**`,
                booth1: "FIRST KEY WORD",
                booth2: "SECOND KEY WORD",
                codeWord1: "PROTECTION",
                codeWord2: "EXTREME",
                correctAnswer: "Unbearably hot",
                alternateAnswers: [
                    "unbearable heat",
                    "unbearably hot",
                    "too hot",
                    "excessive heat",
                    "extremely hot",
                    "very hot"
                ],
                posterReference: "Paper ID 15",
                points: 200,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "Ferring focuses on maternal health protection. APHRC researches extreme climate impacts. Women use strong language to describe the heat.",
                hintPenalty: 50
            },
            {
                questionId: "m5q2",
                type: "poster",
                title: "Postpartum Mental Health and Environment",
                clue: `Where new mothers face depression's weight,
Environmental and social factors determine their fate.
Search for **Paper ID 77**: **'Postpartum Depression in Nairobi and Zomba'**
Using CFIR framework to identify gaps in the quota.

Healthcare providers need training to recognize the signs,
Supporting mothers through these challenging times.

**Question: What framework does this study use to explore gaps in postpartum depression care?**`,
                correctAnswer: "CFIR",
                alternateAnswers: [
                    "cfir",
                    "CFIR",
                    "consolidated framework for implementation research",
                    "Consolidated Framework",
                    "implementation research framework"
                ],
                posterReference: "Paper ID 77",
                points: 150,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "The framework is abbreviated and is used for implementation research.",
                hintPenalty: 40
            },
            {
                questionId: "m5q3",
                type: "hybrid",
                title: "Humanitarian Health Resilience",
                clue: `When crisis strikes, we’re first to respond,
Helping communities grow strong and bond.
Our name says it plainly — you’ll discern,
The booth that starts with Concern.
The KEY WORD means health systems that adapt and withstand,
Strong enough to serve communities across the land.

Look for **Paper ID 142**: **'Strengthening Risk Communication via Community Engagement'**

**Question: What is the second recurrent disease outbreak listed in brackets, according to this study?**`,
                booth1: "KEY WORD",
                codeWord1: "RESILIENT",
                correctAnswer: "cholera%",
                alternateAnswers: ["Cholera", "4%", "4 percent", "four percent", "approximately 4%"],
                posterReference: "Paper ID 142",
                points: 200,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "Concern Worldwide builds resilient health systems. You will find it in the background.",
                hintPenalty: 50
            }
        ]
    },

    module6: {
        id: 'module6',
        number: 6,
        name: 'Partnership Ecosystem',
        shortName: 'Partnerships',
        description: 'Research collaborations, emergency systems, and community partnerships',
        theme: 'Partnerships and Collaborations',
        totalPoints: 550,
        completionBonus: 100,
        requiredClues: 2,
        questions: [
            {
                questionId: "m6q1",
                type: "dual-key",
                title: "TB Control Partnerships",
                clue: `Where science and partnership intertwine,
Data and discovery both align.
From Kilifi to Oxford, our work is renowned —
Find the booth where global ties are found.
The FIRST KEY WORD means working side by side,
Multiple partners with expertise as their guide.

By the great lake where discoveries flow,
We study the microbes the body may know.
In science and health, our vision is bright —
Find the booth where research meets light.
The SECOND KEY WORD is about finding disease early on,
Through testing and surveillance until cases are gone.

Look for **Paper ID 98**: **'Pharmacy-Based Family Planning Models:'**
 **Question: Who are the affiliates listed in this study?**`,
                booth1: "FIRST KEY WORD",
                booth2: "SECOND KEY WORD",
                codeWord1: "COLLABORATION",
                codeWord2: "SURVEILLANCE",
                correctAnswer: "inSupply Health",
                alternateAnswers: [
                    "InSupply Health",
                    "Insupply Health",
                    "insupply health",
                    "drug-resistant TB",
                    "resistant TB",
                    "MDR TB"
                ],
                posterReference: "Paper ID 98",
                points: 200,
                difficulty: "medium",
                maxAttempts: 3,
                hint: "KEMRI collaborates on infectious disease research. VIBRI conducts disease surveillance trials. One of the conference partners.",
                hintPenalty: 50
            },
            {
                questionId: "m6q2",
                type: "poster",
                title: "Community Engagement for Universal Coverage",
                clue: `Where risk communication and communities unite,
Partnerships drive health outcomes to new height.
Look for **Paper ID 142**: **'Strengthening Risk Communication via Community Engagement'**
In Nairobi City County, strategic partnerships are key to this stage.

RCCE increasingly recognized as foundation strong,
For health emergency response and UHC all along.

**Question: What does the acronym RCCE stand for according to this poster?**`,
                correctAnswer: "Risk Communication and Community Engagement",
                alternateAnswers: [
                    "risk communication and community engagement",
                    "Risk Communication & Community Engagement",
                    "risk communication & community engagement",
                    "RCCE"
                ],
                posterReference: "Paper ID 142",
                points: 150,
                difficulty: "easy",
                maxAttempts: 3,
                hint: "RCCE combines two critical concepts: communicating about risks and engaging with communities.",
                hintPenalty: 40
            },
            {
                questionId: "m6q3",
                type: "hybrid",
                title: "Emergency Response Coordination",
                clue: `When moments matter and seconds race,
I link responders to every place.
With tech and trust, I help lives through —
Find the booth that brings rescue to you.
The KEY WORD means acting quickly when seconds count,
Saving lives in emergencies of paramount amount.

Then examine emergency department patient flow,
**Paper ID 83** in Nairobi hospitals shows what we know.

**Question: What type of government hospitals (level) did this emergency department study examine in Nairobi City County?**`,
                booth1: "KEY WORD",
                codeWord1: "EMERGENCY",
                correctAnswer: "Level 5",
                alternateAnswers: ["5", "level 5", "five", "level five", "Level 5"],
                posterReference: "Paper ID 83",
                points: 200,
                difficulty: "easy",
                maxAttempts: 3,
                hint: "Rescue Co provides emergency response services. The study focuses on government hospitals of a specific level in Nairobi.",
                hintPenalty: 50
            }
        ]
    }
};

// Checkpoint system configuration
const CHECKPOINTS = {
    checkpoint1: {
        id: 'checkpoint1',
        location: 'A01 - Nairobi County Department of Health',
        requirement: 'Complete 4/6 questions correctly across Modules 1 & 2',
        verificationCode: 'NAIROBI-HEALTH',
        unlocksModule: 3,
        title: 'Checkpoint 1: Community & Finance Systems Verified'
    },
    checkpoint2: {
        id: 'checkpoint2',
        location: 'A01 - Nairobi County Department of Health',
        requirement: 'Complete 8/12 questions correctly across Modules 1-4',
        verificationCode: 'UHC-2025',
        unlocksModule: 5,
        title: 'Checkpoint 2: Workforce & Supply Chain Secured'
    },
    checkpoint3: {
        id: 'checkpoint3',
        location: 'A01 - Nairobi County Department of Health',
        requirement: 'Complete 12/18 questions correctly across all modules',
        ceremony: 'Protocol Restoration Ceremony + Awards Presentation',
        title: 'Final Checkpoint: Urban Nexus Protocol Complete'
    }
};

// Story and mission information
const STORY_INFO = {
    title: 'Operation Urban Nexus: The Nairobi Health Protocol',
    sponsor: 'Nairobi City County Department of Health & Universal Health Coverage Conference',
    backstory: `The Nairobi City County Department of Health has developed a revolutionary Urban Health Nexus Protocol—a comprehensive system integrating community health innovations, urban health financing models, healthcare workforce optimization, medical supply chain resilience, climate-adaptive health systems, and public-private health partnerships.

However, during the final review before citywide implementation, a systems breach has encrypted and scattered the protocol's six critical modules across the Universal Health Coverage Conference. The protocol must be reconstructed before the conference ends, or Nairobi's ambitious UHC goals remain at risk.`,
    mission: `You are now a Nairobi Health Intelligence Investigator. Your team must navigate the conference, decode clues hidden in research presentations, collaborate with partner organizations at their booths, and piece together the protocol to save Nairobi's health transformation.`,
    totalPoints: 3300,
    minimumToComplete: 2200,
    questionTypes: {
        dualKey: {
            count: 9,
            pointsEach: 200,
            description: 'Visit 2 different booths, collect 2 code words, answer research question'
        },
        posterHunt: {
            count: 6,
            pointsEach: 150,
            description: 'Analyze poster presentations to find answers'
        },
        hybrid: {
            count: 3,
            pointsEach: 200,
            description: 'Visit 1 booth for code word + analyze poster for answer'
        }
    }
};

// Export for use in the web application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MODULES_DATA, CHECKPOINTS, STORY_INFO };
} else {
    // Browser global
    window.MODULES_DATA = MODULES_DATA;
    window.CHECKPOINTS = CHECKPOINTS;
    window.STORY_INFO = STORY_INFO;
}