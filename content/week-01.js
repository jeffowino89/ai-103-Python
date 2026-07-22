/* Week 01 tutorials — attaches window.TUTORIALS[01] */
window.TUTORIALS = window.TUTORIALS || {};
window.TUTORIALS[01] = [
  {
    day: 1,
    objectives: [
      'Install Python 3.13 on macOS and verify the interpreter from zsh',
      'Configure VS Code with the official Python extension and select the correct interpreter',
      'Create and activate a virtual environment with python3 -m venv',
      'Write and run hello.py that prints your exam goal and today\'s date'
    ],
    sections: [
      {
        heading: 'Why environment hygiene matters',
        body: 'Every Azure AI project you build in this course — from your first Azure OpenAI call to a full multi-agent solution — runs on Python. If your environment is sloppy now, you will burn hours later chasing "works on my machine" bugs instead of studying exam skills. Two habits separate professionals from dabblers: always knowing which interpreter is running your code, and never installing packages into the system Python. macOS ships with a Python that the operating system itself may rely on; treat it as read-only. Today you build the clean, repeatable setup you will use for all 90 days, and the discipline you practice here — verify the interpreter, isolate dependencies, confirm the run — is the same discipline you will apply to Azure deployments in phase 2.'
      },
      {
        heading: 'Install Python 3.13 and verify it',
        body: 'Download the macOS installer for Python 3.13 from python.org (the universal2 build works on both Apple silicon and Intel Macs) and run it. The installer puts the interpreter under /Library/Frameworks and wires up the python3 command; unlike on Windows there is no py launcher on macOS, so python3 is your one entry point. Do not rely on the python3 that shipped with the Xcode command line tools — it is usually an older version and exists for Apple\'s tooling, not for you. After installing, open a FRESH zsh terminal (PATH changes do not reach already-open windows) and verify both the version and the exact path of the binary you are getting. Knowing which binary answers to python3 is the single most useful debugging skill on a Mac.',
        code: `python3 --version
which python3
python3 -c "import sys; print(sys.executable)"`,
        codeLang: 'bash',
        output: `Python 3.13.5
/usr/local/bin/python3
/usr/local/bin/python3`
      },
      {
        heading: 'Install VS Code and the Python extension',
        body: 'Get Visual Studio Code from code.visualstudio.com and drag it into Applications. Launch it, open the Extensions view (Cmd+Shift+X), search for "Python" and install the one published by Microsoft — it bundles IntelliSense (Pylance), debugging, and test discovery, all of which you will use from day 11 onward when pytest enters the picture. Then install the command-line launcher so you can open folders from zsh: in VS Code press Cmd+Shift+P, type "Shell Command: Install code command", and confirm. Work from the integrated terminal (Ctrl+backtick) so your editor, interpreter, and shell all live in one window and share the same working directory.',
        code: `code --version
code --install-extension ms-python.python
code --list-extensions | grep -i python`,
        codeLang: 'bash',
        output: `1.103.0
...
Installing extensions...
Extension 'ms-python.python' was successfully installed.
ms-python.python
ms-python.vscode-pylance`
      },
      {
        heading: 'Create the project folder and a virtual environment',
        body: 'A virtual environment (venv) is a private copy of Python plus its own site-packages folder, so packages you install for this course never collide with anything else on your Mac. Create one folder for the whole course, make a venv named .venv inside it, and activate it. Activation rewrites your shell\'s PATH so python3 and pip point into the venv — you can see it because your prompt gains a (.venv) prefix. You must re-activate in every new terminal window; that is normal, not a bug. In VS Code, run "Python: Select Interpreter" from the Command Palette and pick the ./.venv one so the editor and terminal agree. Finally, upgrade pip inside the fresh venv and, if you plan to use git later, add .venv/ to your .gitignore so the environment is never committed.',
        code: `mkdir -p ~/ai-103-labs && cd ~/ai-103-labs
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install --upgrade pip
which python3 && python3 --version`,
        codeLang: 'bash',
        output: `(.venv) jeff@mac ai-103-labs % python3 -m pip install --upgrade pip
Successfully installed pip-25.2
(.venv) jeff@mac ai-103-labs % which python3 && python3 --version
/Users/jeff/ai-103-labs/.venv/bin/python3
Python 3.13.5`
      },
      {
        heading: 'Write and run hello.py',
        body: 'Now close the loop: write a file, run it, and read the output. Create hello.py in the project root. It prints your exam goal and today\'s date using the datetime module — your first taste of the standard library you will lean on heavily, because timestamps show up everywhere in Azure logs, deployment records, and token-usage reports. Run it from the integrated terminal with the venv active, then run it a second time using the play button in the editor to prove both paths work. If you see the two lines print, your full edit-run-debug loop is verified and day one is done; from here on, "run the script" always means "with the venv activated".',
        code: `from datetime import date

goal = "Pass Microsoft Exam AI-103 by day 90"
today = date.today()

print("Goal:", goal)
print("Today is:", today.strftime("%A, %B %d, %Y"))
print("Days left in plan:", 90 - 1)`,
        codeLang: 'python',
        output: `Goal: Pass Microsoft Exam AI-103 by day 90
Today is: Tuesday, July 21, 2026
Days left in plan: 89`
      }
    ],
    pitfalls: [
      'Installing packages with the venv deactivated — pip then writes into the system Python and your project breaks the moment you switch machines or recreate the venv.',
      'Assuming the macOS preinstalled python3 is Python 3.13; always run python3 --version after installing and open a NEW terminal so PATH updates take effect.',
      'Selecting the wrong interpreter in VS Code so the editor lints against one Python while the terminal runs another — always confirm the interpreter picker shows ./.venv.'
    ],
    examTie: 'AI-103 expects you to build and run solutions with the Azure AI Foundry SDKs for Python; every lab from day 31 onward assumes you can create a venv, install SDK packages, and run scripts — exactly the loop you verified today.',
    quiz: [
      {
        q: 'You run python3 -m venv .venv inside ~/ai-103-labs. What did that command create?',
        choices: [
          'A private copy of the Python interpreter and its own package directory inside the .venv folder',
          'A new global Python installation shared by all projects',
          'A compressed backup of your project files',
          'A Docker container running Python 3.13'
        ],
        answer: 0,
        explain: 'venv creates an isolated environment directory containing symlinks to the interpreter plus its own site-packages, so pip installs stay local to the project.'
      },
      {
        q: 'Your terminal shows (.venv) in the prompt. What is the most reliable way to confirm which Python binary will run?',
        choices: [
          'Run which python3 and check the path points into .venv/bin',
          'Look at the VS Code window title bar',
          'Run pip --version and read the first line only',
          'Restart the Mac and check System Settings'
        ],
        answer: 0,
        explain: 'which python3 shows exactly which executable PATH resolves to; after activation it must point at <project>/.venv/bin/python3.'
      },
      {
        q: 'Why should you avoid installing course packages into the macOS system Python?',
        choices: [
          'System Python is managed by Apple, and modifying its packages can break OS tools and cause version conflicts',
          'System Python cannot import third-party packages at all',
          'Packages installed there are deleted every night',
          'It is illegal under the macOS license agreement'
        ],
        answer: 0,
        explain: 'The system interpreter belongs to the OS; polluting its site-packages risks breaking system tooling and creates unrepeatable project environments.'
      },
      {
        q: 'In a fresh terminal, your script fails with "No module named requests" even though you installed it yesterday. What is the most likely cause?',
        choices: [
          'You forgot to run source .venv/bin/activate in the new terminal, so python3 is the wrong interpreter',
          'requests expired after 24 hours',
          'Python 3.13 removed support for third-party modules',
          'The file hello.py is corrupted'
        ],
        answer: 0,
        explain: 'Activation is per-shell. A new terminal starts unactivated, so imports resolve against a different environment that lacks your packages.'
      }
    ]
  },
  {
    day: 2,
    objectives: [
      'Declare variables and inspect their runtime types with type()',
      'Convert between int, float, str, and bool, and predict conversion failures',
      'Explain Python\'s dynamic typing and how names bind to objects',
      'Write a two-way temperature converter script using variables and augmented assignment'
    ],
    sections: [
      {
        heading: 'Names, objects, and dynamic typing',
        body: 'Python variables are names stuck onto objects, not boxes with a fixed type. When you write score = 720, the integer object 720 is created and the name score points at it; a moment later score = "pass" simply re-points the same name at a string. That is dynamic typing: types belong to values, and they are checked at runtime — no declarations, no compile-time type errors, but also no safety net. This is why type(x) is your best friend in the REPL: it tells you what object a name currently refers to, which is the first thing to check whenever a value behaves strangely. Get fluent with the four primitives you will use constantly — int, float, bool, and the singleton None, which means "no value yet" and shows up everywhere in SDK responses for optional fields.',
      },
      {
        heading: 'Type conversion and its failure modes',
        body: 'You convert between types with constructor functions: int(), float(), str(), bool(). These are not casts — each call builds a brand-new object and leaves the original untouched. int("42") works, but int("42.5") raises ValueError because the string is not a valid integer literal (parse with float() first, then convert with int()). int(9.99) truncates toward zero to 9 — it does NOT round, which surprises everyone once. bool() follows truthiness rules: 0, 0.0, "", and None are False; almost everything else is True, including the string "False", which trips up every beginner parsing config files. Memorize the failure cases now, because Azure SDKs hand you strings from JSON responses and you will convert them daily.',
        code: `python3
>>> score = 720
>>> type(score)
<class 'int'>
>>> score = "pass"     # same name, new type — dynamic typing
>>> type(score)
<class 'str'>
>>> type(None)
<class 'NoneType'>
>>> int("42"), float("3.5"), str(99)
(42, 3.5, '99')
>>> int(9.99)          # truncates, does not round
9
>>> bool("False")      # non-empty string is truthy!
True
>>> int("42.5")
Traceback (most recent call last):
  ...
ValueError: invalid literal for int() with base 10: '42.5'`,
        codeLang: 'python'
      },
      {
        heading: 'Naming conventions and float precision',
        body: 'Python naming is snake_case: lowercase words joined by underscores, like token_count or monthly_budget — never camelCase, which belongs to other languages. Names should describe the value (total_cost, not tc); the minutes you save typing are repaid in confusion when you re-read billing code at midnight. A second heads-up: floats are binary approximations, so 0.1 + 0.2 == 0.3 evaluates to False because the true sum is 0.30000000000000004. For money and token-cost math this matters: either round() before comparing, or track amounts in cents as integers and convert for display. You do not need the decimal module for this course, but you must know float equality comparisons are a trap.',
        code: `python3
>>> 0.1 + 0.2
0.30000000000000004
>>> 0.1 + 0.2 == 0.3
False
>>> round(0.1 + 0.2, 2) == 0.3
True
>>> monthly_budget = 150.00      # snake_case, self-describing
>>> spent_cents = 4525           # or track money as int cents
>>> f"Spent: \${spent_cents / 100:.2f} of \${monthly_budget:.2f}"
'Spent: \$45.25 of \$150.00'`,
        codeLang: 'python'
      },
      {
        heading: 'Augmented assignment',
        body: 'Augmented operators like +=, *=, and //= update a variable based on its current value: total += 5 is shorthand for total = total + 5. You will use these constantly when accumulating token counts and costs across a loop of API calls. One nuance worth knowing: //= is floor division (7 //= 2 gives 3, discarding the remainder), and /= ALWAYS produces a float even when the division is exact (10 /= 2 gives 5.0). Choosing // versus / deliberately is a small thing that prevents subtle type surprises in billing math, where an unexpected float can break a later int() conversion or an equality check. Get in the habit of predicting the type of every expression before you run it, then confirming with type() — that prediction-versus-reality loop is how type intuition actually forms.',
        code: `python3
>>> tokens = 100
>>> tokens += 250      # 350
>>> tokens *= 2        # 700
>>> tokens //= 3       # 233 (floor division, stays int)
>>> tokens
233
>>> price = 10
>>> price /= 4         # 2.5 (always float)
>>> type(price)
<class 'float'>`,
        codeLang: 'python'
      },
      {
        heading: 'Build the temperature converter',
        body: 'Put it together in temps.py: convert in both directions (Celsius to Fahrenheit and back) using variables, and print every intermediate result so you can see the types at work. Use the formulas F = C * 9/5 + 32 and C = (F - 32) * 5/9, and notice the parentheses in the second one — subtraction must happen before multiplication, which is exactly the kind of precedence bug that passes silently because the code still runs. Notice also that 9/5 is a float, so all your results are floats; that is correct here. Run it with the venv active and check the numbers against a known reference like 37 C = 98.6 F.',
        code: `# temps.py — two-way temperature converter
celsius = 22.5
fahrenheit = celsius * 9 / 5 + 32
print(celsius, "C =", fahrenheit, "F")

fahrenheit = 98.6
celsius = (fahrenheit - 32) * 5 / 9
print(fahrenheit, "F =", celsius, "C")

# track a running study total with augmented assignment
hours = 0.0
hours += 2.5   # day 1
hours += 2.0   # day 2
print("Study hours so far:", hours)`,
        codeLang: 'python',
        output: `22.5 C = 72.5 F
98.6 F = 37.0 C
Study hours so far: 4.5`
      }
    ],
    pitfalls: [
      'Assuming int() rounds — int(9.99) gives 9 because it truncates toward zero; use round() when you want rounding.',
      'Forgetting that / always returns a float, then being surprised when a value you expected to be an int prints as 5.0.',
      'Treating bool("False") as False; any non-empty string is truthy, so parse config strings explicitly instead of relying on truthiness.'
    ],
    examTie: 'AI-103 labs constantly convert SDK response fields — token counts arrive as ints, costs as floats, optional fields as None. Solid primitive-type instincts keep your usage-tracking and cost-monitoring code (a scored "plan" domain skill) correct.',
    quiz: [
      {
        q: 'What does int(9.99) evaluate to?',
        choices: ['9', '10', '9.99', 'It raises ValueError'],
        answer: 0,
        explain: 'int() truncates toward zero when given a float; it never rounds. Use round(9.99) to get 10.'
      },
      {
        q: 'Which of these raises ValueError?',
        choices: [
          'int("42.5")',
          'float("42.5")',
          'str(42.5)',
          'int(42.5)'
        ],
        answer: 0,
        explain: '"42.5" is not a valid integer literal, so int() rejects it. float() parses it fine; converting a float down with int() just truncates.'
      },
      {
        q: 'After x = 10 followed by x /= 2, what is type(x)?',
        choices: ['float', 'int', 'str', 'bool'],
        answer: 0,
        explain: 'The / operator always returns a float in Python 3, even for exact division, so x becomes 5.0.'
      },
      {
        q: 'Why does if "False": execute its block in Python?',
        choices: [
          'Any non-empty string is truthy, including the literal text "False"',
          'Python parses the string and finds the word False',
          'Strings are always truthy only when uppercase',
          'It does not — this raises a TypeError'
        ],
        answer: 0,
        explain: 'Truthiness for strings depends only on emptiness. "False" has five characters, so it is truthy. Parse such values explicitly.'
      }
    ]
  },
  {
    day: 3,
    objectives: [
      'Slice strings with start:stop:step, including reversal and negative indexes',
      'Parse real log lines with split(), strip(), replace(), and case methods',
      'Format output with f-strings using alignment, decimal precision, and thousands separators',
      'Build a function that renders a dict of exam stats as a formatted report line'
    ],
    sections: [
      {
        heading: 'Slicing: the 80/20 of string work',
        body: 'Slicing syntax s[start:stop:step] works on every Python sequence, and strings are where you will use it most. Indexes start at 0; negative indexes count from the end, so s[-1] is the last character and s[-10:] is the last ten. The stop index is EXCLUDED — s[0:4] takes four characters, indexes 0 through 3 — and omitting parts gives you defaults: s[:3] is the first three, s[3:] is everything from index 3 on, and s[::-1] reverses by stepping backward. Strings are immutable, so slicing always builds a new string and the original is never modified. Practice until negative indexing feels automatic, because you will slice timestamps, deployment names, and IDs out of API responses constantly.',
        code: `python3
>>> model = "gpt-4o-mini-2024-07-18"
>>> model[:7]        # first 7 chars
'gpt-4o-'
>>> model[-10:]      # the date stamp
'2024-07-18'
>>> model[8:12]      # middle slice (stop excluded)
'mini'
>>> model[::-1]      # reversed
'81-70-4202-inim-o4-tpg'`,
        codeLang: 'python'
      },
      {
        heading: 'Methods for parsing log lines',
        body: 'Real data arrives messy, and a handful of string methods handles 95% of cleanup. strip() removes whitespace (or given characters) from both ends; split() breaks a string into a list on a delimiter, defaulting to any run of whitespace; join() glues a list back into one string with the delimiter in front, like ",".join(parts); replace(old, new) substitutes substrings; and lower()/upper() normalize case before comparisons. Chain them: line.strip().split(",") is the single most common parsing idiom in Python. Remember that none of these mutate the original string — you must assign the result — and reach for startswith() and endswith() for cheap filtering before you ever import re. When a line has a fixed structure like a CSV row, split() is the right tool; reserve regular expressions for patterns that genuinely vary, because a regex you cannot read a week later is a liability, not a solution.',
        code: `python3
>>> line = "  2026-07-21,INFO,deploy,gpt-4o-mini,succeeded  "
>>> parts = line.strip().split(",")
>>> parts
['2026-07-21', 'INFO', 'deploy', 'gpt-4o-mini', 'succeeded']
>>> status = parts[4].upper()
>>> status
'SUCCEEDED'
>>> ",".join(parts[:3])
'2026-07-21,INFO,deploy'
>>> line.strip().startswith("2026")
True`,
        codeLang: 'python'
      },
      {
        heading: 'f-strings: professional formatting',
        body: 'f-strings embed expressions inside a string with braces, and a format spec after a colon controls presentation. The specs you will actually use: :>20 right-aligns in a width of 20, :<20 left-aligns, :^20 centers, :.2f rounds a float to two decimals, :, adds thousands separators, and :.1% renders a fraction as a percentage. These compose freely: f"{cost:>10,.2f}" right-aligns a comma-separated two-decimal number, and any expression can go inside the braces, including method calls like {name.upper()}. Clean, aligned output is not vanity — when you review token-usage logs or cost exports, aligned columns are how you spot anomalies fast. If a format spec ever feels hard to remember, build the f-string in the REPL and iterate until the output looks right; the spec mini-language rewards experimentation far more than memorization.',
        code: `python3
>>> name, cost, pct = "gpt-4o-mini", 1234.5, 0.823
>>> f"Model: {name:<15} Cost: \${cost:>8,.2f}"
'Model: gpt-4o-mini     Cost: \$1,234.50'
>>> f"Budget used: {pct:.1%}"
'Budget used: 82.3%'
>>> f"{name.upper():>20}"
'         GPT-4O-MINI'
>>> prompt = f"""You are a concise tutor.
... Explain RAG to an engineer
... preparing for exam AI-103."""
>>> print(prompt)
You are a concise tutor.
Explain RAG to an engineer
preparing for exam AI-103.
>>> " ".join(["retrieval", "augmented", "generation"])
'retrieval augmented generation'`,
        codeLang: 'python'
      },
      {
        heading: 'Immutability and multi-line prompt strings',
        body: 'Because strings are immutable, every method returns a new object — which is why s.strip() alone never changes s, and why Python can safely share string objects behind the scenes. The practical consequence: when you build a big string from many pieces, prefer "".join(pieces) over repeated += concatenation, which creates a throwaway string on every step. For multi-line text like the system prompts you will write in phase 2, use triple-quoted strings: text = """line one\nline two""" preserves newlines literally, and triple-quoted f-strings let you inject variables into a prompt template. Keep this pattern in mind — nearly every prompt you send to a model in the Foundry SDK is an f-string or a template with placeholders. One caution for later: when a prompt includes untrusted user input, prefer explicit placeholder substitution over blindly interpolating raw text, because prompt injection is a real attack surface you will study in week 9.'
      },
      {
        heading: 'Build the exam-stats report function',
        body: 'Now combine dict access (a preview of day 5), f-strings, and alignment into a reusable function. report_line() takes a dict of study stats and returns one formatted line with the topic left-aligned, hours right-aligned to one decimal, and the question count carrying a thousands separator. Writing functions that return strings — instead of printing directly — is a habit worth building now: return values are testable, printable, and loggable, while printed text is gone the moment it hits the screen. Save this as report.py and run it; the two rows should line up in clean columns.',
        code: `# report.py — format a dict of exam stats as one line
def report_line(stats):
    return (
        f"{stats['topic']:<18}"
        f"{stats['hours']:>6.1f} h"
        f"  {stats['score']:>3}%"
        f"  {stats['questions']:>4,} questions"
    )

rows = [
    {"topic": "Python basics", "hours": 6.5, "score": 92, "questions": 120},
    {"topic": "Generative AI", "hours": 12.0, "score": 78, "questions": 2400},
]
for row in rows:
    print(report_line(row))`,
        codeLang: 'python',
        output: `Python basics        6.5 h   92%   120 questions
Generative AI       12.0 h   78%  2,400 questions`
      }
    ],
    pitfalls: [
      'Forgetting that the stop index is excluded — s[0:3] yields three characters, not four; off-by-one slicing bugs are the most common beginner error.',
      'Calling line.strip() without assigning the result and expecting line to change; strings are immutable, so every method returns a new string.',
      'Building output with + concatenation and str() calls when an f-string would be clearer, shorter, and faster to maintain.'
    ],
    examTie: 'Prompt construction and response parsing are core generative-AI skills on AI-103: you will assemble prompts with f-strings and slice/parse model outputs and structured logs. Fluent string handling is the substrate under every RAG and agent lab.',
    quiz: [
      {
        q: 'Given s = "foundry", what does s[1:5] return?',
        choices: ['"ound"', '"oundr"', '"foun"', '"undr"'],
        answer: 0,
        explain: 'Slicing starts at index 1 ("o") and stops BEFORE index 5, giving characters 1 through 4: "ound".'
      },
      {
        q: 'What is the result of "a,b,,c".split(",")?',
        choices: [
          "['a', 'b', '', 'c']",
          "['a', 'b', 'c']",
          "('a', 'b', '', 'c')",
          "'a b  c'"
        ],
        answer: 0,
        explain: 'split keeps empty fields between adjacent delimiters and returns a list, not a tuple.'
      },
      {
        q: 'Which f-string renders 1234567.891 as "1,234,567.89"?',
        choices: [
          'f"{n:,.2f}"',
          'f"{n:.2,f}"',
          'f"{n:2f,}"',
          'f"{n:,.2}"'
        ],
        answer: 0,
        explain: 'The comma flag adds thousands separators and .2f fixes two decimals; the order is comma first, then precision.'
      },
      {
        q: 'Why is it better for report_line() to RETURN a string instead of printing it?',
        choices: [
          'Returned values can be tested, logged, and reused; printed output is gone',
          'print() is deprecated in Python 3.13',
          'Returning strings is always faster',
          'Functions are not allowed to call print()'
        ],
        answer: 0,
        explain: 'A returned string is composable — you can assert on it in tests, write it to a file, or send it to a log. print() is a dead end.'
      }
    ]
  },
  {
    day: 4,
    objectives: [
      'Create, modify, and slice lists using append, insert, pop, and indexing',
      'Sort a list of dicts with sorted() and a key function, in ascending and descending order',
      'Use packing and starred unpacking to split sequences cleanly',
      'Return multiple values from a function as a tuple and unpack them at the call site'
    ],
    sections: [
      {
        heading: 'Lists: ordered, mutable workhorses',
        body: 'A list is an ordered, mutable sequence — your default container for collections of anything: messages in a chat payload, chunks in a RAG pipeline, or a queue of agent tasks. append() adds to the end, insert(i, x) puts x at position i, and pop() removes and returns the last item, or pop(i) the item at an index. All the slicing you learned on day 3 works identically on lists, including reversal with [::-1] and negative indexes. Because lists are mutable, methods like append and sort change the list in place and return None — assigning the result of append is a classic beginner bug that silently turns your list into None.',
        code: `python3
>>> tasks = ["setup", "types", "strings"]
>>> tasks.append("lists")
>>> tasks.insert(0, "review")
>>> tasks
['review', 'setup', 'types', 'strings', 'lists']
>>> done = tasks.pop()
>>> done, tasks
('lists', ['review', 'setup', 'types', 'strings'])
>>> tasks[:2], tasks[::-1]
(['review', 'setup'], ['strings', 'types', 'setup', 'review'])
>>> backup = tasks         # NOT a copy — same object
>>> backup.append("extra")
>>> tasks[-1]              # mutated through both names!
'extra'
>>> clone = tasks[:]       # real copy; mutating it is safe
>>> id(backup) == id(tasks), id(clone) == id(tasks)
(True, False)`,
        codeLang: 'python'
      },
      {
        heading: 'Aliasing: the mutation trap',
        body: 'Assignment never copies a list — b = a just gives the SAME list a second name, so appending through b changes what you see through a. This causes some of the most confusing beginner bugs: you "back up" a list, mutate the original, and discover the backup changed too. To get an independent copy use a[:] or list(a); both make a shallow copy, which is fine for lists of strings and numbers. The same aliasing logic explains why passing a list into a function lets the function modify the caller\'s data — powerful when intentional (a function that appends a message to a conversation), a bug factory when accidental. When in doubt, print id(a) and id(b): equal ids mean one shared object that both names mutate, while different ids mean two independent lists you can change without surprising the other.'
      },
      {
        heading: 'Sorting lists of dicts with key functions',
        body: 'Real datasets are lists of dicts, and sorted() with a key function is how you order them. The key receives each element and returns the value to sort by — usually a lambda pulling one field out of the dict — and sorted() compares only those key results. sorted() returns a NEW list and leaves the original alone; the in-place twin is list.sort(), which has the same key and reverse parameters but returns None. Pass reverse=True for descending order, and sort by multiple fields with a tuple key: key=lambda r: (-r["score"], r["name"]) sorts by score descending, then name ascending. This one-liner pattern appears in leaderboard, ranking, and cost-report code everywhere, including the evaluation-result sorting you will do in phase 2.',
        code: `python3
>>> models = [
...     {"name": "gpt-4o", "cost": 2.50},
...     {"name": "gpt-4o-mini", "cost": 0.15},
...     {"name": "gpt-4.1-nano", "cost": 0.10},
... ]
>>> cheap = sorted(models, key=lambda m: m["cost"])
>>> [m["name"] for m in cheap]
['gpt-4.1-nano', 'gpt-4o-mini', 'gpt-4o']
>>> sorted(models, key=lambda m: m["cost"], reverse=True)[0]["name"]
'gpt-4o'`,
        codeLang: 'python'
      },
      {
        heading: 'Packing and starred unpacking',
        body: 'Unpacking assigns sequence items to names in one shot: first, second = pair. The starred form first, *rest = items grabs the head and collects everything else into a list — perfect for "the newest message plus history" patterns in conversation handling. Rules to remember: the number of plain names must match the remaining items or you get ValueError; a starred name always becomes a list, even when empty; and you can only have one star per assignment. Swapping two variables with a, b = b, a is the same machinery and needs no temporary variable. You can also star on the right-hand side when building lists, like [*history, new_message], which is exactly how you will append a turn to a chat payload later.',
        code: `python3
>>> messages = ["system", "user", "assistant", "user"]
>>> head, *rest = messages
>>> head, rest
('system', ['user', 'assistant', 'user'])
>>> *history, last = messages
>>> history, last
(['system', 'user', 'assistant'], 'user')
>>> a, b = 1, 2
>>> a, b = b, a       # swap, no temp needed
>>> a, b
(2, 1)`,
        codeLang: 'python'
      },
      {
        heading: 'Tuples and multi-value returns',
        body: 'A tuple is an immutable list: ordered and indexable, but unchangeable after creation — no append, no item assignment. Reach for a tuple when the shape of the data is fixed: a (lat, lon) coordinate, a (name, version) pair, or a function that returns several related values. Functions that "return multiple values" actually return one tuple, and callers unpack it in the same breath, which reads beautifully. Immutability is a feature, not a limitation: tuples can be dict keys and set members while lists cannot, which matters tomorrow. Write minmax() below in stats.py and run it to see tuple return, unpacking, and starred slicing working together.',
        code: `# stats.py — return multiple values as a tuple
def minmax(numbers):
    return min(numbers), max(numbers)   # one tuple of two ints

scores = [78, 92, 85, 61, 88]
lo, hi = minmax(scores)                 # unpack at the call site
print(f"Lowest: {lo}, Highest: {hi}, Spread: {hi - lo}")

first, *middle, last = scores
print("First:", first, "Middle:", middle, "Last:", last)`,
        codeLang: 'python',
        output: `Lowest: 61, Highest: 92, Spread: 31
First: 78 Middle: [92, 85, 61] Last: 88`
      }
    ],
    pitfalls: [
      'Writing tasks = tasks.append("x") — append mutates in place and returns None, so this wipes out your list.',
      'Confusing sorted(items) (returns a new list) with items.sort() (mutates in place, returns None); pick one deliberately based on whether you need the original order.',
      'Unpacking with the wrong number of names, e.g. a, b = [1, 2, 3], which raises ValueError; use a starred name when the length can vary.'
    ],
    examTie: 'Agent conversation histories, retrieved document chunks, and evaluation result sets are all lists of dicts in the Foundry SDKs. Sorting by score and splitting "latest message vs. history" with unpacking are exactly the manipulations AI-103 agent labs require.',
    quiz: [
      {
        q: 'After tasks = ["a", "b"]; result = tasks.append("c"), what is result?',
        choices: ['None', '["a", "b", "c"]', '"c"', '3'],
        answer: 0,
        explain: 'append mutates the list in place and returns None. The list itself now holds three items, but result is None.'
      },
      {
        q: 'Which expression sorts models by the "cost" field from cheapest to most expensive without changing the original list?',
        choices: [
          'sorted(models, key=lambda m: m["cost"])',
          'models.sort("cost")',
          'sorted(models, reverse=True)',
          'models.sort(key="cost")'
        ],
        answer: 0,
        explain: 'sorted() returns a new list; the key lambda extracts the cost field. list.sort() takes a key function too, but mutates in place — and neither accepts a plain string field name.'
      },
      {
        q: 'Given items = [1, 2, 3, 4], what does first, *rest = items put in rest?',
        choices: ['[2, 3, 4]', '(2, 3, 4)', '4', '[1]'],
        answer: 0,
        explain: 'The starred name collects all remaining items into a new list; first gets 1 and rest gets [2, 3, 4].'
      },
      {
        q: 'Why can a tuple be used as a dict key while a list cannot?',
        choices: [
          'Tuples are immutable, so their hash never changes; lists are mutable and unhashable',
          'Tuples are always shorter than lists',
          'Lists are slower than tuples',
          'Dict keys must contain exactly two elements'
        ],
        answer: 0,
        explain: 'Dict keys must be hashable, which requires immutability. Since a list can change after insertion, its hash would become invalid, so lists are unhashable by design.'
      }
    ]
  },
  {
    day: 5,
    objectives: [
      'Model an Azure resource as a dict and read, add, and update its fields',
      'Iterate dicts with .items(), fetch safely with .get() defaults, and merge dicts with |',
      'Use sets to find duplicates and differences between two collections',
      'Count word frequencies with a dict and with collections.Counter'
    ],
    sections: [
      {
        heading: 'Dicts: modeling real data',
        body: 'A dict maps keys to values and is Python\'s answer to JSON — which is why every Azure SDK response you touch will feel like a dict. Keys must be hashable (strings, numbers, tuples); values can be anything, including other dicts and lists. Reading with d[key] raises KeyError when the key is missing, which is actually useful for required fields: fail loud, fail early, close to the real problem. Adding a field is assignment to a new key and updating is assignment to an existing one — identical syntax, which is why a typo in a key name silently creates a NEW key instead of raising an error. Model an Azure resource now; you will recognize this exact shape when you open a resource\'s JSON view in the Azure portal next month.',
        code: `python3
>>> resource = {"name": "ai103-hub", "sku": "S0", "region": "eastus"}
>>> resource["cost"] = 0.0            # add a field
>>> resource["region"] = "westus2"    # update a field
>>> resource["sku"]
'S0'
>>> resource["tags"]
Traceback (most recent call last):
  ...
KeyError: 'tags'`,
        codeLang: 'python'
      },
      {
        heading: 'Safe access, iteration, and merging',
        body: 'For optional fields, use .get(key, default) — it returns the default instead of raising, perfect for fields like tags that a resource may or may not have. Iterate with .items() to get (key, value) pairs and unpack them right in the for clause; .keys() and .values() exist too, but .items() is what you want 90% of the time. Merging is where modern Python shines: new = base | overrides builds a new dict where keys in overrides win and both originals survive, while base |= overrides mutates in place. This is exactly how you will layer deployment settings: a defaults dict, then environment-specific overrides on top. Note that | requires both operands to be dicts — it is not the older update() method with different spelling, though update() still works when you prefer it.',
        code: `python3
>>> defaults = {"region": "eastus", "sku": "S0", "retries": 3}
>>> overrides = {"region": "westus2"}
>>> config = defaults | overrides
>>> config
{'region': 'westus2', 'sku': 'S0', 'retries': 3}
>>> config.get("tags", [])           # safe optional access
[]
>>> for k, v in config.items():
...     print(f"{k:>8} = {v}")
  region = westus2
     sku = S0
 retries = 3
>>> response = {"choices": [{"message": {"content": "Hi!"}}]}
>>> response["choices"][0]["message"]["content"]   # nested access
'Hi!'
>>> response.get("usage", {}).get("total_tokens", 0)   # missing deep key, no crash
0`,
        codeLang: 'python'
      },
      {
        heading: 'Nested dicts: living in JSON land',
        body: 'Real API responses nest: a chat completion is a dict containing a list of dicts, each holding another dict of message fields. Access descends one bracket at a time — response["choices"][0]["message"]["content"] — and any wrong assumption about a level raises KeyError or TypeError immediately. For optional deep paths, chain .get() calls: usage = response.get("usage", {}).get("total_tokens", 0), which survives a missing usage block without crashing. The values returned by .keys(), .values(), and .items() are live VIEWS, not copies: they reflect later mutations of the dict, so wrap them in list() if you need a snapshot. Getting comfortable reading nested shapes now pays off on literally every Azure lab in this course.'
      },
      {
        heading: 'Sets: membership and deduplication',
        body: 'A set is an unordered collection of unique, hashable items. Membership testing (x in s) is effectively instant regardless of size, where a list scan gets slower as it grows — that is why sets are the right tool for allow-lists and seen-before checks. The operator algebra is the payoff: a & b is the intersection (in both), a - b is the difference (in a only), and a | b is the union (in either). Finding services used in two subscriptions, or tags required by policy but missing from a resource, becomes one readable line instead of nested loops. Duplicates are silently dropped on construction — handy for deduplication, surprising if you expected an error — and sets themselves are mutable, though their elements must be immutable.',
        code: `python3
>>> sub_a = {"openai", "search", "speech", "vision"}
>>> sub_b = {"search", "language", "openai"}
>>> sub_a & sub_b                    # in both
{'openai', 'search'}
>>> sub_a - sub_b                    # only in A
{'speech', 'vision'}
>>> sub_a | sub_b                    # anywhere
{'openai', 'search', 'speech', 'vision', 'language'}
>>> len({"gpt-4o", "gpt-4o"})        # dedup is silent
1`,
        codeLang: 'python'
      },
      {
        heading: 'Word frequency: dict first, then Counter',
        body: 'Counting is the canonical dict exercise and a pattern you will reuse for token statistics and error-code tallies. The manual version loops and does counts[w] = counts.get(w, 0) + 1 — read it as "old count or zero, plus one". Once you understand it, graduate to collections.Counter, a dict subclass purpose-built for counting that adds a most_common(n) method returning (item, count) tuples sorted high to low. Write wordfreq.py both ways so you see they agree; knowing the manual version matters because interviews and exams test whether you understand what Counter does under the hood. Counter also supports arithmetic — Counter(a) + Counter(b) sums counts — which is neat for merging usage tallies across days.',
        code: `# wordfreq.py — count words two ways
from collections import Counter

text = ("agent tool agent prompt agent tool "
        "prompt evaluation agent")

# the manual dict way
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print("dict:   ", counts)

# the Counter way
freq = Counter(text.split())
print("Counter:", freq.most_common(2))`,
        codeLang: 'python',
        output: `dict:    {'agent': 4, 'tool': 2, 'prompt': 2, 'evaluation': 1}
Counter: [('agent', 4), ('tool', 2)]`
      }
    ],
    pitfalls: [
      'Misspelling a key on assignment (resource["regoin"] = ...) silently creates a new key instead of updating — use consistent key names or constants for important fields.',
      'Using d[key] for optional fields and crashing with KeyError at runtime; reserve bracket access for fields that must exist, use .get() for the rest.',
      'Expecting sets to preserve insertion order or allow duplicates; if you need ordered unique items, dedup a list with list(dict.fromkeys(items)) instead.'
    ],
    examTie: 'AI-103 scenarios describe resources and deployments as JSON-like structures, and Foundry SDK responses arrive as nested dicts. Choosing between bracket access and .get(), and merging configuration dicts, are daily moves in the "plan" and "genai" lab domains.',
    quiz: [
      {
        q: 'What does resource.get("tags", []) do when "tags" is not in the dict?',
        choices: [
          'Returns [] without raising an exception',
          'Raises KeyError',
          'Adds "tags": [] to the dict and returns it',
          'Returns None'
        ],
        answer: 0,
        explain: '.get() returns the supplied default when the key is missing and never mutates the dict — unlike setdefault(), which would insert the key.'
      },
      {
        q: 'Given a = {"x": 1, "y": 2} and b = {"y": 99}, what is a | b?',
        choices: [
          "{'x': 1, 'y': 99}",
          "{'x': 1, 'y': 2}",
          "{'x': 1, 'y': [2, 99]}",
          "TypeError: unsupported operand"
        ],
        answer: 0,
        explain: 'Dict merge builds a new dict; on key conflicts the RIGHT operand wins, so y becomes 99. Both originals are unchanged.'
      },
      {
        q: 'Which expression finds services deployed in BOTH sub_a and sub_b sets?',
        choices: ['sub_a & sub_b', 'sub_a | sub_b', 'sub_a - sub_b', 'sub_a + sub_b'],
        answer: 0,
        explain: '& is intersection (items in both). | is union (either), - is difference (only in the left), and + is not defined for sets.'
      },
      {
        q: 'What does Counter("aab").most_common(1) return?',
        choices: [
          "[('a', 2)]",
          "['a']",
          "{'a': 2}",
          "[('b', 1)]"
        ],
        answer: 0,
        explain: 'Counter counts each item; most_common(1) returns a list of the top-1 (item, count) tuple, and "a" appears twice.'
      }
    ]
  },
  {
    day: 6,
    objectives: [
      'Map numeric scores to letter grades with an if/elif/else chain',
      'Refactor branching logic to structural pattern matching with match/case',
      'Apply truthiness rules to empty collections, None, and 0 in conditions',
      'Build a budget-alert script that classifies spend percentage as green, orange, or red'
    ],
    sections: [
      {
        heading: 'if/elif/else: ordered decision chains',
        body: 'Python evaluates an if/elif chain top to bottom and runs the FIRST branch whose condition is true — order is logic, not just style. For a grader, that means checking from the highest threshold down: if score >= 90 catches the A range, so the later elif score >= 80 only ever sees scores below 90. Putting conditions in the wrong order is the classic bug: if you check >= 60 first, every score above 60 gets labeled D and the remaining branches become dead code that never runs. End with a plain else as the catch-all so every input maps to exactly one outcome, and keep each branch small — a branch that grows past a few lines is a function waiting to be extracted.',
        code: `# grader.py — if/elif/else, highest threshold first
def letter_grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    else:
        return "F"

for s in [95, 82, 70, 61, 40]:
    print(s, "->", letter_grade(s))`,
        codeLang: 'python',
        output: `95 -> A
82 -> B
70 -> C
61 -> D
40 -> F`
      },
      {
        heading: 'match/case: structural pattern matching',
        body: 'Since Python 3.10, match/case compares a value against PATTERNS, not just equality. Literals match by value, a bare name like text captures whatever sits in that position, and _ is the explicit wildcard for "anything else". Guards — an if clause on a case — add conditions, and | combines alternative patterns in one case. Where match truly beats if/elif is destructuring: case {"role": "user", "content": text} checks a dict\'s shape AND pulls fields out of it in one step, which is exactly how you will dispatch on message roles and tool-call payloads in agent code. Remember two rules: match picks the first matching case just like if/elif, and a capture pattern swallows everything, so specific cases go first and the wildcard goes last.',
        code: `# dispatch.py — route chat messages by structure
def route(message):
    match message:
        case {"role": "system"}:
            return "configure the agent"
        case {"role": "user", "content": text} if len(text) > 100:
            return "long user query: chunk it"
        case {"role": "user", "content": text}:
            return f"answer: {text!r}"
        case {"role": "assistant", "tool_calls": calls}:
            return f"run {len(calls)} tool call(s)"
        case _:
            return "unknown message shape"

msgs = [
    {"role": "system"},
    {"role": "user", "content": "hi"},
    {"role": "assistant", "tool_calls": ["get_weather"]},
]
for m in msgs:
    print(route(m))`,
        codeLang: 'python',
        output: `configure the agent
answer: 'hi'
run 1 tool call(s)`
      },
      {
        heading: 'Truthiness: what counts as false',
        body: 'Every Python object has a truth value, and conditions use it implicitly — if items: never mentions len() but works because an empty list is falsy. The falsy set is small and worth memorizing: None, False, 0, 0.0, "", and empty containers ([], {}, set(), ()); everything else is truthy, including [0] and the string "0". This enables idioms like if items: instead of if len(items) > 0:, and value = arg or default to fall back when arg is empty. Two traps matter in practice: 0 is falsy, so if count: silently skips a legitimate count of zero — test if count is not None: when zero is meaningful — and a function returning None versus an empty list behaves identically in a boolean check even though they mean different things. Comparisons also chain in Python: 70 <= pct < 90 reads exactly like the math it expresses.',
        code: `python3
>>> for v in [None, 0, 0.0, "", [], {}, [0], "0", -1]:
...     print(f"{v!r:>8} -> {bool(v)}")
    None -> False
       0 -> False
     0.0 -> False
      '' -> False
      [] -> False
      {} -> False
     [0] -> True
     '0' -> True
      -1 -> True
>>> name = "" or "anonymous"     # fallback idiom
>>> name
'anonymous'
>>> pct = 80
>>> 70 <= pct < 90               # chained comparison
True
>>> level = "RED" if pct >= 90 else "OK"   # conditional expression
>>> level
'OK'
>>> cached = ""
>>> cached or "fetched fresh"    # or returns an operand, short-circuits
'fetched fresh'
>>> user = None
>>> user is not None and user.is_admin     # second half never runs
False`,
        codeLang: 'python'
      },
      {
        heading: 'One-line branching and short-circuit logic',
        body: 'Python has a conditional expression — value_if_true if condition else value_if_false — for picking between two values inline, like level = "RED" if pct >= 90 else "OK". Use it for simple either/or assignments; the moment the logic needs three branches or side effects, a real if statement is clearer. The boolean operators and and or SHORT-CIRCUIT: they stop evaluating as soon as the answer is known, and they return one of the operand values rather than a strict True/False. That is why fallback = cached or fetch_default() works — if cached is truthy it is returned and fetch_default() never runs. Short-circuiting also guards against errors: if user is not None and user.is_admin avoids touching an attribute on None, because the second half only runs when the first is true.'
      },
      {
        heading: 'Build the budget-alert script',
        body: 'Tie it together with something you will actually use: you have a $150/month Azure budget for this course, and overspending on model deployments is the number one student mistake. budget_alert.py classifies current spend as a percentage of budget: under 70% is green, 70–89% is orange, and 90% and above is red — the same threshold conventions Azure cost alerts use. The function takes an optional budget parameter defaulting to 150.0, which previews day 9\'s default-argument lesson and keeps the script reusable if your budget changes. Notice the if/elif order handles boundaries correctly — exactly 70.0 lands in ORANGE — and float percentages make the :.1f format spec earn its keep.',
        code: `# budget_alert.py — classify Azure spend against your \$150 budget
def budget_status(spent, budget=150.0):
    pct = spent / budget * 100
    if pct < 70:
        level = "GREEN"
    elif pct < 90:
        level = "ORANGE"
    else:
        level = "RED"
    return f"{level}: \${spent:,.2f} of \${budget:,.2f} ({pct:.1f}%)"

for spend in [45.0, 120.0, 148.5]:
    print(budget_status(spend))`,
        codeLang: 'python',
        output: `GREEN: $45.00 of $150.00 (30.0%)
ORANGE: $120.00 of $150.00 (80.0%)
RED: $148.50 of $150.00 (99.0%)`
      }
    ],
    pitfalls: [
      'Ordering an if/elif chain from lowest threshold upward so the first branch swallows everything — always check the most specific or highest condition first.',
      'Writing match cases where a bare capture name sits above more specific patterns, making them unreachable; put literals and structured cases first, _ last.',
      'Using if value: when 0 is a legitimate value (token counts, retry attempts); None and 0 are both falsy but mean very different things — test is not None explicitly.'
    ],
    examTie: 'AI-103 agent labs route messages and tool calls by shape — precisely what match/case destructuring does — and cost-management questions in the plan domain expect you to reason about budget thresholds and alert conditions like the ones you coded today.',
    quiz: [
      {
        q: 'In a grader written as if score >= 60: "D" elif score >= 90: "A" ..., what does a score of 95 get?',
        choices: ['"D"', '"A"', '"B"', 'An exception'],
        answer: 0,
        explain: 'The chain runs the first true branch; 95 >= 60 is true, so it returns "D" and never reaches the A check. Order thresholds highest-first.'
      },
      {
        q: 'In match/case, what does the pattern {"role": "user", "content": text} do when it matches?',
        choices: [
          'Matches dicts containing those keys and binds the content value to the name text',
          'Creates a new dict with role "user"',
          'Matches only dicts with exactly two keys',
          'Compares text for equality with the dict'
        ],
        answer: 0,
        explain: 'Mapping patterns check that the listed keys exist (extra keys are allowed) and capture values into the bare names used in the pattern.'
      },
      {
        q: 'Which of these values is TRUTHY in Python?',
        choices: ['[0]', '0', '""', '{}'],
        answer: 0,
        explain: 'A list containing zero is a non-empty container, so it is truthy. Bare 0, the empty string, and the empty dict are all falsy.'
      },
      {
        q: 'Your retry counter uses if attempts: to decide whether to log. Why is that risky?',
        choices: [
          'When attempts is 0 the condition is falsy, so a legitimate zero is treated the same as "no data"',
          'Integers cannot be used in conditions',
          'It runs slower than len()',
          '0 raises a TypeError in boolean context'
        ],
        answer: 0,
        explain: '0 is falsy, so if attempts: cannot distinguish "zero attempts" from None. Use if attempts is not None: when zero carries meaning.'
      }
    ]
  },
  {
    day: 7,
    objectives: [
      'Re-derive three week-1 exercises from memory to expose retention gaps',
      'Author a 10-question self-quiz spanning types, strings, lists, dicts, and control flow',
      'Diagnose weak spots and re-study the matching tutorial section',
      'Verify week-1 mastery with a runnable assertion checklist'
    ],
    sections: [
      {
        heading: 'Why review beats re-reading',
        body: 'Re-reading your notes feels productive but mostly builds familiarity, not recall — and the AI-103 exam tests recall under time pressure. Retrieval practice, producing an answer from memory and then checking it, is the study technique with the strongest evidence behind it, and it is uncomfortable precisely because it works. Today is deliberately lighter (1.5 hours): you will redo three earlier exercises cold, write your own quiz, and run an assertion checklist. Writing questions is itself a powerful move, because writing a plausible wrong answer forces you to understand the misconception it targets. Treat every wrong answer today as a gift: a gap found on day 7 costs minutes to fix, while the same gap found on day 89 could cost you the exam.',
      },
      {
        heading: 'Redo three exercises cold',
        body: 'Pick one exercise each from days 2–4 — for example the temperature converter, the f-string report line, and sorting a list of dicts by cost. Close your old files (no peeking) and rewrite each from scratch in review_redo.py, then compare against the originals: differences in STYLE are fine, but differences in BEHAVIOR are your weak spots. If you cannot reproduce the sorted() key lambda from memory, that tells you exactly which day-4 section to re-read tonight. Struggle is the point here — the effort of retrieval is what consolidates the memory, so do not bail out to your old code the moment you feel stuck; give each exercise a genuine ten-minute attempt before you look.',
        code: `# review_redo.py — rewrite from memory, then compare
# 1) temperature converter (day 2)
celsius = 37.0
print(f"{celsius} C = {celsius * 9 / 5 + 32} F")

# 2) formatted report line (day 3)
stats = {"topic": "Retrieval", "hours": 1.5, "score": 88}
print(f"{stats['topic']:<12}{stats['hours']:>5.1f} h  {stats['score']:>3}%")

# 3) sort dicts by cost, cheapest first (day 4)
models = [{"name": "gpt-4o", "cost": 2.5},
          {"name": "gpt-4o-mini", "cost": 0.15}]
print(sorted(models, key=lambda m: m["cost"])[0]["name"])`,
        codeLang: 'python',
        output: `37.0 C = 98.6 F
Retrieval     1.5 h   88%
gpt-4o-mini`
      },
      {
        heading: 'Write your 10-question self-quiz',
        body: 'Author ten questions: two each on types, strings, lists, dicts, and control flow. A good self-quiz question has one clearly correct answer and distractors built from real misconceptions — int() rounding, slice stop exclusion, append returning None — the exact traps you met this week. Store the questions as data (a list of dicts) and write a runner that asks each one and scores you; the runner itself is a synthesis exercise using dicts, lists, iteration, f-strings, and if/else all at once. Aim for 8/10 or better, but take the quiz a full day AFTER writing it — scoring yourself immediately is meaningless because the answers are still sitting in short-term memory.',
        code: `# self_quiz.py — author 10 questions as data, then run them
QUESTIONS = [
    {"q": "int(9.99) returns?", "choices": ["9", "10", "Error"], "a": 0},
    {"q": "'abc'[::-1] returns?", "choices": ["cba", "abc", "ab"], "a": 0},
    {"q": "list.append returns?", "choices": ["None", "the list", "the item"], "a": 0},
    {"q": "d.get('x', 0) on missing key?", "choices": ["0", "KeyError", "None"], "a": 0},
    {"q": "bool('False') is?", "choices": ["True", "False", "Error"], "a": 0},
    # ... add 5 more of your own covering the same five topics
]

score = 0
for i, item in enumerate(QUESTIONS, 1):
    print(f"Q{i}: {item['q']}")
    for j, c in enumerate(item["choices"]):
        print(f"   {j}: {c}")
    pick = int(input("Your answer (0-2): "))
    if pick == item["a"]:
        score += 1
print(f"Score: {score}/{len(QUESTIONS)}")`,
        codeLang: 'python'
      },
      {
        heading: 'Build your spaced-repetition loop',
        body: 'One review is not a system; a schedule is. Keep your self_quiz.py file and append ten new questions every week, so by week 12 you hold a 120-question personal bank covering the whole course. Re-take the cumulative quiz on a spaced schedule — after 1 day, 3 days, then weekly — and spend your limited study time on the questions you get wrong rather than the ones you already know. Log your hours as you go (a simple text file or the app\'s tracker works) because the log is what tells you whether the 90-day plan is on pace. This loop — learn, retrieve, diagnose, re-study — is the same loop you will apply to practice exams in phase 3, so build the habit while the material is easy.',
      },
      {
        heading: 'Run the mastery checklist',
        body: 'Finish with an objective gate: week1_check.py encodes the week-1 outcomes as assertions, so passing is not a matter of mood. If any assert fails, Python raises AssertionError with the exact line number, and that line maps back to a day: types (day 2), strings (day 3), sequences (day 4), dicts and sets (day 5), control flow (day 6). Assertions are also your first taste of automated testing, which grows into pytest on day 11 — notice how each assert reads like a tiny specification. When the script prints its success line, log your 1.5 hours, mark the week-1 tasks complete in the tracker, and take the evening off: rest is part of the spacing effect, not a reward for it.',
        code: `# week1_check.py — objective week-1 mastery gate
# day 2: types and conversion
assert int(9.99) == 9 and isinstance(10 / 2, float)
assert bool("False") is True

# day 3: strings and f-strings
assert "foundry"[1:5] == "ound"
assert f"{1234567.891:,.2f}" == "1,234,567.89"

# day 4: lists, sorting, unpacking
nums = [3, 1, 2]
assert sorted(nums) == [1, 2, 3] and nums == [3, 1, 2]
first, *rest = [1, 2, 3]
assert first == 1 and rest == [2, 3]

# day 5: dicts and sets
cfg = {"region": "eastus"} | {"region": "westus2"}
assert cfg["region"] == "westus2" and cfg.get("tags", []) == []
assert {"a", "b"} & {"b", "c"} == {"b"}

# day 6: control flow and truthiness
def grade(s):
    return "A" if s >= 90 else "B" if s >= 80 else "F"
assert grade(91) == "A" and grade(85) == "B" and grade(10) == "F"
assert not [] and [0]

print("Week 1: all checks passed")`,
        codeLang: 'python',
        output: `Week 1: all checks passed`
      }
    ],
    pitfalls: [
      'Re-reading notes instead of retrieving from memory; familiarity feels like knowledge but collapses under exam pressure.',
      'Taking your self-quiz immediately after writing it — short-term memory inflates your score and hides real gaps. Wait a day.',
      'Skipping the redo-cold step because "I already did that once"; the second, unaided attempt is where consolidation happens.'
    ],
    examTie: 'AI-103 is a scenario exam: you must recall SDK patterns and service behaviors without references. Building the retrieval-practice habit now — and a personal quiz bank you will extend for 12 more weeks — directly trains the recall the exam measures across all five domains.',
    quiz: [
      {
        q: 'Why is rewriting an exercise from memory more effective than re-reading your old solution?',
        choices: [
          'Retrieval practice forces recall, which strengthens memory far more than passive review',
          'It takes less time than re-reading',
          'Old code files degrade on disk over time',
          'Re-reading is impossible once a file is saved'
        ],
        answer: 0,
        explain: 'The testing effect is one of the most replicated findings in learning science: effortful recall consolidates memory; recognition from re-reading does not.'
      },
      {
        q: 'What happens when an assert statement fails in week1_check.py?',
        choices: [
          'Python raises AssertionError and reports the file and line number',
          'The script prints a warning and continues',
          'The failing line is silently skipped',
          'Python exits with code 0'
        ],
        answer: 0,
        explain: 'A failed assert raises AssertionError immediately with a traceback pointing at the exact line — which is why asserts make good self-check gates.'
      },
      {
        q: 'A self-quiz distractor like "int(9.99) returns 10" is useful because it:',
        choices: [
          'Targets the real misconception that int() rounds instead of truncates',
          'Makes the quiz harder to grade',
          'Is always the correct answer',
          'Tests your typing speed'
        ],
        answer: 0,
        explain: 'Good distractors encode common errors. If a wrong option tempts you, you have found a genuine gap; writing it proves you understand the misconception.'
      },
      {
        q: 'You scored 5/10 on your self-quiz, all misses in dicts. What is the best next move?',
        choices: [
          'Re-do the day 5 sections and exercises, then retake the quiz tomorrow',
          'Move on — week 2 will cover it anyway',
          'Rewrite the quiz with easier questions',
          'Take the quiz again immediately until you score 10/10'
        ],
        answer: 0,
        explain: 'The quiz located the gap; fix the cause (re-study day 5), then retest after a delay so the retake measures memory, not recency.'
      }
    ]
  }
];
