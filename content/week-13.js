/* Week 13 tutorials — attaches window.TUTORIALS[13] */
window.TUTORIALS = window.TUTORIALS || {};
window.TUTORIALS[13] = [
  {
    day: 85,
    objectives: [
      'Recreate real exam conditions: 100 minutes, no notes, no phone, one sitting',
      'Record an answer plus a confidence flag for every practice question',
      'Score results per exam domain and compute weighted weak spots',
      'Translate missed and guessed questions into Exam Tracker updates'
    ],
    sections: [
      {
        heading: 'Why full simulations matter',
        body: 'Practice assessments are not about the score — they are a measurement instrument. Twelve weeks of labs built skill; today you find out which of those skills survive under time pressure with no notes. The single most important rule: mark every question you guessed on, even when you got it right. A lucky guess hides a weak skill behind a correct answer, and your review sprint tomorrow is only as good as the honesty of today\'s data. Recreate the environment too, not just the clock: phone in another room, one screen, no music with lyrics, water on the desk, and no breaks beyond what the real exam allows. If you take the assessment curled up on the couch with coffee refills and interruptions, you are measuring a person who will not exist on exam day. Treat the next 100 minutes exactly like the real thing, because the goal is to make day 90 feel boring.',
        code: 'mkdir -p ~/ai-103-exam-prep && cd ~/ai-103-exam-prep\nprintf "q,domain,picked,confidence,result\\n" > assessment-1.csv',
        codeLang: 'bash'
      },
      {
        heading: 'Set up a 100-minute exam timer',
        body: 'Save this script as timer.py. It counts down 100 minutes and prints a warning at the 40-minute mark — roughly when you should be past question 20 of about 50. Run it in a terminal window you keep visible. Do not pause it for any reason short of a fire alarm; on the real exam the clock never stops, and learning to bank time on easy questions is itself a tested skill.',
        code: 'import time\n\ntotal = 100 * 60\nwarned = False\nremaining = total\nwhile remaining > 0:\n    mins, secs = divmod(remaining, 60)\n    if not warned and remaining <= 40 * 60:\n        print("*** 40 minutes left — you should be past question 30 ***")\n        warned = True\n    print(f"{mins:02d}:{secs:02d} remaining", end="\\r")\n    time.sleep(1)\n    remaining -= 1\nprint("\\nTIME. Pens down.")',
        codeLang: 'python',
        output: '*** 40 minutes left — you should be past question 30 ***\n00:00 remaining\nTIME. Pens down.'
      },
      {
        heading: 'Take the assessment',
        body: 'Open the free practice assessment linked from the AI-103 exam page on Microsoft Learn (Exam AI-103 page → "Take the free practice assessment"), or use the question bank you have been building. For each question, append one line to assessment-1.csv: question number, the domain id (plan, genai, vision, text, or extract), your answer, a confidence of sure, unsure, or guess, and the result — fill result in during scoring as correct or wrong. Budget about 2 minutes per question. If a question takes more than 3, pick your best answer, mark it guess, and move on — that is exactly the flag-and-return behavior you will use on the real exam. Two habits to practice deliberately today: read the final sentence of every question stem first when it is long, because that is where Microsoft hides the actual constraint ("minimize cost", "lowest administrative effort"); and never leave anything blank, since there is no penalty for wrong answers. A blank is a guaranteed zero; a guess is a 25% floor.',
        code: 'cat >> assessment-1.csv << "EOF"\n1,plan,B,sure,correct\n2,genai,C,guess,correct\n3,genai,A,unsure,wrong\n4,extract,D,sure,correct\nEOF',
        codeLang: 'bash'
      },
      {
        heading: 'Score by domain, not overall',
        body: 'An overall percentage lies to you. The generative AI and agentic domain is 30–35% of the exam while vision is 10–15%, so a wrong answer in genai costs you roughly three times what a wrong vision answer costs. Save score.py below and run it against your CSV. It prints per-domain accuracy and, crucially, accuracy excluding lucky guesses — your "true" score. The domain with the lowest true accuracy is tomorrow\'s sprint target.',
        code: 'import csv, collections\n\nstats = collections.defaultdict(lambda: [0, 0, 0])  # correct, guessed-correct, total\nwith open("assessment-1.csv") as f:\n    for row in csv.DictReader(f):\n        s = stats[row["domain"]]\n        s[2] += 1\n        if row["result"] == "correct":\n            s[0] += 1\n            if row["confidence"] == "guess":\n                s[1] += 1\nfor domain, (ok, lucky, total) in sorted(stats.items()):\n    raw = ok / total * 100\n    true = (ok - lucky) / total * 100\n    print(f"{domain:8s} raw {raw:5.1f}%  true {true:5.1f}%  ({ok}/{total})")',
        codeLang: 'python',
        output: 'plan     raw  75.0%  true  75.0%  (6/8)\ngenai    raw  71.4%  true  57.1%  (10/14)\nvision   raw  83.3%  true  83.3%  (5/6)\ntext     raw  80.0%  true  80.0%  (4/5)\nextract  raw  71.4%  true  71.4%  (5/7)'
      },
      {
        heading: 'Update the Exam Tracker',
        body: 'Open the Exam Tracker in the app and uncheck every skill attached to a question you missed or guessed on — even the guesses you got right. The tracker should now reflect what you can do cold under pressure, not what you once did in a lab with the docs open. This feels harsh the first time; you will watch hard-won checkmarks disappear. That is the point. A tracker that flatters you is a tracker that lies to you, and the only thing worse than a weak skill is a weak skill you believe is strong. In this run, genai at 57.1% true accuracy is the clear sprint target, and with a 30–35% exam weight it is also the highest-leverage domain you could fix. Write one line in your notes: "Sprint 1: genai — weakest true score, highest weight." Tomorrow you execute that line. Close the day by putting the CSV and your notes in one folder you can find again — you will compare against these numbers on day 87.',
      }
    ],
    pitfalls: [
      'Scoring only the overall percentage. A 75% overall can hide a 50% true score in the 30–35% genai domain — always score per domain and per confidence level.',
      'Not marking guesses because you answered correctly. Lucky guesses are the exact skills that will fail you on differently-worded real exam questions.',
      'Pausing the timer to look something up. Every lookup you allow in practice is a question you will get wrong on the real exam.'
    ],
    examTie: 'This day directly operationalizes the AI-103 study guide: the five domains you score against are the official skills-measured domains, and domain-weighted scoring mirrors how the real exam weights genai (30–35%) heaviest.',
    quiz: [
      {
        q: 'You answered a practice question correctly but it was a pure guess. What should you record?',
        choices: [
          'Correct — a right answer proves you know the skill',
          'Correct, but flagged as a guess so the skill still counts as weak',
          'Skip recording it since the outcome was fine',
          'Mark it wrong to punish yourself'
        ],
        answer: 1,
        explain: 'A lucky guess hides a weak skill behind a correct score. Flagging it keeps your true-accuracy metric honest and routes that skill into your review sprint.'
      },
      {
        q: 'Your practice scores: genai 65% (weight 30–35%), vision 60% (weight 10–15%). Which domain should tomorrow\'s sprint attack first?',
        choices: [
          'Vision, because its percentage is lower',
          'Genai, because its exam weight makes each missed point cost roughly three times more',
          'Whichever one you enjoy less',
          'Split the day exactly in half between both'
        ],
        answer: 1,
        explain: 'Sprint priority is weak score multiplied by domain weight. Genai is both weak and the heaviest-weighted domain, so fixing it moves your real exam score the most.'
      },
      {
        q: 'About how much time should you budget per question on a 100-minute, ~50-question assessment?',
        choices: ['30 seconds', '1 minute', 'About 2 minutes, flagging anything past 3', 'As long as each question needs'],
        answer: 2,
        explain: 'Two minutes per question leaves buffer for case studies and review. Past 3 minutes, pick your best answer, flag it, and move on — banking time is part of the skill.'
      },
      {
        q: 'Why is pausing the practice timer to check documentation a mistake?',
        choices: [
          'It wastes lab credit',
          'It inflates your practice score and trains a lookup habit you cannot use on the closed-book real exam',
          'Microsoft Learn pages time out',
          'It is not a mistake — thoroughness matters more than speed'
        ],
        answer: 1,
        explain: 'The practice assessment measures what you know cold. Every mid-exam lookup hides a gap that the real proctored exam will expose.'
      }
    ]
  },
  {
    day: 86,
    objectives: [
      'Write the correct reasoning for every missed and guessed question from assessment 1',
      'Redo the hands-on labs for your weakest domain from scratch',
      'Read that domain\'s study-guide skills line by line and map each to a lab action',
      'Re-check Exam Tracker skills only for topics you could teach to someone else'
    ],
    sections: [
      {
        heading: 'Review misses the right way',
        body: 'The wrong way to review is reading the correct answer and nodding. Nodding is recognition, and recognition is the brain\'s cheapest illusion — the answer looks obvious only because it is sitting in front of you. The right way is a three-step loop: first, cover the answer and re-attempt the question from memory; second, write one or two sentences explaining why the correct option is right and why your pick was wrong; third, name the underlying skill in study-guide language ("choose a retrieval and indexing method", not "the search question"). That third step matters more than it looks: the exam does not test questions, it tests skills, and questions are just sample points drawn from each skill. Fix the skill and you fix every question derived from it, including the differently-worded ones waiting on the real exam. If you cannot produce the reasoning, you have not reviewed the question — you have merely seen it twice.',
      },
      {
        heading: 'Build a review journal',
        body: 'Keep the journal machine-readable so you can re-query it later in the week. Save entries like the one below as review-log.json. Notice the structure: the skill is quoted verbatim from the study guide, the reasoning contrasts the right answer against your wrong one, and the fix names the concrete lab you will redo. Vague entries like "study agents more" are forbidden — every entry must end in an action you can complete in under two hours. Two more rules keep the journal honest. Write the entry immediately after re-attempting the question, while the confusion is still warm; an hour later you will remember the answer and forget the misunderstanding that produced your wrong one. And keep entries short — if your reasoning paragraph runs past four sentences, you have not yet found the crux. The crux is almost always one specific belief that was wrong, like "one agent with a routing prompt is equivalent to an orchestrator with workers." Name that belief and the fix writes itself.',
        code: '[\n  {\n    "question": 12,\n    "domain": "genai",\n    "skill": "Implement orchestrated multi-agent solutions",\n    "myAnswer": "Single agent with a routing prompt",\n    "correctAnswer": "Orchestrator agent with specialized worker agents",\n    "reasoning": "Routing in one prompt mixes roles and breaks tool scoping; separate agents get separate tool access and system prompts.",\n    "fix": "Redo the week 11 multi-agent lab without looking at my old code"\n  }\n]',
        codeLang: 'json'
      },
      {
        heading: 'Redo the labs, do not re-read them',
        body: 'Reading your old lab code gives you recognition, not recall — and the exam tests recall. Pick the lab days matching your weakest domain and redo the core exercise in a fresh directory with the old code closed. Verify your lab resource group is still alive first; if you deleted anything, redeploy only what the lab needs (a Foundry project on the free/S0 tier costs pennies for an afternoon). Check state, then work:',
        code: 'az group show --name rg-ai103-labs --output table\naz resource list --resource-group rg-ai103-labs --output table\nmkdir -p ~/ai-103-labs/redo && cd ~/ai-103-labs/redo',
        codeLang: 'bash',
        output: 'Name          Location    Status\n------------  ----------  ---------\nrg-ai103-labs eastus      Succeeded'
      },
      {
        heading: 'Line-by-line study guide pass',
        body: 'Open the AI-103 study guide and read your weak domain\'s section one skill at a time. For each skill line, answer out loud: "What Azure resource, SDK call, or portal blade implements this?" If the answer comes instantly, move on. If you hesitate, that line goes in the journal. This converts an abstract checklist into concrete associations — "monitor model performance, drift, safety events, and grounding quality" becomes "the Monitoring tab in Foundry plus the evaluation runs I did in week 10." Hesitation lines are tomorrow morning\'s first hour.',
      },
      {
        heading: 'The teach-back test for the tracker',
        body: 'Only re-check an Exam Tracker skill when you pass the teach-back test: explain the topic aloud in 60 seconds, including one real command or API call and one gotcha, without opening any notes. Actually say it out loud — silently rehearsing lets you skip over the exact joints where your understanding is loose, and speaking forces every step to connect. If you stall, the skill stays unchecked — and that is fine, because you have four more days. The teach-back test works because teaching is retrieval plus organization plus gap detection in one motion; it is nearly impossible to fake. End the day by re-running your score script logic mentally: your sprint worked if you can now explain every assessment-1 miss, not if you merely feel better. Feeling better is not a metric. Write tomorrow\'s opening line before you close the laptop: "Assessment 2, same rules, fresh questions."',
      }
    ],
    pitfalls: [
      'Re-reading old lab code instead of redoing it. Recognition feels like knowledge but evaporates under exam pressure; only from-scratch redo builds recall.',
      'Writing journal entries with no concrete fix. "Review agents" is not actionable; "redo the week 11 multi-agent lab from scratch" is.',
      'Re-checking tracker skills because you studied them today. The teach-back test is the gate — study time is not mastery.'
    ],
    examTie: 'This sprint targets the study guide\'s skill-line format directly: every journal entry quotes an official skill, which trains you to map exam questions back to the exact skill being measured.',
    quiz: [
      {
        q: 'What is the correct first step when reviewing a missed practice question?',
        choices: [
          'Read the correct answer and its explanation carefully',
          'Cover the answer and re-attempt the question from memory',
          'Copy the question into your notes verbatim',
          'Look up the topic in the Azure documentation'
        ],
        answer: 1,
        explain: 'Re-attempting from memory first exposes whether you can now retrieve the answer. Reading the explanation first produces recognition, which feels like learning but is not.'
      },
      {
        q: 'Why redo a lab in a fresh directory instead of reviewing the old code?',
        choices: [
          'Old code may contain bugs',
          'The fresh directory runs faster',
          'Reading old code trains recognition; rebuilding from scratch trains the recall the exam requires',
          'It uses fewer Azure credits'
        ],
        answer: 2,
        explain: 'The exam tests whether you can produce knowledge cold. Rebuilding without references is retrieval practice; rereading is passive review and mostly wasted time at this stage.'
      },
      {
        q: 'When should you re-check a skill in the Exam Tracker?',
        choices: [
          'As soon as you finish studying the topic that day',
          'When the topic appears in the study guide',
          'Only when you can teach it in 60 seconds with a real command and a gotcha, notes closed',
          'When you answered one related practice question correctly'
        ],
        answer: 2,
        explain: 'The teach-back test is the mastery gate. One lucky correct answer or a day of study does not prove you can retrieve and apply the skill under pressure.'
      },
      {
        q: 'A good review-journal entry must always end with…',
        choices: [
          'A link to Microsoft Learn',
          'A concrete action completable in under two hours, like redoing a specific lab',
          'A rating of how the question made you feel',
          'The full text of the correct answer'
        ],
        answer: 1,
        explain: 'Entries without a concrete fix action never get executed. "Redo the week 11 multi-agent lab without my old code" is actionable; "study agents more" is not.'
      }
    ]
  },
  {
    day: 87,
    objectives: [
      'Take a second full timed practice assessment under identical conditions',
      'Compute per-domain score movement between assessments 1 and 2',
      'Distinguish real improvement from question-bank memorization',
      'Produce a smallest-first shaky-topic list for the final sprint'
    ],
    sections: [
      {
        heading: 'Same rules, second measurement',
        body: 'Assessment 2 uses the exact protocol from day 85: 100 minutes, timer.py running, no notes, every guess flagged, phone in another room. One addition — use questions you have not seen before, or a fresh mix, because reusing the identical set measures memorization of answers rather than improvement of skills. If your only source is the Microsoft Learn practice assessment, combine it with the exam-bank questions in this app and any skipped items from assessment 1 so the overlap stays under a third. Target 80% or higher overall with no domain below 75%. The balanced-floor requirement matters: the real exam draws from all five domains, and a single weak one can sink you even with a strong average. Expect this run to feel harder than assessment 1 even though you know more — you are now answering against fresh wording, which is precisely the muscle the real exam tests.',
        code: 'cd ~/ai-103-exam-prep\nprintf "q,domain,picked,confidence\\n" > assessment-2.csv\npython3 timer.py',
        codeLang: 'bash'
      },
      {
        heading: 'Compare the two assessments',
        body: 'Save both assessments\' per-domain percentages as small JSON files, then run compare.py below. It prints the delta per domain and flags whether you hit the dual target: 80% overall and a 75% floor. Run it after scoring assessment 2 the same way you scored the first — raw and true accuracy side by side. Read the output like an engineer, not like a report card: the delta column tells you whether yesterday\'s sprint worked, and the floor column tells you whether any domain is still a live threat. In the sample run, genai climbed 21.5 points — the sprint worked — while text and vision stayed flat, which is expected since you did not touch them. Flat is fine when flat is already above the floor; flat below the floor is tomorrow\'s emergency.',
        code: 'import json\n\na1 = json.load(open("scores-1.json"))  # {"plan": 75.0, "genai": 57.1, ...}\na2 = json.load(open("scores-2.json"))\nfor domain in sorted(a1):\n    delta = a2[domain] - a1[domain]\n    arrow = "UP" if delta > 0 else ("DOWN" if delta < 0 else "FLAT")\n    print(f"{domain:8s} {a1[domain]:5.1f}% -> {a2[domain]:5.1f}%  {arrow} {abs(delta):4.1f}")\noverall = sum(a2.values()) / len(a2)\nfloor = min(a2.values())\nprint(f"overall {overall:.1f}%  floor {floor:.1f}%")\nprint("TARGET MET" if overall >= 80 and floor >= 75 else "TARGET MISSED")',
        codeLang: 'python',
        output: 'extract   71.4% ->  85.7%  UP  14.3\ngenai     57.1% ->  78.6%  UP  21.5\nplan      75.0% ->  87.5%  UP  12.5\ntext      80.0% ->  80.0%  FLAT  0.0\nvision    83.3% ->  83.3%  FLAT  0.0\noverall 81.4%  floor 78.6%\nTARGET MET'
      },
      {
        heading: 'Beware memorization masquerading as progress',
        body: 'If your score jumped but you recognized most questions, discount the improvement — the real exam will use different wording, different scenarios, and different distractors. The honest test: for every question you got right on both attempts, could you explain why each wrong option is wrong? If yes, the gain is real. If you just remembered "the answer is C", treat that question as unmeasured. This is why the confidence flag still matters on assessment 2 — a guess-turned-sure answer is real learning; a repeated guess is a coin flip. Watch for a subtler failure mode too: a domain score that went down. A drop usually means assessment 1\'s questions in that domain happened to hit your strong sub-topics and assessment 2\'s hit your weak ones — the skill was never uniform. Do not panic and do not rationalize; a downward delta is the most useful signal you can get this late, because it points at a sub-topic you did not know was weak. Add it to the journal, not to your anxiety.',
      },
      {
        heading: 'Build the shaky list',
        body: 'Write down every topic that still feels shaky, then order the list smallest-first — the topic you can fully close in 30 minutes goes before the one needing a half-day lab redo. Smallest-first is not procrastination; with two study days left, closing five small gaps is worth more than half-closing one big one, and each closed item is exam points banked. An unclosed big item, by contrast, pays nothing: half-understanding a multi-agent orchestration lab still loses the orchestration question. Attach a time estimate to every line and be honest about what "closed" means — for a concept gap, closed means you can teach it back; for a hands-on gap, closed means you ran the thing once more yourself. Save the list as shaky.txt, one topic per line. Tomorrow you execute it top to bottom and only reach the bottom if time allows — which is exactly why the biggest item sits at the bottom.',
        code: 'cat > shaky.txt << "EOF"\nContent Understanding analyzer schema for video (30m)\nSemantic ranker vs vector search ranking differences (45m)\nAgent approval workflow configuration in Foundry (60m)\nSpeech translation vs speech-to-text + Translator pipeline (45m)\nFull RAG ingestion lab redo (3h, only if everything else closes)\nEOF',
        codeLang: 'bash'
      }
    ],
    pitfalls: [
      'Reusing the same question set and mistaking answer memorization for skill improvement. Always verify gains by explaining why wrong options are wrong.',
      'Chasing a higher overall score while ignoring a domain stuck below the 75% floor — the real exam samples every domain.',
      'Ordering the shaky list biggest-first. With limited days left, unclosed big items yield zero points; closed small items yield real ones.'
    ],
    examTie: 'Hitting 80% with a balanced domain floor is the standard readiness signal for AI-103; the per-domain comparison mirrors the score report Microsoft gives you, which breaks results down by these same five domains.',
    quiz: [
      {
        q: 'Your assessment 2 overall is 82% but vision is 68%. How should you read this?',
        choices: [
          'Passed — 82% exceeds the 80% target',
          'Target missed — the balanced floor of 75% per domain matters as much as the overall score',
          'Ignore vision; its 10–15% weight is too small to matter',
          'Retake assessment 1 instead'
        ],
        answer: 1,
        explain: 'The real exam draws from all five domains. A sub-75% domain is a live weakness regardless of the average, and even a 10–15% domain contributes enough questions to swing a pass/fail.'
      },
      {
        q: 'Your genai score jumped 20 points but you recognized most questions from assessment 1. What is the honest interpretation?',
        choices: [
          'Genai is now a strength; move on',
          'The gain may be answer memorization; verify by explaining why each wrong option is wrong',
          'Assessment 1 was simply too hard',
          'Take the same assessment a third time to confirm'
        ],
        answer: 1,
        explain: 'Repeated question sets measure memory of answers, not skill. Being able to explain why distractors are wrong is the test that separates real improvement from recognition.'
      },
      {
        q: 'Why order the final shaky list smallest-first?',
        choices: [
          'Small topics are more likely to appear on the exam',
          'Big topics are never on the exam',
          'With two study days left, fully closing several small gaps banks more points than half-closing one large gap',
          'It keeps the list alphabetically tidy'
        ],
        answer: 2,
        explain: 'A half-finished deep dive yields no exam points, while each fully closed small topic does. Smallest-first maximizes closed gaps per remaining hour.'
      },
      {
        q: 'A question you answered correctly on both assessments was marked "guess" both times. How do you count it?',
        choices: [
          'Mastered — two correct answers prove it',
          'Unmeasured — repeated guessing is a coin flip, so the skill stays on the shaky list',
          'Skip it entirely',
          'Count it as half a point'
        ],
        answer: 1,
        explain: 'Two lucky guesses in a row happen 25% of the time by chance. Confidence, not outcome, tells you whether the skill improved — a guess-turned-sure is real, guess-stayed-guess is not.'
      }
    ]
  },
  {
    day: 88,
    objectives: [
      'Close shaky-list topics hands-on in smallest-first order',
      'Complete the official exam sandbox to learn the interface and question types',
      'Schedule Exam AI-103 for day 90 through the official exam page',
      'Pass the online-proctoring system check and verify ID and workspace'
    ],
    sections: [
      {
        heading: 'Execute the shaky list top to bottom',
        body: 'Work shaky.txt in order, smallest first, and timebox each item to its estimate — if the 30-minute Content Understanding item blows past 45 minutes, write down exactly what is unclear, park it, and move to the next item. Timeboxing feels wrong in the moment; the item is almost cracked and another 20 minutes will surely do it. Sometimes that is true, but the expected value math is brutal this late: 20 unbudgeted minutes on item one is item five never attempted. Every fix is hands-on: for an analyzer schema question, run the analyzer against a real file in your lab; for a search ranking question, run the same query with and without the semantic ranker and diff the results. Reading docs is allowed, but the gap only closes when you have done the thing once more with your own hands. Cross each line off shaky.txt as it closes — the shrinking list is also your confidence record for tomorrow.',
        code: 'az cognitiveservices account list --resource-group rg-ai103-labs --output table 2>/dev/null || echo "use Foundry project resources instead"\nhead -1 shaky.txt',
        codeLang: 'bash',
        output: 'use Foundry project resources instead\nContent Understanding analyzer schema for video (30m)'
      },
      {
        heading: 'Walk the official exam sandbox',
        body: 'Microsoft publishes an exam sandbox demo that runs the real test interface in your browser — find it from the AI-103 exam page under the "Prepare for the exam" section. Spend 30 minutes clicking through every question type: single and multiple answer multiple-choice, drag-and-drop ordering, build-list reordering, and case studies with a scrollable scenario panel. Learn where the "mark for review" flag lives, how to return to flagged items, and how the case study tabs are organized. Pay special attention to case study mechanics: the scenario is split across tabs (background, requirements, technical environment), and each question in the case references that shared material, so you need to know how to get back to a tab mid-question without losing your place. Ten minutes of interface familiarity is worth several exam questions — candidates lose real points fumbling the UI, not the material. When you finish the sandbox, note anything that surprised you about the interface and rehearse it once more.',
      },
      {
        heading: 'Book the real exam',
        body: 'Schedule through the official path: learn.microsoft.com → Credentials → Exam AI-103 → "Schedule exam" → choose Pearson VUE → pick online proctored (OnVUE) or a test center → select your day-90 slot. The exam costs roughly $165 USD depending on country, paid to Pearson VUE at booking — budget it separately from your Azure credits, which do not apply. Book the morning slot if you can; you will be freshest, and a morning exam protects you from a day of mounting nerves. If no day-90 slot is available, take the nearest one and shift your remaining plan by a day rather than compressing the sprints — the plan bends, the quality bar does not. Save the confirmation email and put the check-in time (30 minutes before start) on your calendar, not just the start time.',
      },
      {
        heading: 'Pass the OnVUE system check',
        body: 'If you test online, run the official OnVUE system test on the exact machine and network you will use on exam day, from the exact room. "Exact" is doing work in that sentence: a laptop that passes at the kitchen table on Wi-Fi can fail at the desk if the docking station adds a second monitor the proctor will make you unplug. On macOS, the proctoring app needs Screen Recording, Accessibility, and Camera permissions under System Settings → Privacy & Security — grant them during the test run, not on exam morning. Your workspace must be clear: one monitor, no papers, no second device, nothing on the walls with text. Your ID must be a valid government photo ID whose name exactly matches your Microsoft profile — check that spelling today, while there is still time to fix a mismatch. The commands below sanity-check the three hardware pillars the system test cares about: screen capture, camera, and network quality.',
        code: 'screencapture -x /tmp/screen-test.png && echo "screen capture OK"\nsystem_profiler SPUSBDataType | grep -i -A2 camera || echo "check camera in System Settings"\nnetworkquality -s | tail -3',
        codeLang: 'bash',
        output: 'screen capture OK\nFaceTime HD Camera:\n      Model ID: UVC Camera VendorID_1452\n      Unique ID: 0x11000005ac8603\nUplink capacity: 42.31 Mbps\nDownlink capacity: 178.44 Mbps'
      }
    ],
    pitfalls: [
      'Letting one shaky-list item eat the whole day. Timebox every item; a parked item with notes beats three items never touched.',
      'Skipping the exam sandbox because the content is what matters. Interface fumbles — lost case-study panels, missed review flags — cost real points.',
      'Discovering a name mismatch between your ID and Microsoft profile on exam morning. Check it today; fixing it takes days you will not have tomorrow.'
    ],
    examTie: 'The sandbox exposes AI-103\'s actual question formats — including case studies that present a Foundry scenario and ask several linked questions — so exam-day time goes to reasoning, not navigation.',
    quiz: [
      {
        q: 'A shaky-list item estimated at 30 minutes is still unresolved at 45. What should you do?',
        choices: [
          'Push through no matter how long it takes',
          'Abandon the topic permanently',
          'Write down exactly what is unclear, park it, and move to the next item',
          'Restart the item from the beginning'
        ],
        answer: 2,
        explain: 'Timeboxing protects the rest of the list. A parked item with a clear note of what is unclear can be revisited tonight or tomorrow; an overrun silently destroys three other fixes.'
      },
      {
        q: 'What is the main reason to complete the official exam sandbox before exam day?',
        choices: [
          'It contains the actual exam questions',
          'It grants extra exam time',
          'Learning the interface, question types, and review-flag mechanics beforehand so exam time is spent on reasoning',
          'It is required before booking'
        ],
        answer: 2,
        explain: 'The sandbox uses sample content but the real interface. Knowing where case-study tabs and mark-for-review live prevents losing minutes and questions to UI fumbling.'
      },
      {
        q: 'Your Azure sponsorship credits are running low. How does that affect booking the exam?',
        choices: [
          'You cannot book until credits replenish',
          'Not at all — the exam fee (roughly $165) is paid to Pearson VUE separately and Azure credits never apply',
          'The exam fee draws down Azure credits',
          'Foundry free tier includes one free exam attempt'
        ],
        answer: 1,
        explain: 'Certification exam fees are a Pearson VUE transaction, completely separate from Azure subscriptions and credits. Budget it as a cash cost, not cloud spend.'
      },
      {
        q: 'Which macOS setup is required for OnVUE online proctoring?',
        choices: [
          'Disabling System Integrity Protection',
          'Granting Screen Recording, Accessibility, and Camera permissions to the proctoring app, verified via the system test on the exam-day machine',
          'Installing Windows in Boot Camp',
          'Creating a new admin user account'
        ],
        answer: 1,
        explain: 'OnVUE needs to see your screen, control input, and use your camera. Granting these permissions during the practice system test — on the same machine, room, and network — prevents exam-morning failures.'
      }
    ]
  },
  {
    day: 89,
    objectives: [
      'Perform one slow skim of notes, cheat sheets, and the Exam Tracker',
      'Recite the five domain weights and the per-domain time budget from memory',
      'Complete every exam-day logistics item before evening',
      'Protect 8 hours of sleep by stopping study in the early evening'
    ],
    sections: [
      {
        heading: 'Skim, do not cram',
        body: 'Today has one rule: nothing new. Read your notes, cheat sheets, review journal, and the Exam Tracker once, slowly, as consolidation — not as a search for topics you have not covered. If you hit something that feels unknown, note it and keep moving; starting a new deep dive the day before the exam raises anxiety and displaces the knowledge you already have. Skimming slowly is a deliberate technique, not a lazy one: you are reactivating every memory trace you built over twelve weeks so it is warm and retrievable tomorrow, the way an athlete does an easy shakeout run the day before a race. The research on this is unambiguous: sleep consolidates memory, and cramming past early evening trades tomorrow\'s recall for tonight\'s false comfort. Budget about an hour for the full skim. When you reach the end of your notes, you are done studying — permanently, for this exam.',
      },
      {
        heading: 'Know where the points are',
        body: 'Recite the weights until they are automatic: plan 25–30%, genai 30–35%, vision 10–15%, text 10–15%, extract 10–15%. Then convert weights to a time budget so exam-day pacing is pre-decided instead of improvised. The point of pre-deciding is that pacing decisions made mid-exam are made by a stressed brain with incomplete information; pacing decisions made tonight are made by you at your calmest. Run this once, then write the result on a sticky note — it is the last calculation you should ever have to do about pacing. Notice what the table tells you: plan and genai together claim about 60 of your 100 minutes, so if you find yourself deep in a vision question at the 40-minute mark, something has gone wrong and it is time to flag and move. Say the weights out loud three times right now. This is the last fact you should have to memorize, and it takes thirty seconds.',
        code: 'weights = {"plan": 27.5, "genai": 32.5, "vision": 12.5, "text": 12.5, "extract": 12.5}\nminutes = 100\nfor domain, w in weights.items():\n    budget = minutes * w / 100\n    print(f"{domain:8s} ~{budget:4.1f} min of your {minutes}")\nprint("If genai runs long, steal from your buffer — never from review time.")',
        codeLang: 'python',
        output: 'plan     ~27.5 min of your 100\ngenai    ~32.5 min of your 100\nvision   ~12.5 min of your 100\ntext     ~12.5 min of your 100\nextract  ~12.5 min of your 100\nIf genai runs long, steal from your buffer — never from review time.'
      },
      {
        heading: 'Logistics: everything ready tonight',
        body: 'Do every logistics item now so tomorrow morning holds zero decisions. Verify your government photo ID is in your bag and its name matches your Microsoft profile. Clear the desk completely — one monitor, no paper, no phone. Charge the laptop and keep the power adapter plugged in; OnVUE will not pause for a dead battery. Block the calendar, silence every notification channel, and tell the people you live with your exact exam window — a well-meaning knock on the door during a proctored exam can end the session. If you are testing at a center instead, the same principle applies differently: confirm the address, plan the route with 30 minutes of slack, and check what the center provides (lockers, earplugs) so nothing is a surprise. Also prepare for the proctor\'s room scan: at check-in you will pan your webcam across the desk, walls, and floor, so the room you scan tonight should be the room you scan tomorrow. Run this checklist script and do not sleep until every line prints OK.',
        code: 'cat > checklist.sh << "EOF"\n#!/bin/bash\ncheck() { read -r -p "$1 [y/n]: " a; [ "$a" = "y" ] && echo "OK   $1" || echo "TODO $1"; }\ncheck "Government photo ID matches Microsoft profile name"\ncheck "Desk cleared: one monitor, no papers, no devices"\ncheck "Laptop charger plugged in and battery at 100%"\ncheck "Calendar blocked, notifications off, household notified"\ncheck "Check-in time (30 min before start) on calendar"\ncheck "Water bottle filled and within reach"\nEOF\nchmod +x checklist.sh && ./checklist.sh',
        codeLang: 'bash',
        output: 'OK   Government photo ID matches Microsoft profile name\nOK   Desk cleared: one monitor, no papers, no devices\nOK   Laptop charger plugged in and battery at 100%\nOK   Calendar blocked, notifications off, household notified\nOK   Check-in time (30 min before start) on calendar\nOK   Water bottle filled and within reach'
      },
      {
        heading: 'Protect the sleep',
        body: 'Stop all study by early evening — a hard cutoff, not a guideline. Eat a normal dinner (nothing experimental, nothing heavy with alcohol), do something physically easy and mentally absent — a walk, a show you have already seen, a game that does not involve leaderboards — set two alarms, and get 8 hours. Two alarms, because the one morning your phone decides not to ring should not be exam morning. If you feel the pull to do one more practice test, name what is actually happening: anxiety looking for control. A practice test tonight cannot add skill, but the sleep it displaces can subtract performance — that trade is strictly negative. The control move is closing the laptop. Your twelve weeks of labs, two assessments, and two sprints are the preparation; tonight\'s only job is delivering a rested brain to tomorrow\'s chair.',
      }
    ],
    pitfalls: [
      'Starting a new topic the day before the exam. New material will not consolidate in one night and it crowds out sleep, which is when existing learning consolidates.',
      'Leaving logistics for exam morning. Every unresolved decision (ID, desk, notifications) spends the calm you need for question one.',
      'Treating the sleep target as flexible. Cutting sleep to cram measurably degrades recall — the exact faculty the exam tests.'
    ],
    examTie: 'AI-103 weights genai at 30–35% — knowing this cold lets you allocate exam time to match the official skills outline instead of discovering the mix question by question.',
    quiz: [
      {
        q: 'At 8 PM the night before the exam you find a study-guide line you do not recognize. What should you do?',
        choices: [
          'Do a two-hour deep dive on it tonight',
          'Note it and keep skimming — no new material the night before',
          'Take a full practice test to see if it matters',
          'Reschedule the exam'
        ],
        answer: 1,
        explain: 'One unknown line costs at most a question or two; a late-night cram session costs sleep and degrades recall across the whole exam. Note it, keep moving, sleep.'
      },
      {
        q: 'Which domain pairing correctly reflects AI-103 weights?',
        choices: [
          'Genai 10–15%, vision 30–35%',
          'Plan 25–30%, genai 30–35%, and the other three at 10–15% each',
          'All five domains weighted equally at 20%',
          'Text 30–35%, plan 10–15%'
        ],
        answer: 1,
        explain: 'Plan and manage an Azure AI solution is 25–30% and generative AI/agentic solutions is 30–35%; vision, text, and information extraction are each 10–15%.'
      },
      {
        q: 'Why run the logistics checklist the night before rather than exam morning?',
        choices: [
          'Pearson VUE requires it 12 hours early',
          'So exam morning holds zero decisions and your calm is spent on the questions, not on setup',
          'The checklist takes over two hours',
          'OnVUE blocks checklists on exam day'
        ],
        answer: 1,
        explain: 'Decision fatigue and morning surprises (missing ID, cluttered desk) spend the mental energy you need at question one. Everything resolvable gets resolved tonight.'
      },
      {
        q: 'What is the main cognitive reason to stop studying by early evening?',
        choices: [
          'Azure labs are cheaper during the day',
          'Memory consolidation happens during sleep; late cramming trades tomorrow\'s recall for tonight\'s false comfort',
          'The exam servers are faster in the morning',
          'Evening study voids the exam agreement'
        ],
        answer: 1,
        explain: 'Sleep is when the learning from your sprints consolidates into retrievable memory. An extra evening hour of study yields little and directly degrades the recall the exam measures.'
      }
    ]
  },
  {
    day: 90,
    objectives: [
      'Execute a deliberate in-exam strategy: read twice, flag, and pace by domain weight',
      'Capture surprised-by topics immediately after the exam',
      'Tear down rg-ai103-labs and verify zero remaining spend',
      'Plan certification renewal and your next learning step'
    ],
    sections: [
      {
        heading: 'In-exam strategy',
        body: 'Read every question twice: once for the scenario, once for what is actually being asked — Microsoft questions often bury the real requirement ("minimize cost", "without managing infrastructure") in the last sentence. Answer easy questions immediately, flag anything over 3 minutes, and keep your day-89 time budget in view: genai and plan together are over half the exam, so that is where careful reading pays. Case studies come last in their own section and cannot be returned to once you leave them — answer everything in a case study before moving on. Expect a moment, usually around question 15, where two questions in a row feel unfamiliar and your chest tightens. That moment is designed in; certification exams probe the edges of your knowledge on purpose. The response is mechanical: breathe, eliminate the two options you can prove wrong, pick from the survivors, flag, move. In the final 15 minutes, review flagged items only; never second-guess a confident answer.',
      },
      {
        heading: 'Immediately after: capture the surprises',
        body: 'You get the pass/fail result on screen within minutes. Whatever the outcome, before you celebrate or commiserate, spend 10 minutes writing down every topic that surprised you — while the questions are still fresh and before the NDA-fuzz of the day erases them. This list is gold either way: it is your retake plan if you need one, and your "what the exam actually emphasizes" field report if you passed and ever mentor someone else. Note topics, not question text — reproducing actual exam content violates the non-disclosure agreement you accepted at check-in. If the result was a fail, read the score report\'s per-domain bars the same way you read your practice CSVs: the weakest bar is the next sprint, and a retake booked two to three weeks out converts today\'s sting into a deadline. Most working engineers who fail a first attempt pass the retake, precisely because the exam stops being an unknown.',
        code: 'cat > ~/ai-103-exam-prep/post-exam-notes.md << "EOF"\n# Post-exam field notes\n- Topics that surprised me (not question text):\n  1.\n  2.\n- Domains that felt heavier than their stated weight:\n- What I would study differently:\nEOF',
        codeLang: 'bash'
      },
      {
        heading: 'Tear down rg-ai103-labs',
        body: 'The course is over; the meter is not. Delete the entire lab resource group — this one command removes every Foundry project, search service, storage account, and deployment inside it and stops all spend. Then verify: the group should be gone and no orphaned resources should remain in your subscription. Do this today, not "this weekend" — a forgotten Standard-tier search service or a deployed model endpoint can quietly burn through your remaining $150 in days. Two caveats worth knowing. Soft-delete: some services (notably Azure OpenAI accounts and Key Vault) enter a soft-deleted state and must be purged if you want the name or quota back — you will not need them again for this course, but if you reuse the subscription for other work, purge from the portal\'s "Manage deleted resources" blade. And billing lag: cost data trails usage by up to a day, so a final small charge appearing tomorrow is spend from today, not a leak. Deletion is immediate for billing purposes, and this closes out your Azure spend for the course.',
        code: 'az group delete --name rg-ai103-labs --yes --no-wait\naz group list --output table\naz resource list --output table',
        codeLang: 'bash',
        output: 'az group list: (rg-ai103-labs no longer appears)\naz resource list: []'
      },
      {
        heading: 'Renewal and what comes next',
        body: 'Microsoft role-based and specialty certifications expire after one year, but renewal is free: an unproctored online assessment on Microsoft Learn, available any time in the six-month window before expiry, and retakable if you do not pass on the first attempt. Put a calendar reminder 7 months from today — letting the cert lapse means paying full price and re-sitting the proctored exam, which is a silly way to lose a credential you already earned. Then decide your next step while momentum is high: productionize one of your week-12 capstone agents into a real project, publish the labs as a portfolio piece, or aim at the next certification up the stack. The credential proves you can build AI apps and agents on Azure — the next ninety days are for actually doing it. Ninety days ago you had an Azure tenant and a goal; today you have both the skill and the paper. Well done.',
      }
    ],
    pitfalls: [
      'Changing confident answers during final review. Research and experience agree: first confident instincts beat anxious second-guessing. Only flagged questions get revisited.',
      'Leaving a case study section before answering all its questions — you cannot navigate back to it.',
      'Forgetting to delete rg-ai103-labs. Idle AI resources are among the most expensive things to leave running; one forgotten search service can eat the whole remaining monthly budget.'
    ],
    examTie: 'This day is the exam itself: the pacing strategy maps to the official domain weights, and the teardown closes the plan-domain skill "manage quotas, scaling, rate limits, and cost footprints" one final time on your own subscription.',
    quiz: [
      {
        q: 'Halfway through the exam you are behind your time budget. Where should you recover time?',
        choices: [
          'Skip the genai questions entirely',
          'Answer easy questions quickly and flag long ones, stealing time from your buffer — never from final review',
          'Rush the case study section',
          'Randomly answer the remaining questions'
        ],
        answer: 1,
        explain: 'Banking time on fast questions and flagging long ones preserves accuracy where points live. Final review time is what catches misread questions — sacrificing it trades certain points for uncertain ones.'
      },
      {
        q: 'What is true about case study sections on Microsoft exams?',
        choices: [
          'You can return to them any time before submitting',
          'They are optional',
          'Once you leave the case study section you cannot return, so answer all its questions before moving on',
          'They do not count toward the score'
        ],
        answer: 2,
        explain: 'Case studies live in their own non-returnable section. Leaving with an unanswered sub-question forfeits those points permanently, so finish every case-study question before advancing.'
      },
      {
        q: 'What is the correct way to eliminate all lab spend after the course?',
        choices: [
          'Stop each resource individually in the portal',
          'Run az group delete --name rg-ai103-labs --yes, then verify with az group list and az resource list',
          'Cancel the Azure subscription',
          'Delete the Foundry project only'
        ],
        answer: 1,
        explain: 'Deleting the resource group removes every contained resource in one operation. Verification matters because it confirms nothing orphaned survives to keep billing; stopping resources or deleting one service leaves the rest running.'
      },
      {
        q: 'How does AI-103 certification renewal work?',
        choices: [
          'It never expires',
          'Full paid retake of the proctored exam every year',
          'Free unproctored renewal assessment on Microsoft Learn, available in the six-month window before the one-year expiry',
          'Automatic renewal with an active Azure subscription'
        ],
        answer: 2,
        explain: 'Microsoft certifications are valid one year and renew free via an online Microsoft Learn assessment taken during the six months before expiry. Set a reminder — letting it lapse means paying for and retaking the full proctored exam.'
      }
    ]
  }
];
