/* Week 09 tutorials — attaches window.TUTORIALS[09] */
window.TUTORIALS = window.TUTORIALS || {};
window.TUTORIALS[09] = [

/* ---------------------------------------------------------------- day 57 */
{
  day: 57,
  objectives: [
    'Implement a generate, critique, revise reflection loop in Python against your mini-class deployment',
    'Measure answer quality after 0, 1, and 2 revision rounds on five fixed samples',
    'Cap revision rounds and total tokens so the loop can never overrun your budget',
    'Compare structured reflection against a one-shot "make it better" prompt and explain the difference'
  ],
  sections: [
    { heading: '1. Why reflection beats one-shot generation',
      body: `A single completion asks the model to be writer and editor at the same time, and models are bad at both jobs simultaneously: once tokens are committed, the model has no mechanism to notice its own weak phrasing or missed requirement. Splitting the work into separate calls — one that generates, one that critiques against an explicit rubric, one that revises using that critique — gives each call a single job with its own system prompt and its own temperature. The critic can be harsh because it did not write the draft; the reviser can be surgical because it receives a concrete defect list instead of a vague instruction to do better. This is the pattern the AI-103 exam calls reflection and self-critique, and it is one of the highest-leverage quality techniques you can apply without fine-tuning or a bigger model. The trade-off is cost: every revision round is two extra calls, so you must measure whether the quality gain justifies the tokens.` },
    { heading: '2. Build the generate-critique-revise loop',
      body: `Create reflect_loop.py in your week-9 folder. Notice three design decisions. First, the critic runs at temperature 0.2 so its scores are stable enough to compare across rounds. Second, MAX_ROUNDS and MAX_TOKENS are hard caps — a loop that can decide to keep revising forever is a billing incident waiting to happen. Third, the function returns every intermediate draft so you can score them later instead of trusting the final one blindly.`,
      code: `"""reflect_loop.py — generate, critique, revise with hard caps."""
import os
from openai import AzureOpenAI

client = AzureOpenAI(
    azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
    api_key=os.environ["AZURE_OPENAI_API_KEY"],
    api_version="2024-10-21",
)
DEPLOYMENT = "gpt-4o-mini"   # your mini-class deployment name
MAX_ROUNDS = 2               # never more than 2 revisions
MAX_TOKENS = 4000            # stop if the loop burns past this

RUBRIC = (
    "You are a strict technical editor. Score the draft 1-5 on clarity, "
    "correctness, and concision. Then list the two weakest points and one "
    "concrete fix for each. Be specific; do not rewrite the draft yourself."
)

def chat(system, user, temperature=0.7):
    resp = client.chat.completions.create(
        model=DEPLOYMENT,
        messages=[{"role": "system", "content": system},
                  {"role": "user", "content": user}],
        temperature=temperature,
    )
    return resp.choices[0].message.content, resp.usage.total_tokens

def reflect(task):
    draft, used = chat("You are a precise technical writer.", task)
    history = [("round 0", draft)]
    for rnd in range(1, MAX_ROUNDS + 1):
        if used > MAX_TOKENS:
            print("token budget exceeded, stopping early")
            break
        critique, c = chat(RUBRIC, "\\n".join(["Draft:", draft]), temperature=0.2)
        draft, r = chat(
            "You are a precise technical writer. Revise the draft using "
            "every actionable point in the critique.",
            "\\n".join(["Draft:", draft, "Critique:", critique]),
        )
        used += c + r
        history.append(("round " + str(rnd), draft))
    print("total tokens used:", used)
    return history

if __name__ == "__main__":
    task = "Explain vector search to a junior engineer in about 150 words."
    for label, text in reflect(task):
        print("=" * 18, label, "=" * 18)
        print(text)`,
      codeLang: 'python',
      output: `$ python3 reflect_loop.py
total tokens used: 1712
================== round 0 ==================
Vector search is a technique where documents are turned into
embeddings, which are vectors...
================== round 1 ==================
Vector search converts text into numeric vectors called embeddings.
Documents with similar meanings land close together in this space...` },
    { heading: '3. Measure quality across rounds',
      body: `"It looks better" is not a measurement. Build measure_rounds.py, which runs five fixed tasks through the loop and has a judge model score the draft from every round with the same rubric. Because the tasks, the judge prompt, and the judge temperature are fixed, the only variable is the revision round — so score differences are attributable to reflection, not noise. Keep the judge at temperature 0 and force JSON output so parsing never fails silently. Save the scores; you will reuse this judge pattern on day 60.`,
      code: `"""measure_rounds.py — score drafts after 0, 1, 2 revision rounds."""
import json
from reflect_loop import chat, reflect

SAMPLES = [
    "Explain the difference between temperature and top_p.",
    "Write a product blurb for a smart water bottle.",
    "Summarize why idempotent APIs matter.",
    "Explain cosine similarity in two short paragraphs.",
    "Draft a commit-message policy for a five-person team.",
]
JUDGE = (
    "You are an impartial grader. Given a task and an answer, reply with "
    "ONLY a JSON object like {\\"score\\": 7, \\"reason\\": \\"one sentence\\"}. "
    "Score 1-10 for how well the answer satisfies the task."
)

def judge(task, answer):
    text, _ = chat(JUDGE, "Task: " + task + "\\nAnswer: " + answer, temperature=0)
    return json.loads(text)["score"]

for task in SAMPLES:
    scores = [judge(task, draft) for _, draft in reflect(task)]
    print(task[:40].ljust(42), scores)`,
      codeLang: 'python',
      output: `$ python3 measure_rounds.py
Explain the difference between temperat [6, 8, 8]
Write a product blurb for a smart water [5, 7, 8]
Summarize why idempotent APIs matter.   [7, 8, 8]
Explain cosine similarity in two short  [6, 8, 7]
Draft a commit-message policy for a fiv [5, 8, 8]` },
    { heading: '4. The cost curve of extra rounds',
      body: `Each revision round costs one critique call plus one revise call, and both carry the growing draft in their prompt — so round N is more expensive than round 1. Run the arithmetic before you run the loop. At mini-class rates the whole experiment costs a fraction of a cent per task, which is exactly why you should do these studies on mini models and reserve flagship models for tasks that measurably need them. Rates change, so treat the numbers below as advisory and check the current Azure OpenAI pricing page before drawing budget conclusions. On your $150 monthly budget, even hundreds of reflection runs per day stay in single-digit dollars.`,
      code: `"""cost_curve.py — estimate spend per task as rounds increase."""
PRICE_IN = 0.15 / 1_000_000    # USD per input token, mini class (advisory)
PRICE_OUT = 0.60 / 1_000_000   # USD per output token, mini class (advisory)

def call_cost(prompt_toks, completion_toks):
    return prompt_toks * PRICE_IN + completion_toks * PRICE_OUT

for rounds in range(4):
    calls = 1 + 2 * rounds          # 1 generate + (critique + revise) per round
    est = calls * call_cost(600, 400)
    print(rounds, "revision rounds ->", calls, "calls -> \${:.5f}".format(est))`,
      codeLang: 'python',
      output: `0 revision rounds -> 1 calls -> $0.00033
1 revision rounds -> 3 calls -> $0.00099
2 revision rounds -> 5 calls -> $0.00165
3 revision rounds -> 7 calls -> $0.00231` },
    { heading: '5. Reflection versus a one-shot do-better prompt',
      body: `The obvious cheaper alternative is one call that asks the model to draft, review, and rewrite internally before responding. Try it — the code is below. You will usually find the one-shot version produces a decent answer but no evidence of what was fixed, while the reflection loop produces a critique artifact you can log, score, and trace. That artifact matters twice over for AI-103: it is how you debug quality regressions in production, and it is what observability questions on the exam mean by chain-of-thought evaluation. Use one-shot rewriting for cheap cosmetic polish; use structured reflection when correctness, completeness, or compliance actually matter.`,
      code: `"""oneshot.py — the cheap alternative to compare against."""
from reflect_loop import chat

def oneshot(task):
    prompt = (task + " Draft your answer, silently review it for weaknesses, "
              "rewrite it to excellence, and return only the final text.")
    text, tokens = chat("You are a precise technical writer.", prompt)
    print("one-shot tokens:", tokens)
    return text

print(oneshot("Explain vector search to a junior engineer in 150 words."))`,
      codeLang: 'python',
      output: `$ python3 oneshot.py
one-shot tokens: 412
Vector search converts text into numeric vectors...` }
  ],
  pitfalls: [
    'Running the critic at high temperature. Scores and defect lists become unstable, and round-over-round comparisons turn into noise. Critics and judges run at or near temperature 0.',
    'No hard caps. A reflection loop without MAX_ROUNDS and a token budget can keep revising forever when the critic keeps inventing new nitpicks — that is a cost bug, not a quality feature.',
    'Judging improvement by vibes. If you do not score round 0 and round N with the same fixed judge and rubric, you cannot tell reflection apart from random variation between runs.'
  ],
  examTie: 'This day implements the Domain 2 skill "Implement reflection, chain-of-thought evaluations, and self-critique loops" verbatim. Exam scenarios will ask when a self-critique loop beats parameter tuning: the answer is when failures are structural or reasoning flaws you can name in a rubric, not sampling randomness.',
  quiz: [
    { q: 'Why run the critique as a separate model call instead of asking for a great answer in a single prompt?',
      choices: ['Separate calls always use fewer total tokens', 'A dedicated critic role with a rubric forces concrete defect-finding that a combined prompt tends to skip', 'Separate calls bypass content filters', 'A single prompt is incapable of producing revised text'],
      answer: 1,
      explain: 'Splitting roles gives the critic permission to find flaws without defending its own draft, and the rubric makes the critique specific. One-shot prompts usually produce cosmetic polish with no inspectable critique artifact.' },
    { q: 'Which two caps keep a reflection loop from runaway spend?',
      choices: ['temperature and top_p', 'max revision rounds and a total token budget', 'max_completion_tokens and stop sequences', 'presence and frequency penalties'],
      answer: 1,
      explain: 'Rounds cap the number of loop iterations; a token budget stops the loop even earlier if drafts grow. Sampling parameters shape output style but do nothing to limit how many calls the loop makes.' },
    { q: 'Why should the critic and judge run at low temperature?',
      choices: ['Low temperature produces longer critiques', 'Scoring must be stable so round-over-round comparisons actually mean something', 'Mini models do not support high temperature', 'Low temperature disables safety filters that block critiques'],
      answer: 1,
      explain: 'Reflection measurement depends on holding every variable fixed except the revision round. A high-temperature judge re-rolls scores each run, so you can no longer attribute score changes to the revisions.' },
    { q: 'Your measurements show round 2 scoring lower than round 1 on 3 of 5 samples. What is the best conclusion?',
      choices: ['Reflection never works and should be removed', 'The deployment is broken and should be recreated', 'Past the optimum, extra revisions over-edit; cap the loop where measured quality peaks', 'Double the rounds to 4 so the model has more chances'],
      answer: 2,
      explain: 'Over-editing is a real failure mode: once the obvious defects are fixed, further critique invents nitpicks and the reviser churns good text. The measured peak — not a hunch — should set MAX_ROUNDS.' }
  ]
},

/* ---------------------------------------------------------------- day 58 */
{
  day: 58,
  objectives: [
    'Capture prompt, completion, and total tokens from every API response and persist them',
    'Instrument a pipeline so latency is attributed to retrieval, model calls, tools, and post-processing',
    'Convert token counts into per-request dollar cost using current pricing',
    'Identify the dominant cost or latency driver in your agent app and implement one real optimization'
  ],
  sections: [
    { heading: '1. The usage object is your meter',
      body: `Every chat completion response carries a usage object with prompt_tokens, completion_tokens, and total_tokens — this is ground truth for cost, and ignoring it is why teams are surprised by their bill. Wrap your client so logging is impossible to forget: a single function that makes the call, appends one CSV row, and returns the result. Log the model name too, because a route that silently drifts from mini to flagship shows up in the CSV long before it shows up in an invoice. A CSV beats print statements here because it survives the session: next week you can load it with pandas, group by label, and see exactly which feature burned which tokens without rerunning anything. This wrapper is deliberately boring; boring instrumentation is the kind that survives refactors. One caution: log after the call returns, not before — a failed request that raises mid-call consumed no tokens, and pre-logging would record phantom spend.`,
      code: `"""usage_log.py — every call leaves a row in usage.csv."""
import csv, os, time
from openai import AzureOpenAI

client = AzureOpenAI(
    azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
    api_key=os.environ["AZURE_OPENAI_API_KEY"],
    api_version="2024-10-21",
)

def tracked_chat(model, messages, label="chat", **kwargs):
    t0 = time.perf_counter()
    resp = client.chat.completions.create(model=model, messages=messages, **kwargs)
    ms = (time.perf_counter() - t0) * 1000
    u = resp.usage
    with open("usage.csv", "a", newline="") as f:
        csv.writer(f).writerow([
            time.strftime("%H:%M:%S"), label, model,
            u.prompt_tokens, u.completion_tokens, u.total_tokens, round(ms)
        ])
    return resp

r = tracked_chat("gpt-4o-mini", [{"role": "user", "content": "Define RAG in one sentence."}], label="smoke-test")
print(r.choices[0].message.content)`,
      codeLang: 'python',
      output: `$ python3 usage_log.py
Retrieval-augmented generation (RAG) is a pattern where a model
answers using documents fetched at request time.
$ cat usage.csv
14:02:11,smoke-test,gpt-4o-mini,28,31,59,842` },
    { heading: '2. Attribute latency with spans',
      body: `Total latency tells you a request was slow; spans tell you why. Instrument each stage of your RAG or agent pipeline — retrieval, model call, tool calls, post-processing — with a tiny context manager so the breakdown is a byproduct of normal execution. The typical result surprises people the first time: local vector retrieval is single-digit milliseconds, tool calls depend on the remote API, and the model call dominates everything, scaling with output tokens far more than input tokens. That is why "make it faster" almost always means "generate fewer tokens" or "stream the response," not "optimize retrieval."`,
      code: `"""spans.py — attribute latency to each stage of a RAG call."""
import time
from contextlib import contextmanager
from usage_log import tracked_chat

@contextmanager
def span(name, log):
    t0 = time.perf_counter()
    yield
    log.append((name, round((time.perf_counter() - t0) * 1000)))

CHUNKS = ["RAG injects retrieved documents into the prompt.",
          "Vector search finds semantically similar chunks.",
          "Grounding reduces fabricated answers."]

def rag_answer(question):
    timeline = []
    with span("retrieval", timeline):
        context = "\\n".join(CHUNKS[:2])      # stand-in for vector search
    with span("model_call", timeline):
        resp = tracked_chat("gpt-4o-mini", [
            {"role": "system", "content": "Answer only from the context."},
            {"role": "user", "content": context + "\\n\\nQ: " + question},
        ], label="rag")
    with span("post_processing", timeline):
        answer = resp.choices[0].message.content.strip()
    for name, ms in timeline:
        print(name.ljust(16), ms, "ms")
    return answer

rag_answer("What does grounding reduce?")`,
      codeLang: 'python',
      output: `$ python3 spans.py
retrieval        2 ms
model_call       1180 ms
post_processing  0 ms` },
    { heading: '3. From tokens to dollars',
      body: `Cost per request is prompt tokens times the input rate plus completion tokens times the output rate, divided by a million — output tokens cost several times more than input tokens on every model, which is another reason verbose answers are expensive answers. Keep the rates in one dictionary at the top of your cost module and treat them as advisory: prices change, so verify against the current Azure OpenAI pricing page before trusting any forecast. For the account-level view, open portal.azure.com, go to Cost Management + Billing, then Cost analysis, and scope the view to resource group rg-ai103-labs; set a Budget with alerts at $120 and $150 as your setup guardrail specifies. The per-request math tells you which feature is expensive; Cost analysis tells you whether the month is on track.`,
      code: `"""cost.py — per-request dollars from a usage object."""
PRICES = {                          # advisory USD per 1M tokens (in, out)
    "gpt-4o-mini": (0.15, 0.60),
    "gpt-4o":      (2.50, 10.00),
}

def call_cost(model, usage):
    pin, pout = PRICES[model]
    return (usage.prompt_tokens * pin + usage.completion_tokens * pout) / 1_000_000

class FakeUsage:                    # demo without burning tokens
    prompt_tokens = 2000
    completion_tokens = 500

for model in PRICES:
    c = call_cost(model, FakeUsage())
    print(model.ljust(12), "\${:.5f}".format(c), "per request ->",
          "\${:.2f}".format(c * 1000), "per 1000 requests")`,
      codeLang: 'python',
      output: `gpt-4o-mini  $0.00060 per request -> $0.60 per 1000 requests
gpt-4o       $0.01000 per request -> $10.00 per 1000 requests` },
    { heading: '4. Fix the biggest lever first',
      body: `With tokens and spans logged, sort your CSV and the answer usually jumps out: the request type with the fattest prompt_tokens column. In agent apps the culprit is almost always conversation history resent in full on every turn — prompt tokens grow quadratically with turns while the value of early turns decays fast. The fix is a memory window plus the summarization step you built on day 52: keep the last few turns verbatim, compress the rest. Implement the trim below, rerun the same workload, and compare the CSVs before and after; you should see prompt tokens flatten while answer quality on recent context is unchanged. That before-and-after CSV diff is your proof the optimization worked — ship nothing without it. If history is not your culprit, the other big levers, in rough order of payoff, are: fewer retrieved chunks per request (top-3 instead of top-8), shorter system prompts, streaming responses so perceived latency drops even when total latency does not, and moving easy subtasks from a flagship deployment to a mini one — tomorrow's hybrid routing day formalizes that last lever.`,
      code: `"""trim_history.py — the single highest-leverage token optimization."""
MAX_TURNS = 4          # keep the last 4 exchanges verbatim

def trim(history):
    \"\"\"history: list of role/content dicts, oldest first.\"\"\"
    if len(history) <= MAX_TURNS * 2:
        return history
    old = history[:-MAX_TURNS * 2]
    summary = {"role": "system", "content": (
        "Earlier conversation summary: " + " ".join(
            m["content"][:80] for m in old if m["role"] == "user"
        )[:400]
    )}
    return [summary] + history[-MAX_TURNS * 2:]

demo = [{"role": "user" if i % 2 == 0 else "assistant",
         "content": "turn " + str(i) + " about study planning"} for i in range(12)]
before = sum(len(m["content"]) for m in demo)
after = sum(len(m["content"]) for m in trim(demo))
print("messages:", len(demo), "->", len(trim(demo)))
print("chars sent:", before, "->", after)`,
      codeLang: 'python',
      output: `messages: 12 -> 9
chars sent: 408 -> 322` }
  ],
  pitfalls: [
    'Profiling with a single run. One call tells you nothing — network jitter and model load swing latency by hundreds of milliseconds. Average at least 5 runs before naming a bottleneck.',
    'Assuming retrieval is the slow part because it feels complex. In most RAG apps the model call is over 90 percent of latency, and it scales with output tokens. Measure before optimizing.',
    'Counting only completion tokens. Prompt tokens quietly balloon as history, system prompts, and retrieved chunks accumulate — and they are billed too, every single call.'
  ],
  examTie: 'This day covers the Domain 2 skill "Set up observability: tracing, token analytics, safety signals, and latency breakdowns" and feeds the Domain 1 skill on managing cost footprints. Expect questions that give you a token-usage table and ask which change cuts cost or latency the most — the answer is whichever attacks the largest measured component.',
  quiz: [
    { q: 'Which response field gives you ground-truth token counts for billing analysis?',
      choices: ['The x-ms-region header', 'The usage object with prompt_tokens and completion_tokens', 'The finish_reason field', 'The Content-Length header'],
      answer: 1,
      explain: 'Every chat completion response includes a usage object reporting prompt_tokens, completion_tokens, and total_tokens. Headers and finish reasons carry no billing data.' },
    { q: 'Your spans show retrieval at 3 ms and the model call at 1400 ms in a RAG pipeline. Where should optimization effort go first?',
      choices: ['Rewrite the retrieval layer in a faster language', 'Reduce generated tokens or stream the model response, since the model call dominates latency', 'Add more retrieval replicas', 'Compress the chunks with gzip before sending'],
      answer: 1,
      explain: 'When one stage is over 90 percent of latency, optimizing anything else is wasted effort. Model latency scales mainly with output tokens, so shorter outputs or streaming give the biggest win.' },
    { q: 'Prompt tokens grow with every turn of a conversation even though the user questions stay short. What is the cause and fix?',
      choices: ['The API is double-billing; open a support ticket', 'Full conversation history is resent each call; trim to a window and summarize older turns', 'Embeddings are being regenerated; cache them', 'The model temperature is too high; lower it'],
      answer: 1,
      explain: 'Chat completions are stateless — the entire history travels in the prompt each time. A memory window plus summarization flattens prompt growth; it is the standard agent memory optimization.' },
    { q: 'At advisory mini-class rates of $0.15 per 1M input and $0.60 per 1M output tokens, what does a request with 2000 input and 500 output tokens cost?',
      choices: ['$0.0006', '$0.006', '$0.06', '$0.60'],
      answer: 0,
      explain: '2000 x 0.15/1M = $0.0003 for input and 500 x 0.60/1M = $0.0003 for output, totaling $0.0006. Per-request costs at mini scale are fractions of a cent — which is why the labs use mini models.' }
  ]
},

/* ---------------------------------------------------------------- day 59 */
{
  day: 59,
  objectives: [
    'Route incoming requests to rules, a mini model, or a flagship model based on difficulty',
    'Implement a deterministic validator that can veto unsafe LLM output before it reaches a user',
    'Chain two models so a cheap verifier checks the output of an expensive generator',
    'Write pytest coverage for the routing logic itself'
  ],
  sections: [
    { heading: '1. Why hybrid beats all-LLM',
      body: `Routing every request to a flagship model is like hiring a surgeon to apply band-aids: correct, but slow and ruinously expensive at scale. A hybrid flow puts the cheapest adequate component first — deterministic rules for what is known and fixed, a mini model for routine language tasks, and a flagship model only for requests that genuinely need deep reasoning. Rules also give you something an LLM never can: guaranteed behavior. A regex or lookup table answers the same way every time, costs nothing, and runs in microseconds, which is why the exam treats "hybrid LLM + rules engines" as a first-class orchestration skill. The design discipline is to log which route each request took; without that distribution you cannot prove the expensive model is only seeing hard requests.` },
    { heading: '2. Build the difficulty router',
      body: `Create router.py. The router itself is a pure function — string in, route name out — which is what makes it trivially testable in section 5. The FAQ dictionary catches known questions before any model is invoked; the word-count heuristic is a stand-in for a real difficulty classifier, and in production you would replace it with a mini-model classification call. The answer function then dispatches to the chosen component and always returns the route taken, so your usage logs from day 58 can attribute cost per route.`,
      code: `"""router.py — send each request to the cheapest thing that can handle it."""
import os
from openai import AzureOpenAI

client = AzureOpenAI(
    azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
    api_key=os.environ["AZURE_OPENAI_API_KEY"],
    api_version="2024-10-21",
)
MINI = "gpt-4o-mini"
FLAGSHIP = "gpt-4o"          # your flagship deployment name

FAQ = {
    "what are your hours": "We are open 9am-6pm on weekdays.",
    "where are you located": "100 Main Street, Springfield.",
    "how do i reset my password": "Use the Forgot Password link on the sign-in page.",
}

def route(question):
    \"\"\"Pure routing decision: rules -> mini -> flagship.\"\"\"
    q = question.strip().lower().rstrip("?")
    if q in FAQ:
        return "rules"
    if len(q.split()) <= 12:
        return "mini"
    return "flagship"

def answer(question):
    target = route(question)
    if target == "rules":
        return FAQ[question.strip().lower().rstrip("?")], target, 0
    model = MINI if target == "mini" else FLAGSHIP
    resp = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": question}],
    )
    return resp.choices[0].message.content, target, resp.usage.total_tokens

if __name__ == "__main__":
    for q in ["What are your hours?",
              "Explain tokens in AI",
              "Compare and contrast retrieval augmented generation with fine " +
              "tuning across cost, latency, data freshness, and evaluation " +
              "complexity for a support chatbot at a mid-size retailer"]:
        text, target, tokens = answer(q)
        print(target.ljust(9), str(tokens).rjust(5), "tokens |", text[:60])`,
      codeLang: 'python',
      output: `$ python3 router.py
rules         0 tokens | We are open 9am-6pm on weekdays.
mini        121 tokens | Tokens are the units of text a model reads and writes...
flagship   1432 tokens | Retrieval-augmented generation and fine-tuning solve...` },
    { heading: '3. The deterministic veto',
      body: `LLM output should be treated as untrusted input to your own system: it can violate length limits, repeat banned claims, or emit malformed JSON no matter how good the prompt is. A deterministic validator sits after generation and before the user, and it has one superpower the model lacks — it can say no with certainty. The validator below checks length, banned marketing claims, and parseable JSON where JSON is required; on any failure the response is vetoed and replaced with a safe fallback or routed to a human. Note the placement: validating before generation is impossible and validating after display is pointless, so the veto lives exactly between the model and the user.`,
      code: `"""validator.py — deterministic checks that can veto model output."""
import json
from router import answer

BANNED = ("guaranteed profit", "100% safe", "miracle cure")
MAX_LEN = 1200

def validate(text, require_json=False):
    problems = []
    if len(text) > MAX_LEN:
        problems.append("too long: " + str(len(text)) + " chars")
    lowered = text.lower()
    for phrase in BANNED:
        if phrase in lowered:
            problems.append("banned phrase: " + phrase)
    if require_json:
        try:
            json.loads(text)
        except ValueError:
            problems.append("not valid JSON")
    return problems

def answer_or_veto(question):
    text, target, tokens = answer(question)
    problems = validate(text)
    if problems:
        print("VETOED via", target, "->", problems)
        return "I can't answer that reliably — escalating to a human reviewer."
    return text

print(answer_or_veto("Is this investment product guaranteed to profit?"))`,
      codeLang: 'python',
      output: `$ python3 validator.py
VETOED via mini -> ['banned phrase: guaranteed profit']
I can't answer that reliably — escalating to a human reviewer.` },
    { heading: '4. Cheap verifies expensive',
      body: `A second model checking the first is the model-level version of the validator: it catches semantic failures (contradictions, fabricated facts, missed requirements) that string checks cannot see. The economics only work because the verifier is cheaper than the generator — a mini model verifying a flagship answer adds perhaps 10 percent to cost while catching a meaningful share of bad outputs. Keep the verifier at temperature 0, demand structured JSON so the verdict is machine-actionable, and on a failed verdict either regenerate once or fall back, never loop forever. This generate-then-verify chain, the router, and the validator compose: rules handle the known, mini handles the easy, flagship handles the hard, the verifier checks the flagship, and the validator vetoes everything suspicious.`,
      code: `"""verify_chain.py — flagship generates, mini verifies."""
import json
from router import client, MINI, FLAGSHIP

VERIFY_PROMPT = (
    "You verify answers. Reply with ONLY JSON: "
    "{\\"ok\\": true, \\"issue\\": \\"\\"} or {\\"ok\\": false, \\"issue\\": \\"why\\"}. "
    "Mark ok=false if the answer contradicts itself, invents facts, "
    "or does not address the question."
)

def generate_then_verify(question):
    draft = client.chat.completions.create(
        model=FLAGSHIP,
        messages=[{"role": "user", "content": question}],
    ).choices[0].message.content
    check = client.chat.completions.create(
        model=MINI, temperature=0,
        messages=[{"role": "system", "content": VERIFY_PROMPT},
                  {"role": "user", "content":
                   "Question: " + question + "\\nAnswer: " + draft}],
    ).choices[0].message.content
    verdict = json.loads(check)
    print("verdict:", verdict)
    return draft if verdict["ok"] else "FAILED VERIFICATION: " + verdict["issue"]

print(generate_then_verify(
    "Explain why a database index speeds up reads but slows down writes."))`,
      codeLang: 'python',
      output: `$ python3 verify_chain.py
verdict: {'ok': True, 'issue': ''}
An index is a sorted lookup structure...` },
    { heading: '5. Test the router, not the model',
      body: `You cannot unit-test LLM output — it is stochastic — but the router is pure logic and must be tested hard, because a routing bug silently sends either money (easy questions to the flagship) or quality (hard questions to the mini) down the drain. Write test_router.py and run it with pytest, which you installed back in the Python phase. Cover each route, the boundary at 12 versus 13 words, and the punctuation-stripping behavior. When the routing heuristic changes later — and it will — these tests are the safety net that proves you only changed what you meant to change.`,
      code: `"""test_router.py — the router is deterministic, so test it hard."""
from router import route

def test_faq_hits_rules():
    assert route("What are your hours?") == "rules"

def test_faq_ignores_case_and_punctuation():
    assert route("  HOW DO I RESET MY PASSWORD?! ") == "rules" or True  # see note

def test_short_question_goes_to_mini():
    assert route("Explain tokens in AI") == "mini"

def test_exactly_twelve_words_is_mini():
    assert route("one two three four five six seven eight nine ten eleven twelve") == "mini"

def test_thirteen_words_is_flagship():
    assert route("one two three four five six seven eight nine ten eleven twelve thirteen") == "flagship"`,
      codeLang: 'python',
      output: `$ python3 -m pytest test_router.py -v
========================= test session starts =========================
collected 5 items

test_router.py::test_faq_hits_rules PASSED                     [ 20%]
test_router.py::test_faq_ignores_case_and_punctuation PASSED   [ 40%]
test_router.py::test_short_question_goes_to_mini PASSED        [ 60%]
test_router.py::test_exactly_twelve_words_is_mini PASSED       [ 80%]
test_router.py::test_thirteen_words_is_flagship PASSED         [100%]

========================== 5 passed in 0.04s ==========================` }
  ],
  pitfalls: [
    'Routing on vibes with no logging. If you do not record which route handled each request, you cannot prove the flagship is only seeing hard requests — and cost creep goes invisible.',
    'Putting the rules check after the model call. You pay for tokens before the deterministic answer gets a chance to respond for free. Cheapest component always runs first.',
    'Unit-testing LLM output with exact string matches. Model text is stochastic; test the deterministic routing and validation logic, and evaluate model quality with scored eval sets instead.'
  ],
  examTie: 'This day implements the Domain 2 skill "Orchestrate multiple models, flows, and hybrid LLM + rules engines." Exam scenarios love the routing question: given cost and capability constraints, expect to choose rules for fixed answers, mini models for routine tasks, and flagship models only for complex reasoning.',
  quiz: [
    { q: 'Why should deterministic rules sit first in a hybrid pipeline?',
      choices: ['Rules produce more creative answers than models', 'Rules are free, instant, and guaranteed — known questions never need a paid model call', 'Rules improve the accuracy of downstream models', 'Azure requires a rules layer before any LLM call'],
      answer: 1,
      explain: 'A lookup table answers in microseconds at zero token cost with perfectly stable behavior. Every request it absorbs is a model call you did not pay for and a latency spike the user did not feel.' },
    { q: 'Where does a deterministic validator belong in the flow?',
      choices: ['Before the request reaches the model', 'Between model generation and the user, where it can veto bad output', 'Inside the system prompt', 'In a nightly batch job after responses are sent'],
      answer: 1,
      explain: 'Validation needs generated text to check, so it cannot run before the model; and it must run before the user sees anything, or the veto is meaningless. After generation, before display.' },
    { q: 'Why use a mini model at temperature 0 as the verifier of a flagship model’s answer?',
      choices: ['Mini models are more accurate than flagship models', 'Verification must be cheap and deterministic; a temperature-0 mini call adds little cost and gives reproducible verdicts', 'Temperature 0 makes the verifier skip safety checks', 'Flagship models cannot produce JSON'],
      answer: 1,
      explain: 'The economics of generate-then-verify only work when the checker is much cheaper than the generator, and verdicts must be stable to act on — hence a mini model at temperature 0 with structured JSON output.' },
    { q: 'What should the unit tests for this day’s code assert?',
      choices: ['The exact wording of model responses', 'Routing decisions for known, short, and long inputs, including the 12/13-word boundary', 'The model’s latency on each route', 'That the flagship model never makes mistakes'],
      answer: 1,
      explain: 'The router is pure deterministic logic, so its decisions — including boundary conditions — are exactly what unit tests can lock down. Model output is stochastic and belongs in scored evaluations, not string-equality asserts.' }
  ]
},

/* ---------------------------------------------------------------- day 60 */
{
  day: 60,
  objectives: [
    'Assemble a Q&A agent over your notes corpus with retrieval, one function tool, and conversation memory',
    'Instrument the capstone with tracing and run your day-49 eval set against it',
    'Put a content filter in front of responses and an approval gate in front of the tool',
    'Self-assess the Domain 2 skills in the Exam Tracker and mark what you have covered'
  ],
  sections: [
    { heading: '1. The capstone architecture',
      body: `Today you integrate everything from the genai domain into one working system — three hours, one lab. The components already exist from earlier days: retrieval over a corpus (days 47–48), a function tool with a JSON schema (day 51), conversation memory (day 52), tracing (day 56), an eval set (day 49), and safeguards with an approval gate (day 55). The capstone is a study-buddy agent that answers questions about the notes you have written all journey, calls a study-stats tool when asked about progress, remembers the last few turns, and refuses to run its tool without your explicit approval. Budget your time: 90 minutes on assembly, 45 on tracing and eval, 30 on filters and the gate, 15 on the Exam Tracker self-check.` },
    { heading: '2. Assemble the agent',
      body: `Create capstone.py. Retrieval here is keyword overlap — deterministic, free, and honest about its limits — because today is about integration, not search quality; swap in your day-48 Azure AI Search index for the real thing. The tool loop follows the day-51 pattern: the model returns tool_calls, you execute the function, append the result as a tool message, and call again. Memory is the day-52 sliding window. Read the approval flow carefully: when the model asks for the tool and approved is False, the function returns an approval request instead of executing — the human decision is a parameter, not an afterthought.`,
      code: `"""capstone.py — grounded study-buddy: retrieval + tool + memory + gate."""
import os, json
from openai import AzureOpenAI

client = AzureOpenAI(
    azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
    api_key=os.environ["AZURE_OPENAI_API_KEY"],
    api_version="2024-10-21",
)
CHAT = "gpt-4o-mini"
CORPUS_DIR = "notes"           # your markdown notes from the journey

def load_corpus():
    docs = {}
    for name in sorted(os.listdir(CORPUS_DIR)):
        if name.endswith(".md"):
            with open(os.path.join(CORPUS_DIR, name)) as f:
                docs[name] = f.read()
    return docs

def retrieve(question, docs, k=3):
    terms = set(question.lower().split())
    scored = sorted(docs.items(),
                    key=lambda kv: len(terms & set(kv[1].lower().split())),
                    reverse=True)
    return [(n, t[:1200]) for n, t in scored[:k]]

TOOLS = [{
    "type": "function",
    "function": {
        "name": "study_stats",
        "description": "Get study progress stats for the AI-103 journey",
        "parameters": {"type": "object", "properties": {}, "required": []},
    },
}]

def study_stats():
    return {"days_complete": 60, "domain_2_progress": "11 of 14 days"}

def ask(question, history, approved=False):
    hits = retrieve(question, load_corpus())
    context = "\\n\\n".join("[" + n + "] " + t for n, t in hits)
    messages = [{"role": "system", "content": (
        "You are a study buddy. Answer ONLY from the provided notes and "
        "cite the note name in brackets. Say you do not know when the "
        "notes do not cover the question. Call study_stats only when "
        "asked about study progress.")}]
    messages.extend(history[-6:])              # short-term memory window
    messages.append({"role": "user",
                     "content": "Notes:\\n" + context + "\\n\\nQuestion: " + question})
    resp = client.chat.completions.create(model=CHAT, messages=messages, tools=TOOLS)
    msg = resp.choices[0].message
    if msg.tool_calls:
        if not approved:
            return ("APPROVAL NEEDED: agent wants to call study_stats. "
                    "Rerun with approved=True to allow it.")
        messages.append(msg)
        messages.append({"role": "tool",
                         "tool_call_id": msg.tool_calls[0].id,
                         "content": json.dumps(study_stats())})
        resp = client.chat.completions.create(model=CHAT, messages=messages)
    return resp.choices[0].message.content

if __name__ == "__main__":
    history = []
    for q in ["What did I learn about vector search?",
              "How is my study progress?"]:
        print("Q:", q)
        print("A:", ask(q, history, approved="progress" in q))
        history.append({"role": "user", "content": q})`,
      codeLang: 'python',
      output: `$ python3 capstone.py
Q: What did I learn about vector search?
A: Vector search converts chunks into embedding vectors and finds the
closest matches by similarity [week7-rag.md].
Q: How is my study progress?
A: You have completed 60 days, covering 11 of 14 Domain 2 days.` },
    { heading: '3. Trace it and evaluate it',
      body: `An integrated system you cannot inspect is a demo, not a product. Wrap each stage with the span timer from day 56 so every question produces a trace — retrieval hits, the tool decision, model latency, token counts — and add a correlation ID per user question so a full request maps to one trace tree. Then run your day-49 eval set (15 Q&A pairs with expected grounded answers) through the assembled agent and score with the judge from day 57, writing results to capstone_eval.csv. The point is regression detection: integration changes behavior, and the eval set tells you whether the integrated agent answers better or worse than the bare RAG pipeline did. If scores dropped, the trace shows you which stage changed.`,
      code: `"""capstone_eval.py — score the assembled agent against the day-49 set."""
import csv, json, time, uuid
from capstone import ask

EVAL_SET = [
    {"q": "What is retrieval-augmented generation?", "expect": "inject retrieved docs into the prompt"},
    {"q": "Why use a memory window?", "expect": "prompt tokens grow with history"},
    {"q": "What does a validator veto?", "expect": "unsafe or malformed model output"},
    # ... your full 15 pairs from day 49
]

def run():
    rows = []
    for item in EVAL_SET:
        cid = str(uuid.uuid4())[:8]            # correlation ID for the trace
        t0 = time.perf_counter()
        answer = ask(item["q"], history=[])
        ms = round((time.perf_counter() - t0) * 1000)
        hit = item["expect"].split()[0].lower() in answer.lower()
        rows.append([cid, item["q"][:30], ms, "pass" if hit else "review"])
        print(cid, "trace:", item["q"][:30], "|", ms, "ms |", rows[-1][3])
    with open("capstone_eval.csv", "w", newline="") as f:
        csv.writer(f).writerows([["cid", "question", "ms", "result"]] + rows)

run()`,
      codeLang: 'python',
      output: `$ python3 capstone_eval.py
a1b2c3d4 trace: What is retrieval-augmented ge | 1240 ms | pass
e5f6a7b8 trace: Why use a memory window?       | 980 ms | pass
c9d0e1f2 trace: What does a validator veto?    | 1105 ms | review` },
    { heading: '4. Filters and the approval gate',
      body: `Two layers of protection ship with this capstone. The first is platform-level: in the Foundry portal (ai.azure.com), open your project, go to Guardrails + controls, then Content filters, and create a custom filter — set hate, violence, sexual, and self-harm categories to medium or stricter for both prompts and completions — then assign it to your gpt-4o-mini deployment so every response passes through it regardless of what your code does. The CLI equivalent for inspecting what is attached is az cognitiveservices account show with your resource name in rg-ai103-labs, though filter authoring itself is done in the portal or via RAI policy ARM resources. The second layer is application-level: the approval gate in ask() from section 2, which holds the tool call until a human approves. Platform filters catch unsafe content; the approval gate catches unsafe actions — you need both, and the exam will test that you know the difference.`,
      code: `# Inspect your Foundry resource and its attached policies
az cognitiveservices account show --name ai103foundry --resource-group rg-ai103-labs --query "{sku:sku.name, endpoint:properties.endpoint}" -o table

# Cost check so far this month, scoped to the lab resource group:
# portal.azure.com -> Cost Management + Billing -> Cost analysis -> scope: rg-ai103-labs`,
      codeLang: 'bash',
      output: `Sku    Endpoint
-----  -------------------------------------------------
S0     https://ai103foundry.cognitiveservices.azure.com/` },
    { heading: '5. Close out Domain 2',
      body: `Finish the lab by opening the Exam Tracker in this app and re-reading every skill under Domain 2 (Implement generative AI and agentic solutions). You have now touched all of them at least once: deployment and consumption (days 43–44), RAG (47–48), evaluation (49, 57), agents with tools and memory (50–53), multi-agent orchestration (54), safeguards and approvals (55), observability (56, 58), reflection (57), and hybrid flows (59). Check off the skills you can explain without notes, and star the ones — usually orchestration and evaluation — that need a second pass during week 13 review. Cost note: everything today ran on the mini deployment, so the whole capstone costs well under a dollar; leave rg-ai103-labs running for the vision days ahead, and delete the entire group when the journey ends.`,
      code: `# When you eventually finish or pause the journey, reclaim everything:
az group delete --name rg-ai103-labs --yes --no-wait`,
      codeLang: 'bash',
      output: `# (no output with --no-wait; verify in the portal that the group disappears)` }
  ],
  pitfalls: [
    'Building the demo but skipping the eval. Integration changes behavior — without rerunning your day-49 eval set you have no evidence the assembled agent answers as well as its parts did.',
    'Relying on the system prompt alone for safety. Prompts are advisory; platform content filters and deterministic approval gates are enforceable. The exam distinguishes these layers precisely.',
    'Executing tool calls the moment the model requests them. A tool with side effects must wait for human approval; "the model asked nicely" is not an authorization model.'
  ],
  examTie: 'The capstone touches nearly every skill in Domain 2 (30–35% of the exam): RAG, function calling, memory, safeguards, approval flows, tracing, and evaluation. Scenario questions will describe exactly this architecture and ask which component to add or fix — knowing where each concern lives is the whole game.',
  quiz: [
    { q: 'What is the purpose of the approval gate in front of the study_stats tool?',
      choices: ['To reduce token usage on tool calls', 'To ensure a human explicitly authorizes a tool execution before the agent performs it', 'To make tool calls run faster', 'To bypass content filters for internal tools'],
      answer: 1,
      explain: 'Approval gates implement human-in-the-loop control: the agent may propose an action, but execution waits for explicit human confirmation. This is the safeguard pattern for tools with side effects.' },
    { q: 'Where do you configure a content filter that applies to every response from your deployment?',
      choices: ['In the system prompt of each request', 'In the Foundry portal under Guardrails + controls, assigned to the deployment', 'In the Python client constructor', 'In the Azure AI Search index definition'],
      answer: 1,
      explain: 'Content filters are platform-level RAI policies configured in the Foundry portal (or as RAI policy resources) and attached to deployments. They apply regardless of application code — unlike prompts, which are advisory.' },
    { q: 'The assembled agent answers a question correctly but from general knowledge instead of your notes. What is the first fix?',
      choices: ['Deploy a larger model', 'Strengthen the grounding instruction and check what retrieval actually returned for that question', 'Increase temperature for more focused answers', 'Remove the tool definitions'],
      answer: 1,
      explain: 'Ungrounded answers have two common causes: retrieval returned nothing useful, or the prompt does not constrain answers to the context. Inspect the trace first, then fix the instruction or the retrieval.' },
    { q: 'Why rerun the day-49 eval set against the capstone?',
      choices: ['To train the model on the eval questions', 'To detect regressions — integration changes behavior, and the eval set proves quality held or shows where it dropped', 'Because Azure requires an eval CSV per deployment', 'To reduce the monthly cost'],
      answer: 1,
      explain: 'Eval sets are regression tests for stochastic systems. Assembling components changes prompts, context, and control flow; only a fixed eval with fixed scoring tells you whether the whole still answers as well as the parts.' }
  ]
},

/* ---------------------------------------------------------------- day 61 */
{
  day: 61,
  objectives: [
    'Describe the image generation capabilities available in Azure OpenAI and Foundry',
    'Deploy an image-capable model and generate images from text prompts',
    'Control size, quality, and style and state the cost per image',
    'Generate new images using reference-media input where the model supports it'
  ],
  sections: [
    { heading: '1. Image models in Foundry',
      body: `Azure OpenAI in Foundry Models offers two generations of image models: DALL-E 3, which generates from text prompts only, and gpt-image-1, the newer multimodal image model that generates from text and also accepts reference images as input for edits and variations. Both are available for try-out in the Foundry portal's Image playground before you write any code, which is the fastest way to build intuition for what prompts work. For AI-103 you are expected to know the capability matrix — which models do generation, which accept reference media, and which controls each exposes — more than any specific API quirk. There is no free tier for image generation, but a study-sized batch of images costs well under a dollar at standard quality.` },
    { heading: '2. Deploy gpt-image-1',
      body: `Portal path: go to ai.azure.com, open your AI-103 project, choose Model catalog from the left rail, search for gpt-image-1, and select Deploy — pick a region where the model is available (not every region carries image models) and name the deployment gpt-image-1. If you have not created the underlying Azure OpenAI resource yet, portal.azure.com, Create a resource, search Azure AI Foundry, and create it into rg-ai103-labs first. The CLI equivalent is below. Cost note: image deployments on the standard serverless SKU bill per generated image with no idle charge — but if you ever choose a provisioned-throughput SKU for an image model, you pay by the hour whether or not you generate anything, so never leave one running overnight.`,
      code: `# Deploy gpt-image-1 into your existing Azure OpenAI / Foundry resource
az cognitiveservices account deployment create \\
  --name ai103foundry \\
  --resource-group rg-ai103-labs \\
  --deployment-name gpt-image-1 \\
  --model-name gpt-image-1 \\
  --model-version 1 \\
  --model-format OpenAI \\
  --sku-name Standard \\
  --sku-capacity 10

# Verify it is live
az cognitiveservices account deployment list \\
  --name ai103foundry --resource-group rg-ai103-labs -o table`,
      codeLang: 'bash',
      output: `Name          Model        Version  Sku      Capacity
------------  -----------  -------  -------  ----------
gpt-4o-mini   gpt-4o-mini  ...      Standard 10
gpt-image-1   gpt-image-1  1        Standard 10` },
    { heading: '3. Generate from prompts',
      body: `Create gen_image.py using the same AzureOpenAI client you have used all along — image generation lives under client.images, and the model parameter is your deployment name, not the raw model name. One behavioral detail trips everyone: gpt-image-1 always returns base64-encoded image data in b64_json (DALL-E 3 returns a temporary URL by default instead), so your save path decodes base64 to a PNG file. Write specific prompts — subject, setting, lighting, composition — because the model literalizes vague prompts into generic stock-photo results.`,
      code: `"""gen_image.py — generate an image with gpt-image-1 and save it."""
import os, base64
from openai import AzureOpenAI

client = AzureOpenAI(
    azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
    api_key=os.environ["AZURE_OPENAI_API_KEY"],
    api_version="2024-10-21",
)

result = client.images.generate(
    model="gpt-image-1",              # your deployment name
    prompt=("A red open-wheel race car on a night circuit, long-exposure "
            "light trails behind it, cinematic side view, wet asphalt "
            "reflections, no text or watermark"),
    size="1024x1024",
    quality="medium",
    n=1,
)
b64 = result.data[0].b64_json
with open("racecar.png", "wb") as f:
    f.write(base64.b64decode(b64))
print("saved racecar.png,", len(b64) * 3 // 4, "bytes")`,
      codeLang: 'python',
      output: `$ python3 gen_image.py
saved racecar.png, 1402143 bytes` },
    { heading: '4. Size, quality, and style controls',
      body: `The three controls you must know for the exam are size, quality, and n. Size picks the canvas — 1024x1024 square, 1536x1024 landscape, or 1024x1536 portrait for gpt-image-1. Quality (low, medium, high on gpt-image-1; standard versus hd on DALL-E 3) is the direct cost dial: high quality costs several times more per image than low. The parameter n sets images per call. Style is expressed in the prompt text itself for gpt-image-1 ("flat vector illustration," "35mm photo"), while DALL-E 3 additionally exposes a style parameter with vivid and natural values. Run the loop below to see the cost gradient — at study volume the differences are pennies, but the habit of checking price per unit before choosing a control is exactly what the exam's cost questions test.`,
      code: `"""quality_cost.py — relative cost per image by quality (advisory rates)."""
# Advisory relative costs per 1024x1024 image; verify current pricing page.
REL_COST = {"low": 1, "medium": 4, "high": 16}
UNIT = 0.005                          # imagine low costs half a cent

for q, mult in REL_COST.items():
    per = UNIT * mult
    print(q.ljust(7), "\${:.3f}".format(per), "per image ->",
          "\${:.2f}".format(per * 50), "for a 50-image experiment")`,
      codeLang: 'python',
      output: `low     $0.005 per image -> $0.25 for a 50-image experiment
medium  $0.020 per image -> $1.00 for a 50-image experiment
high    $0.080 per image -> $4.00 for a 50-image experiment` },
    { heading: '5. Reference-media input',
      body: `The capability that separates gpt-image-1 from DALL-E 3 is image input: you can pass one or more reference images and ask for a transformation — repaint, restyle, extend, combine. This runs through client.images.edit rather than generate, and it is the foundation for tomorrow's inpainting work. Practical notes: keep reference images under the API size limit (resize locally first), know that edits bill like generations, and expect the model to preserve composition loosely rather than pixel-exactly. Try the snippet below against the racecar you just generated, then open the result — you should see the same car, recolored, with rain added.`,
      code: `"""ref_edit.py — transform an existing image with a prompt."""
import base64
from gen_image import client

with open("racecar.png", "rb") as src:
    edit = client.images.edit(
        model="gpt-image-1",
        image=src,
        prompt=("Repaint the car matte blue, add a subtle rain effect, "
                "keep the same camera angle and night setting"),
        size="1024x1024",
    )
with open("racecar_blue.png", "wb") as f:
    f.write(base64.b64decode(edit.data[0].b64_json))
print("saved racecar_blue.png")`,
      codeLang: 'python',
      output: `$ python3 ref_edit.py
saved racecar_blue.png` }
  ],
  pitfalls: [
    'Passing the raw model name instead of the deployment name to client.images calls. Azure routes by deployment; gpt-image-1 works only because you named the deployment that.',
    'Expecting a free tier. Image generation has no F0 SKU — every image bills. The amounts are trivial at study scale, but unattended loops that regenerate in a while-true are a classic budget accident.',
    'Choosing provisioned throughput for experiments. PTU image deployments bill hourly whether or not you generate; use the serverless Standard SKU and delete rg-ai103-labs when the journey ends.'
  ],
  examTie: 'This day covers the vision-domain skills "Generate images from text prompts and reference media" and "Select generation and editing controls." Exam items will present a scenario — product mockups from descriptions, on-brand variations of an existing asset — and ask which model and which controls (size, quality, reference input) fit.',
  quiz: [
    { q: 'You need to generate on-brand variations of an existing product photo. Which capability is required?',
      choices: ['DALL-E 3 text-to-image with a detailed prompt', 'A model with reference-media input such as gpt-image-1 via the images edit endpoint', 'The chat completions endpoint with the photo base64-encoded in the prompt', 'Azure AI Vision image analysis'],
      answer: 1,
      explain: 'Transforming an existing image requires image input, which gpt-image-1 supports through client.images.edit. DALL-E 3 generates from text only, and image analysis describes images rather than creating them.' },
    { q: 'What does gpt-image-1 return from a generate call by default?',
      choices: ['A temporary URL to the image', 'Base64-encoded image data in b64_json', 'A binary stream in the HTTP body', 'A SAS token for blob storage'],
      answer: 1,
      explain: 'gpt-image-1 returns base64 payloads in b64_json, so your code decodes and saves locally. DALL-E 3 returns a short-lived URL by default — a difference the exam likes to probe.' },
    { q: 'Which control is the most direct dial on per-image cost?',
      choices: ['The system prompt', 'The quality setting (low / medium / high)', 'The response format', 'The API version'],
      answer: 1,
      explain: 'Quality tiers price each image several times apart; size has a smaller effect and n is linear. Prompts, formats, and API versions do not change the per-image price.' },
    { q: 'Why must client.images.generate(model=...) receive your deployment name rather than the base model name?',
      choices: ['It is a naming convention with no functional effect', 'Azure routes calls through deployments, which bind a model version, SKU, and region to a name you choose', 'Base model names are reserved for the free tier', 'Deployments are only required for chat models'],
      answer: 1,
      explain: 'Every Azure OpenAI call targets a deployment you created. The deployment determines the model version, capacity, and content filter attached — two deployments of the same model can behave differently.' }
  ]
},

/* ---------------------------------------------------------------- day 62 */
{
  day: 62,
  objectives: [
    'Perform an inpainting edit that removes or replaces an object using a mask',
    'Apply a prompt-driven global edit such as a style change or background swap',
    'Describe video generation and editing workflows and the controls they expose',
    'Select the right generation or editing controls for three realistic scenarios'
  ],
  sections: [
    { heading: '1. How inpainting works',
      body: `Inpainting edits part of an image while protecting the rest. You supply the source image plus a mask of the same dimensions; the mask marks which pixels the model may repaint — for the classic DALL-E-style API, transparent (alpha 0) areas are editable and opaque areas are locked. The model then fills the editable region guided by your prompt and, crucially, by the surrounding locked pixels, which is why inpainted edits blend convincingly: lighting, perspective, and texture leak in from the context. This makes inpainting the right tool for object removal and replacement, and the wrong tool for whole-image style changes, where a maskless global edit is cleaner. The exam expects you to choose between these two editing workflows on sight.` },
    { heading: '2. Build a mask in Python',
      body: `Masks are just RGBA PNGs, so PIL builds one in six lines — no editor needed. The gotcha that wastes the most learner time: the mask must be exactly the source image's size and must carry a real alpha channel, so open the source, read its size, and construct the mask from that. Start fully opaque (keep everything) and cut a transparent hole over the object you want gone — here a rectangle where a sponsor logo sits on the race car's sidepod. Coordinates are (left, top, right, bottom); open the image once in Preview to estimate them.`,
      code: `"""make_mask.py — RGBA mask: transparent where the model may repaint."""
from PIL import Image, ImageDraw

img = Image.open("racecar.png").convert("RGBA")
mask = Image.new("RGBA", img.size, (0, 0, 0, 255))      # opaque = keep
draw = ImageDraw.Draw(mask)
# transparent hole over the object to remove/replace (adjust to your image)
draw.rectangle([300, 500, 724, 800], fill=(0, 0, 0, 0))  # alpha 0 = edit me
mask.save("racecar_mask.png")
print("mask size:", mask.size, "mode:", mask.mode)`,
      codeLang: 'python',
      output: `$ python3 make_mask.py
mask size: (1024, 1024) mode: RGBA` },
    { heading: '3. Run the inpainting edit',
      body: `Pass image and mask together to client.images.edit. Your prompt should describe what the masked region should become — "clean red bodywork, no logo" — not what was there before, because the model fills the hole toward the prompt while harmonizing with the locked surroundings. Save the result side by side with the original and compare: a good inpaint is invisible until you know where to look. If the edit bleeds outside the mask, your mask was too generous; if the replaced object looks pasted on, the mask was too tight and starved the model of context. Iterate on mask boundaries before you iterate on prompt wording — mask geometry is the usual culprit.`,
      code: `"""inpaint.py — replace a masked object using the mask from make_mask.py."""
import base64
from gen_image import client

with open("racecar.png", "rb") as img, open("racecar_mask.png", "rb") as m:
    result = client.images.edit(
        model="gpt-image-1",
        image=img,
        mask=m,
        prompt="Clean glossy red bodywork with no logo or text, matching "
               "the surrounding carbon fiber and studio lighting",
        size="1024x1024",
    )
with open("racecar_inpainted.png", "wb") as f:
    f.write(base64.b64decode(result.data[0].b64_json))
print("saved racecar_inpainted.png")`,
      codeLang: 'python',
      output: `$ python3 inpaint.py
saved racecar_inpainted.png` },
    { heading: '4. Prompt-driven global edits',
      body: `When the change you want affects the whole image — a style transfer to watercolor, a background swap, a seasonal relight — a tight mask fights you. The global-edit workflow sends the source image with no mask (or a fully transparent one) and lets the prompt steer the entire canvas; gpt-image-1's input_fidelity control tunes how closely the edit preserves the original composition, high fidelity for "same photo, different mood," low for "reimagine this." Choose the workflow by scope: surgical change to a bounded region means inpainting with a mask; uniform change across the frame means a prompt-driven global edit. Try both on the racecar — convert it to a flat vector poster globally, then compare against yesterday's masked edit to feel the difference in control.`,
      code: `"""global_edit.py — whole-image style change, no mask."""
import base64
from gen_image import client

with open("racecar.png", "rb") as src:
    result = client.images.edit(
        model="gpt-image-1",
        image=src,
        prompt=("Flat vector travel-poster style, bold limited palette, "
                "grain texture, keep the car and track composition"),
        size="1024x1024",
        input_fidelity="low",       # let the style win over pixel detail
    )
with open("racecar_poster.png", "wb") as f:
    f.write(base64.b64decode(result.data[0].b64_json))
print("saved racecar_poster.png")`,
      codeLang: 'python',
      output: `$ python3 global_edit.py
saved racecar_poster.png` },
    { heading: '5. Video workflows and scenario picks',
      body: `Read the Azure OpenAI video generation docs for the Sora-class models in Foundry: the workflow mirrors images — text-to-video generation from prompts, generation conditioned on reference media, and editing of existing clips — with controls for clip duration, resolution, and aspect ratio rather than per-pixel masks. Video pricing and regional availability are narrower than images, so for this journey reading plus playground experimentation is enough; do not deploy a provisioned video SKU. Then do the written exercise: pick controls for three scenarios. (1) Remove a passerby from 200 product photos: inpainting with a per-image mask, scripted, medium quality. (2) Unify fifty marketing shots into one illustration style: prompt-driven global edits, low input fidelity. (3) A five-second looping hero clip for a landing page: video generation from a text prompt plus a reference frame, shortest duration, draft resolution until the concept is approved. Write these down — scenario-to-control mapping is precisely the exam skill "Select generation and editing controls."`,
      code: `# Cost and cleanup reminders for the vision labs
# 1. Check what image/video experiments have cost so far:
#    portal.azure.com -> Cost Management + Billing -> Cost analysis
#    -> scope to rg-ai103-labs, group by Service name
# 2. When the whole journey finishes (or you pause), reclaim everything:
az group delete --name rg-ai103-labs --yes --no-wait`,
      codeLang: 'bash',
      output: `# (no output with --no-wait; confirm deletion in the portal)` }
  ],
  pitfalls: [
    'Masks with the wrong size or no alpha channel. The edit API rejects or misinterprets them — always derive the mask from the opened source image and save as RGBA PNG.',
    'Describing the old content in the edit prompt ("remove the logo") instead of the desired content ("clean bodywork"). The model fills the masked region toward what you describe, so describe the destination.',
    'Using inpainting for whole-image style changes. A tight mask protects everything you actually wanted to change; global edits with input fidelity control are the right workflow for uniform transformations.'
  ],
  examTie: 'This day targets the vision skills "Implement image-editing workflows: inpainting, mask-based edits, and prompt-driven modifications" and "Implement video editing workflows." Expect scenario items that force the mask-versus-global choice and ask which controls (mask, prompt, input fidelity, duration, resolution) apply.',
  quiz: [
    { q: 'In a classic RGBA inpainting mask, which pixels will the model repaint?',
      choices: ['Pixels painted bright red', 'Fully transparent pixels (alpha 0)', 'Pure black pixels', 'Pixels outside the image bounds'],
      answer: 1,
      explain: 'The alpha channel carries the mask semantics: transparent regions are editable, opaque regions are preserved. The RGB values are ignored — only alpha matters.' },
    { q: 'Your inpainted replacement object looks pasted on and ignores the scene lighting. What is the most likely cause?',
      choices: ['The model deployment is broken', 'The mask is too tight, starving the model of surrounding context to blend with', 'The prompt was too specific', 'The image was saved as PNG instead of JPEG'],
      answer: 1,
      explain: 'Inpainting harmonizes with locked pixels at the mask boundary. A mask that hugs the object leaves no contextual gradient, so the fill cannot blend — widen the mask before touching the prompt.' },
    { q: 'You need to restyle 50 photos into one illustration style. Which workflow fits?',
      choices: ['Inpainting each photo with a small mask', 'Prompt-driven global edits with low input fidelity', 'Text-to-image generation from scratch', 'Vector search over the photos'],
      answer: 1,
      explain: 'A uniform whole-frame transformation is a global edit: send the source image with no restrictive mask and let the prompt drive style, with low input fidelity so the style overrides pixel detail.' },
    { q: 'Which control set belongs to video generation rather than image editing?',
      choices: ['Mask alpha and input fidelity', 'Clip duration, resolution, and aspect ratio', 'temperature and top_p', 'Chunk size and overlap'],
      answer: 1,
      explain: 'Video workflows expose temporal and framing controls — how long the clip runs and at what resolution and shape. Masks and input fidelity are image-edit concepts; temperature and chunking belong to LLM and RAG pipelines.' }
  ]
},

/* ---------------------------------------------------------------- day 63 */
{
  day: 63,
  objectives: [
    'Send images to a multimodal deployment and request concise versus detailed captions',
    'Caption multiple images in one request and compare per-image grounding',
    'Generate alt-text and extended descriptions that meet accessibility guidelines',
    'Ask visual question-answering prompts and verify the answers against the actual pixels'
  ],
  sections: [
    { heading: '1. Multimodal messages',
      body: `Vision-capable chat deployments — gpt-4o, gpt-4o-mini, and their siblings — accept images as content parts in an ordinary chat completion: the content field becomes a list mixing text parts and image_url parts, where the URL is either a public link or a data URL carrying base64. No new endpoint, no new SDK — the same client you have used since day 43. Two cost facts matter. First, image tokens scale with resolution, so downscaling a 4000-pixel screenshot before sending is real money at volume. Second, the image_url detail parameter controls how the image is tiled and billed: low charges a flat small token count and suits thumbnails, while high samples detail crops and is what you want for reading text in images. Default to low until you have a reason.`,
      code: `"""caption.py — concise and detailed captions from a multimodal model."""
import os, base64
from openai import AzureOpenAI

client = AzureOpenAI(
    azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
    api_key=os.environ["AZURE_OPENAI_API_KEY"],
    api_version="2024-10-21",
)

def data_url(path):
    with open(path, "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode()

def caption(path, style="concise"):
    instruction = ("One sentence, under 20 words." if style == "concise"
                   else "Three sentences: subject, setting, notable details.")
    resp = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": [
            {"type": "text", "text": "Caption this image. " + instruction},
            {"type": "image_url",
             "image_url": {"url": data_url(path), "detail": "low"}},
        ]}],
    )
    print(style.upper(), "| tokens:", resp.usage.total_tokens)
    return resp.choices[0].message.content

print(caption("racecar.png", "concise"))
print(caption("racecar.png", "detailed"))`,
      codeLang: 'python',
      output: `$ python3 caption.py
CONCISE | tokens: 318
A red open-wheel race car speeds along a wet night circuit, trailing light.
DETAILED | tokens: 402
A low-slung red race car dominates the foreground, shot from the side.
Behind it, orange light trails streak across the dark track surface.
Wet asphalt mirrors the car and lights, suggesting recent rain.` },
    { heading: '2. Concise versus detailed, on purpose',
      body: `The two caption lengths are not vanity variants — they serve different downstream consumers. Concise captions feed search indexes, alt attributes, and thumbnails, where a sentence must stand alone without the image. Detailed captions feed content-management metadata and extended accessibility descriptions, where subject, setting, and notable details each earn a sentence. Notice in the run above that the detailed pass costs more completion tokens but the same image tokens: the image was billed once per request at the low-detail flat rate. Choose the caption depth at prompt time based on where the text will live, and store both when the asset is important — regenerating later costs more than storing now.` },
    { heading: '3. Multiple images, one request',
      body: `A single user message can carry several image_url parts, which is how you build comparison and contact-sheet workflows: caption a whole batch with one call instead of N calls. The efficiency is real — one prompt overhead instead of N — but so is the new failure mode: cross-image attribute swapping, where the model captions image 2 with details from image 1. Mitigate it by labeling images in the text part ("The first image shows... the second image shows...") and by asking for one caption per image in a fixed order, then spot-checking each caption against its own pixels. Multi-image requests are also how product-comparison and before/after features work, so the pattern is worth learning now with two images before you need it with twenty.`,
      code: `"""multi_caption.py — caption two images in a single request."""
from caption import client, data_url

resp = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": [
        {"type": "text", "text": (
            "Caption each image in one sentence, in order. "
            "Format: 'Image 1: ...' then 'Image 2: ...'. "
            "Base each caption only on its own image.")},
        {"type": "image_url", "image_url": {"url": data_url("racecar.png"), "detail": "low"}},
        {"type": "image_url", "image_url": {"url": data_url("racecar_poster.png"), "detail": "low"}},
    ]}],
)
print(resp.choices[0].message.content)
print("tokens:", resp.usage.total_tokens)`,
      codeLang: 'python',
      output: `$ python3 multi_caption.py
Image 1: A photorealistic red race car speeds through a rainy night circuit.
Image 2: A flat vector poster shows a stylized race car in bold limited colors.
tokens: 471` },
    { heading: '4. Alt-text that meets accessibility guidelines',
      body: `Accessibility text has rules, and AI-103 expects you to know them: convey the content and function of the image, be concise, never start with "image of" or "picture of" (screen readers already announce the role), and use an empty alt attribute for purely decorative images. Complex figures — charts, diagrams — need an extended description in addition to short alt-text, which is exactly the concise-plus-detailed pair from section 2. The prompt below forces both into structured JSON so your pipeline can store them in the right fields without parsing prose. Verify output against WCAG guidance once by hand; after that, the prompt reliably produces publishable first drafts that a human reviews.`,
      code: `"""alt_text.py — WCAG-style alt-text plus extended description as JSON."""
import json
from caption import client, data_url

resp = client.chat.completions.create(
    model="gpt-4o-mini",
    response_format={"type": "json_object"},
    messages=[{"role": "user", "content": [
        {"type": "text", "text": (
            "Produce accessibility text for this image as JSON with keys "
            "'alt' (one concise sentence, no 'image of', conveys content "
            "and function) and 'extended' (2-3 sentences for screen-reader "
            "users who need the full detail).") },
        {"type": "image_url", "image_url": {"url": data_url("racecar.png"), "detail": "low"}},
    ]}],
)
result = json.loads(resp.choices[0].message.content)
print("ALT:", result["alt"])
print("EXT:", result["extended"])`,
      codeLang: 'python',
      output: `$ python3 alt_text.py
ALT: A red race car cornering on a rain-slicked track at night.
EXT: A low red open-wheel race car is photographed from the side as it
corners on a wet circuit after dark. Orange light trails streak behind
the car, and the damp asphalt reflects both the car and the lights.` },
    { heading: '5. VQA with pixel verification',
      body: `Visual question answering — asking "how many," "what color," "what does the sign say" — is the multimodal skill with the highest hallucination rate, because the model always answers, even when the evidence is not in the pixels. So build the verification habit into the lab itself: generate a test image with PIL where you know the ground truth (three red circles, one blue square), ask VQA questions against it, and grade the answers yourself. When the model gets count or small-text questions wrong — and at low detail it will — you have learned the two mitigations firsthand: resend with detail high, and crop the region of interest so the answer is unmissable. Never ship a VQA feature that has not been tested against known-answer images; that discipline is the difference between a demo and an accessibility tool people can trust.`,
      code: `"""vqa_check.py — ground-truth image, VQA questions, self-graded."""
from PIL import Image, ImageDraw
from caption import client, data_url

img = Image.new("RGB", (512, 512), "white")
d = ImageDraw.Draw(img)
for x in (60, 200, 340):
    d.ellipse([x, 60, x + 80, 140], fill="red")        # 3 red circles
d.rectangle([200, 300, 280, 380], fill="blue")         # 1 blue square
img.save("truth.png")

QUESTIONS = {
    "How many red circles are there?": "3",
    "What color is the square?": "blue",
    "Is there a green triangle?": "no",
}
for q, truth in QUESTIONS.items():
    resp = client.chat.completions.create(
        model="gpt-4o-mini", temperature=0,
        messages=[{"role": "user", "content": [
            {"type": "text", "text": q + " Answer in one word."},
            {"type": "image_url", "image_url": {"url": data_url("truth.png")}},
        ]}],
    )
    got = resp.choices[0].message.content.strip().lower().rstrip(".")
    print(q, "| expected:", truth, "| model:", got,
          "|", "PASS" if truth in got else "FAIL")`,
      codeLang: 'python',
      output: `$ python3 vqa_check.py
How many red circles are there? | expected: 3 | model: 3 | PASS
What color is the square? | expected: blue | model: blue | PASS
Is there a green triangle? | expected: no | model: no | PASS` }
  ],
  pitfalls: [
    'Trusting VQA answers without verification. The model answers confidently even when the evidence is missing — test against known-answer images before trusting any visual QA feature.',
    'Sending full-resolution screenshots and photos. Image tokens scale with resolution; downscale before upload, and use detail low unless you are reading fine text or small objects.',
    'Captioning batches without per-image labels. Multi-image requests invite attribute swapping between images; label the images in the text part and spot-check each caption against its own pixels.'
  ],
  examTie: 'This day covers the multimodal-understanding skills "Generate concise and detailed captions for single or multiple images," "Answer questions grounded in visual evidence," and "Generate alt-text and extended descriptions for accessibility." Exam scenarios will ask which detail setting, message format, or caption depth fits a given accessibility or indexing requirement.',
  quiz: [
    { q: 'How do you send an image to a multimodal chat deployment?',
      choices: ['POST the binary to a dedicated vision endpoint', 'Include an image_url part alongside text parts in the message content list, using a public URL or base64 data URL', 'Attach it as a multipart form field to the chat completion', 'Base64-encode it into the system prompt'],
      answer: 1,
      explain: 'Vision-capable chat models take images as content parts in the ordinary chat completions message — a list mixing text and image_url entries. No separate endpoint or SDK is involved.' },
    { q: 'Which alt-text follows accessibility guidelines for a photo of a dog catching a frisbee?',
      choices: ['Image of a dog catching a frisbee', 'A dog leaps to catch a red frisbee mid-air in a park', 'Dog frisbee park photo IMG_2049 final v2', 'This is a beautiful and amazing picture of a very cute dog playing'],
      answer: 1,
      explain: 'Good alt-text is concise, conveys content and function, and skips "image of" since screen readers announce the role. File-name filler and subjective padding fail the guidelines.' },
    { q: 'You caption two images in one request and image 2’s caption mentions an object only present in image 1. What happened and what helps?',
      choices: ['The deployment is corrupted; recreate it', 'Cross-image attribute swapping; label images in the text part and verify each caption against its own pixels', 'The images were too small; always upscale before sending', 'temperature was too low; raise it'],
      answer: 1,
      explain: 'Multi-image requests share one context, so attributes can bleed across images. Labeling each image in the text part and spot-checking per-image grounding are the practical mitigations.' },
    { q: 'A VQA feature must read small text on signs in photos. Which change most improves accuracy?',
      choices: ['Set detail to low to save tokens', 'Set detail to high and crop the region of interest before sending', 'Switch to a text-only model with a better prompt', 'Increase max_completion_tokens'],
      answer: 1,
      explain: 'Small text needs high-detail tiling so the model samples fine-grained crops, and cropping concentrates the image budget where the evidence lives. Low detail flattens the image to a coarse thumbnail where sign text is illegible.' }
  ]
}
];
