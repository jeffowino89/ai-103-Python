/* Week 05 tutorials — attaches window.TUTORIALS[05]
   Days 29–35: Git workflow, Phase 1 build day, then the start of Phase 2
   (Azure + Foundry orientation, hub/project creation, model catalog,
   service selection, deployment options). */
window.TUTORIALS = window.TUTORIALS || {};
window.TUTORIALS[05] = [
  {
    day: 29,
    objectives: [
      'Initialize a Git repository for the journey with a Python-appropriate .gitignore',
      'Execute the add/commit/branch/merge cycle and resolve a merge conflict by hand',
      'Push a local repository to GitHub with a README that describes the 90-day plan',
      'Apply a consistent commit-message convention and backfill commits for recent days'
    ],
    sections: [
      { heading: 'Why version control before Azure',
        body: `From day 31 onward you will write code that calls paid cloud APIs. When an experiment breaks — and it will — you need to rewind to the last working version without guessing what changed. Git gives you that safety net, and GitHub gives you an off-machine backup plus a public portfolio that shows an employer a 90-day streak of disciplined work. The habit matters more than the tooling: small, frequent commits with messages that say what changed and why. Commit at least once per study day, and commit source, notes, and small scripts only — never data dumps, model outputs, virtual environments, or secrets. Before every commit, run git status to see what is staged and git diff to review what you are actually about to record; committing blind is how .env files end up on GitHub. A repository with 90 dated commits is proof of work that no certificate alone provides.` },
      { heading: 'Initialize the repo and .gitignore',
        body: `Create a dedicated folder for the journey and initialize Git inside it. The .gitignore file is not optional: Python virtual environments contain thousands of files that must never be committed, and later you will have .env files holding Azure endpoints and keys — committing a secret to GitHub is one of the most common real-world security incidents, and the credential should be considered compromised the moment it is pushed. Write the .gitignore before your first commit, because untracking a committed file requires extra surgery with git rm --cached. The git init -b main flag names your default branch main from the start, matching GitHub's convention and saving a rename later.`,
        code: `mkdir -p ~/ai-103-journey && cd ~/ai-103-journey
git init -b main
cat > .gitignore <<'EOF'
# Python
.venv/
__pycache__/
*.pyc
.pytest_cache/
# Secrets and local config
.env
*.local
# OS noise
.DS_Store
EOF
python3 -m venv .venv && source .venv/bin/activate
git add .gitignore
git commit -m "day 29: initialize journey repo with python .gitignore"`,
        codeLang: 'bash',
        output: `Initialized empty Git repository in /Users/you/ai-103-journey/.git/
[main (root-commit) 3f8a1c2] day 29: initialize journey repo with python .gitignore
 1 file changed, 10 insertions(+)
 create mode 100644 .gitignore` },
      { heading: 'Branch, merge, and resolve a conflict',
        body: `Branches let you try something risky — a refactor, a new API client — without endangering working code on main. The daily flow is: create a branch, commit on it, merge it back, delete the branch. When the two branches touched different files or different lines, Git merges silently (often a fast-forward, where main simply advances to your branch's commit). A merge conflict happens when both branches edit the same lines of the same file; Git cannot guess which edit wins, so it marks both and asks you to decide. Conflicts are normal collaboration events, not errors. Practice one deliberately now so the first real one does not rattle you — the exercise below edits the same README line on two branches on purpose.`,
        code: `cd ~/ai-103-journey
echo "# AI-103 Journey" > README.md
echo "Tracking my 90-day prep for Exam AI-103." >> README.md
git add README.md && git commit -m "day 29: add README"
git switch -c experiment
sed -i '' 's/90-day/90 day/g' README.md
git commit -am "day 29: tweak README wording on experiment branch"
git switch main
sed -i '' 's/90-day prep/90-day study plan/' README.md
git commit -am "day 29: clarify README on main"
git merge experiment || true
cat README.md`,
        codeLang: 'bash',
        output: `Auto-merging README.md
CONFLICT (content): Merge conflict in README.md
Automatic merge failed; fix conflicts and then commit the result.
# AI-103 Journey
<<<<<<< HEAD
Tracking my 90-day study plan for Exam AI-103.
=======
Tracking my 90 day prep for Exam AI-103.
>>>>>>> experiment` },
      { heading: 'Finish the conflict and push to GitHub',
        body: `To resolve the conflict, open the file, delete the marker lines (the seven angle brackets, equals signs, and greater-than signs), keep the sentence you actually want, then stage and commit. While a merge is unresolved, Git considers the repo mid-merge; git merge --abort gets you back out if you want to start over. After that, create an empty repository on github.com (New repository, no README — you already have one) and push. From now on, end every study day with a commit and a push. To backfill days 1–28, add the notes and scripts you already wrote, committing them one day at a time with the convention "day NN: topic" so the history reads like a logbook.`,
        code: `cd ~/ai-103-journey
# Edit README.md to a single clean line, then:
printf '# AI-103 Journey\\nTracking my 90-day study plan for Exam AI-103.\\n' > README.md
git add README.md
git commit -m "day 29: resolve merge conflict in README"
git branch -d experiment
# Create the empty repo on github.com first, then:
git remote add origin git@github.com:YOUR-USERNAME/ai-103-journey.git
git push -u origin main
git log --oneline`,
        codeLang: 'bash',
        output: `[main 9c4e7b1] day 29: resolve merge conflict in README
Deleted branch experiment (was 2b1d9f0).
Enumerating objects: 12, done.
To github.com:YOUR-USERNAME/ai-103-journey.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
9c4e7b1 day 29: resolve merge conflict in README
2d5a8c3 day 29: clarify README on main
a17f2e9 day 29: add README
3f8a1c2 day 29: initialize journey repo with python .gitignore` },
      { heading: 'Commit conventions that scale',
        body: `A commit message convention pays off when you review before the exam: git log --oneline becomes a table of contents for 90 days of work. Keep the subject line under 72 characters, use the imperative mood after the day tag ("add", "fix", "refactor"), and put detail in the body only when the why is not obvious. Made a typo in the message of the commit you just made and have not pushed yet? git commit --amend rewrites it safely; never amend anything already pushed. Backfill honestly — commit the code you actually wrote for days 1–28 with their real day numbers. The point is a useful logbook, not a fake-perfect streak. When you finish today, git log --oneline should tell the story of weeks 1–5 in one screen.` }
    ],
    pitfalls: [
      'Committing .venv or .env because .gitignore was added after the first commit — write the ignore file first, and use git rm -r --cached to untrack anything that slipped in.',
      'Panic-deleting a repo when a merge conflict appears — a conflict is a request for a decision, not corruption; edit the marked file, stage it, and commit (or git merge --abort to bail out).',
      'Making one giant commit per week — small daily commits give you real undo points and a readable history for review.'
    ],
    examTie: 'AI-103 expects you to work like an engineer: the "plan" domain covers CI/CD and environment promotion for AI solutions, and every pipeline you will design starts from a clean Git repository with disciplined commits.',
    quiz: [
      { q: 'Why must .gitignore be created before your first commit on this project?',
        choices: [
          'Git refuses to commit without one',
          'Files like .env and .venv are hard to untrack once committed, and a pushed secret must be treated as compromised',
          'GitHub rejects repositories that lack a .gitignore',
          'It speeds up git clone operations'
        ],
        answer: 1,
        explain: 'Git only ignores untracked files. Once .env or .venv is committed you need git rm --cached to untrack it, and any secret already pushed to GitHub should be rotated immediately.' },
      { q: 'During git merge you see lines wrapped in <<<<<<< HEAD, =======, and >>>>>>> experiment. What is Git telling you?',
        choices: [
          'The repository is corrupted and must be re-cloned',
          'The experiment branch was deleted',
          'Both branches changed the same lines; you must edit the file to pick the content, then stage and commit',
          'The merge succeeded automatically'
        ],
        answer: 2,
        explain: 'Conflict markers bracket the two competing versions of the same lines. You resolve by editing the file to the desired final content, removing the markers, then git add and git commit.' },
      { q: 'What is the correct order for the daily branch workflow practiced today?',
        choices: [
          'merge, commit, branch, push',
          'branch, commit, switch back, merge, delete branch',
          'push, branch, commit, merge',
          'commit to main, branch, delete main'
        ],
        answer: 1,
        explain: 'Create the branch, do the work and commit there, switch back to main, merge the branch in, then delete the finished branch to keep the repo tidy.' },
      { q: 'Which commit message best fits the convention adopted for this journey?',
        choices: [
          'fixed stuff',
          'day 29: add merge-conflict practice to README',
          'Update README.md',
          'WIP do not push'
        ],
        answer: 1,
        explain: 'The convention is a day number plus an imperative description. It turns git log --oneline into a reviewable table of contents for the whole 90-day plan.' }
    ]
  },
  {
    day: 30,
    objectives: [
      'Polish a mini-project with type hints, docstrings, tests, and error handling',
      'Build a feature that combines an HTTP API, file persistence, and a dataclass',
      'Run a self-quiz over all of Phase 1 and score it honestly',
      'Identify three weakest Python topics and schedule remediation days'
    ],
    sections: [
      { heading: 'What "polished" means',
        body: `Phase 1 ends today. A polished script is one a colleague could run without you in the room: it has type hints so an editor can catch misuse, a docstring that states inputs and outputs, graceful handling of the failures you can predict (missing files, HTTP errors, bad JSON), and at least a few pytest tests pinning down the core logic. Polish is not gold-plating — it is the same discipline Azure SDK code will demand of you in Phase 2, where every call can fail for quota, auth, or network reasons. Use a concrete definition of done: the script runs end to end from a fresh terminal, pytest is green, a stranger could call every public function correctly from its signature alone, and every predictable failure raises a clear error instead of a traceback five frames deep. Read your own code once as that stranger before you start editing; the parts where you hesitate are exactly the parts that need a type hint or a docstring. Pick your strongest mini-project from the last four weeks and bring it to that bar.` },
      { heading: 'Capstone feature: API + files + dataclasses',
        body: `Build a small tool that fetches data from a public API, models each record with a dataclass, and persists the results to a JSON file — the exact triad you will reuse when you log Azure model responses later. The example below pulls three posts from JSONPlaceholder (a free test API), wraps them in a typed Post dataclass, and writes them to disk with json.dump. Note the defensive pieces: a timeout on the request, a check of the HTTP status, and a clear error if the payload is not what you expected. The urllib library from the standard library is used so the script runs with zero installs, which also keeps your portfolio repo dependency-light.`,
        code: `# save as capstone.py
import json
import urllib.request
from dataclasses import dataclass, asdict

@dataclass
class Post:
    id: int
    title: str
    body: str

def fetch_posts(limit: int = 3) -> list[Post]:
    url = "https://jsonplaceholder.typicode.com/posts"
    req = urllib.request.Request(url, headers={"User-Agent": "ai103-capstone/1.0"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        if resp.status != 200:
            raise RuntimeError(f"API returned HTTP {resp.status}")
        raw = json.load(resp)
    if not isinstance(raw, list):
        raise ValueError("expected a list of posts")
    return [Post(id=p["id"], title=p["title"], body=p["body"]) for p in raw[:limit]]

def save_posts(posts: list[Post], path: str = "posts.json") -> None:
    with open(path, "w", encoding="utf-8") as f:
        json.dump([asdict(p) for p in posts], f, indent=2)

if __name__ == "__main__":
    posts = fetch_posts()
    save_posts(posts)
    print(f"saved {len(posts)} posts; first title: {posts[0].title!r}")`,
        codeLang: 'python' },
      { heading: 'Run it and test it',
        body: `Run the script once to prove it works end to end, then write tests for the parts that do not need the network. The trick is to test your parsing and saving logic with synthetic data rather than hitting the API in CI — fast, deterministic, and it still catches regressions in the dataclass mapping and file format. The tests below use pytest's tmp_path fixture, which hands each test a fresh temporary directory so file-writing tests never litter your project or interfere with each other. Notice what is deliberately not tested: the HTTP call itself, which is someone else's code and someone else's uptime, not yours at all. This mirrors how you will later test Azure-calling code: mock the service, test your logic for real.`,
        code: `python3 capstone.py
cat posts.json | head -8`,
        codeLang: 'bash',
        output: `saved 3 posts; first title: 'sunt aut facere repellat provident occaecati excepturi optio reprehenderit'
[
  {
    "id": 1,
    "title": "sunt aut facere repellat provident occaecati excepturi optio reprehenderit",
    "body": "quia et suscipit\\nsuscipit recusandae consequuntur expedita..."
  },` },
      { heading: 'Tests that do not touch the network',
        body: `These two tests pin down the capstone's contract without any network. The first is a roundtrip: save a known Post to a temp file, read the JSON back, and assert the exact dict structure — if anyone later changes the field names or the file format, this test fails immediately. The second guards the dataclass itself, confirming the fields exist with the right types. Run them with python3 -m pytest test_capstone.py -q; the two dots in the output are one passing test each. Two tests is honestly enough for a script this size — the goal is a green safety net you trust, not coverage theater, and you will reuse this exact pattern (fixture data in, assert structure out) for the Azure response-parsing code in Phase 2.`,
        code: `# save as test_capstone.py
import json
from capstone import Post, save_posts

def test_save_posts_roundtrip(tmp_path):
    posts = [Post(id=1, title="hello", body="world")]
    out = tmp_path / "posts.json"
    save_posts(posts, path=str(out))
    data = json.loads(out.read_text(encoding="utf-8"))
    assert data == [{"id": 1, "title": "hello", "body": "world"}]

def test_post_is_typed():
    p = Post(id=7, title="t", body="b")
    assert isinstance(p.id, int) and p.title == "t"`,
        codeLang: 'python',
        output: `$ python3 -m pytest test_capstone.py -q
..                                                                       [100%]
2 passed in 0.04s` },
      { heading: 'Close out Phase 1 honestly',
        body: `Finish with a self-quiz: without looking at notes, write from memory a list comprehension, a dataclass with a default value, a pytest test using tmp_path, and a try/except that catches a specific exception. Score each out of five, and write the scores down — a number you recorded is a baseline you can beat. Then list your three weakest topics from the whole phase — common ones are decorators, generators, and async — and write them into your calendar on the spare review days later in the plan, with a concrete mini-exercise for each ("rewrite my retry helper as a decorator", not "review decorators"). Be honest in both directions: if something felt easy, say so and drop it from review so your spare days go where they matter. Phase 2 assumes this foundation is solid — every Azure SDK sample you meet uses keyword arguments, context managers, dataclasses, and exception handling without explaining them — and the exam's code-reading questions assume it too. Commit everything with the day convention before you stop: the capstone, its tests, and your scores.` }
    ],
    pitfalls: [
      'Testing against the live API in unit tests — network tests are slow, flaky, and fail offline; test your parsing and persistence with local fixtures instead.',
      'Catching bare except or swallowing errors silently — catch specific exceptions and either handle or re-raise with context, because silent failures in Azure client code cost real money to debug.',
      'Skipping the self-quiz because the project feels done — retrieval practice is what moves Phase 1 knowledge into long-term memory for the exam.'
    ],
    examTie: 'Every AI-103 implementation task — calling a Foundry deployment, parsing its JSON response, logging results — is this exact pattern of typed models, defensive I/O, and tested logic, just with the Azure SDK in place of urllib.',
    quiz: [
      { q: 'Why do the capstone tests avoid calling the real API?',
        choices: [
          'pytest cannot make HTTP requests',
          'Network calls in unit tests are slow, flaky, and fail without connectivity; logic should be tested with local data',
          'The API charges per request',
          'urllib does not work inside pytest'
        ],
        answer: 1,
        explain: 'Unit tests should be fast and deterministic. You mock or fixture the external boundary (here, the HTTP call) and test your own mapping and persistence logic for real.' },
      { q: 'What does asdict(p) from the dataclasses module do in save_posts?',
        choices: [
          'Validates the dataclass fields',
          'Converts a dataclass instance to a plain dict so json.dump can serialize it',
          'Sorts the dataclass fields alphabetically',
          'Copies the instance to protect it from mutation'
        ],
        answer: 1,
        explain: 'json.dump only handles plain Python containers. asdict recursively converts a dataclass instance into a dict of its fields, which serializes cleanly.' },
      { q: 'Why does fetch_posts pass timeout=10 to urlopen?',
        choices: [
          'To make the request faster',
          'So a hung server fails with an exception after 10 seconds instead of blocking the program forever',
          'To limit the response to 10 posts',
          'It is required by the JSONPlaceholder API'
        ],
        answer: 1,
        explain: 'Without a timeout, a stalled connection can block indefinitely. The same habit matters even more with Azure endpoints, where every SDK call should have bounded waiting.' },
      { q: 'What is the point of the end-of-phase self-quiz?',
        choices: [
          'It is required to unlock Phase 2 content',
          'Retrieval practice from memory strengthens retention and exposes weak topics to schedule for review',
          'It generates a score for the GitHub README',
          'It replaces writing tests for the project'
        ],
        answer: 1,
        explain: 'Testing yourself from memory is one of the most effective study techniques. It also surfaces your weakest topics so you can deliberately schedule them into spare review days.' }
    ]
  },
  {
    day: 31,
    objectives: [
      'Sign in to the Azure portal and locate your subscription and current spending',
      'Create the rg-ai103-labs resource group in your nearest region',
      'Explain the Foundry hierarchy of hub, project, and deployment',
      'Skim the AI-103 study guide and flag your least-familiar domains'
    ],
    sections: [
      { heading: 'Welcome to Phase 2',
        body: `Today you switch from pure Python to Azure. Everything you build for the next 54 days lives inside one resource group, so getting organized now saves real money later. A resource group is a logical container: it shares a lifecycle (delete the group, delete everything in it), a region, and a cost boundary in billing reports. Your budget is 150 dollars a month, which is comfortable for serverless, pay-per-token experimentation but not for always-on provisioned capacity — so the rule from day one is: everything goes in rg-ai103-labs, and when a lab ends, you delete what you are not using.` },
      { heading: 'Sign in and check spending',
        body: `Open portal.azure.com and sign in with your tenant account. In the search bar type "Subscriptions" and open yours; note the subscription name and ID. Then search "Cost Management" and open Cost analysis scoped to your subscription — this is where you will verify spending every week of the journey. Set a budget alert now: Cost Management -> Budgets -> Add, set 150 dollars per month with an alert at 80 percent. Do the same from the CLI, which you will use constantly from here on. The az login --use-device-code flow prints a code and a URL; authenticate in the browser and the CLI session is established without any password on the command line.`,
        code: `brew list azure-cli || brew install azure-cli
az login --use-device-code
az account show --output table
az account list-locations --query "[?metadata.regionType=='Physical'].name" -o tsv | head -5`,
        codeLang: 'bash',
        output: `To sign in, use a web browser to open the page https://microsoft.com/devicelogin and enter the code X9XXXXXXX to authenticate.
Name        CloudName    SubscriptionId                        State    IsDefault
----------  -----------  ------------------------------------  -------  ----------
My Tenant   AzureCloud   11111111-2222-3333-4444-555555555555  Enabled  True
eastus
eastus2
westus
westus2
westus3` },
      { heading: 'Create the lab resource group',
        body: `Pick the region physically nearest to you — lower latency in every lab, and some model deployments are region-limited, so note your choice; you will use it consistently. In the portal: search "Resource groups" -> Create -> Subscription: yours, Name: rg-ai103-labs, Region: your nearest -> Review + create. The CLI equivalent is one line. A resource group itself is free; you only pay for resources placed inside it.`,
        code: `az group create --name rg-ai103-labs --location eastus
az group show --name rg-ai103-labs --query "{name:name, region:location, state:properties.provisioningState}" -o json`,
        codeLang: 'bash',
        output: `{
  "name": "rg-ai103-labs",
  "region": "eastus",
  "state": "Succeeded"
}` },
      { heading: 'What Foundry actually is',
        body: `Microsoft Foundry (ai.azure.com) is the unified platform for building AI apps and agents on Azure, and it is the organizing concept for the entire exam. Three nouns matter. A hub (in the classic view) or Foundry resource is the top-level container that holds shared configuration: connections to other Azure services, security settings, and governance. A project lives inside it and is your actual workspace — the exam and the SDKs address everything through a project endpoint, and each project gets its own deployments, agents, evaluations, and traces. A deployment is a specific model (say, a mini-class chat model) made callable under a name inside your resource. Two portals, two jobs: portal.azure.com manages the Azure resources (create, delete, RBAC, cost); ai.azure.com is where you work inside projects (deploy models, use playgrounds, build agents, run evaluations). Spend ten minutes clicking through ai.azure.com now — model catalog, playgrounds, the left navigation — so the environment is familiar before week 6. One useful mental model: the resource group answers "who pays and who can delete it", the Foundry resource answers "which models and connections are available", and the project answers "which app am I building right now". Learn the portal split well, because exam questions assume you know which tool does what.` },
      { heading: 'Skim the study guide',
        body: `Open the official AI-103 study guide (linked from your day view) and read it end to end — 20 minutes, no deep dives. The five domains map directly onto this app's domain tags: plan, genai, vision, text, and extract, and the guide lists the exact skill wording the exam writers use, so the phrasing you see in questions will feel familiar if you have read it. Write down the two or three sections that feel least familiar; for most working engineers those are monitoring/evaluation and the vision or speech services. Those flagged sections become your priority weeks later — when you reach them in the curriculum, budget an extra hour. Finish today by committing a notes file to your repo with your region, subscription ID, resource group name, and your flagged domains.` }
    ],
    pitfalls: [
      'Creating resources in random regions and resource groups over the coming weeks — scattered resources are invisible in cost analysis and painful to clean up; everything goes in rg-ai103-labs, in one region.',
      'Skipping the budget alert because the tenant is "just for study" — a forgotten provisioned deployment can burn the 150 dollars in days.',
      'Confusing portal.azure.com (resource management) with ai.azure.com (project work) — knowing which tool does which job is itself exam material.'
    ],
    examTie: 'This day maps to the "plan" domain skill of selecting and provisioning the Azure resources for an AI solution — resource groups, regions, and the Foundry hub/project/deployment hierarchy are the vocabulary the exam questions are written in.',
    quiz: [
      { q: 'Why does the journey put every Azure resource into a single resource group, rg-ai103-labs?',
        choices: [
          'Azure requires all AI resources to share one group',
          'It gives one lifecycle and cost boundary: you can review spending and delete everything at once',
          'Resources in the same group share API keys automatically',
          'It reduces latency between resources'
        ],
        answer: 1,
        explain: 'A resource group is a lifecycle and billing container. Deleting the group deletes all contained resources, and cost analysis can filter by group — exactly what a fixed study budget needs.' },
      { q: 'In the Foundry hierarchy, where does a model deployment live?',
        choices: [
          'At the subscription level, shared by all projects',
          'Inside a resource group but outside any hub',
          'Inside the Foundry resource, addressed through your project endpoint',
          'Inside Azure Storage as a container'
        ],
        answer: 2,
        explain: 'Deployments are created within your Foundry resource and consumed through a project endpoint. The project is the working unit for building, evaluating, and observing your AI app.' },
      { q: 'Which command creates the lab resource group from the CLI?',
        choices: [
          'az resource create --name rg-ai103-labs',
          'az group create --name rg-ai103-labs --location eastus',
          'az foundry group new rg-ai103-labs',
          'az ml resource-group init rg-ai103-labs'
        ],
        answer: 1,
        explain: 'az group create is the Azure CLI command for resource groups; --location sets the region. The other commands either do not exist or create different resource types.' },
      { q: 'What should you do in Cost Management on day one, before creating any billable resource?',
        choices: [
          'Purchase a reservation for AI services',
          'Export last year\u2019s invoice',
          'Set a monthly budget with an alert at 80 percent of your 150-dollar limit',
          'Convert the subscription to pay-as-you-go'
        ],
        answer: 2,
        explain: 'A budget alert emails you before you overspend. With pay-per-token lab work it may never fire, but it is the safety net if you ever leave a provisioned resource running.' }
    ]
  },
  {
    day: 32,
    objectives: [
      'Create a Foundry resource in rg-ai103-labs using the portal',
      'Create a project inside it and inspect its settings and connections',
      'Locate the project endpoint and keys, and plan the move to keyless auth',
      'Record resource names and region for the day-84 teardown'
    ],
    sections: [
      { heading: 'Two portals, one resource',
        body: `Today you stand up the Foundry resources you will use for the rest of the journey. You can start from either portal. In ai.azure.com, sign in and choose "Create new" -> "Azure AI Foundry resource", which walks you through the Azure resource plus a default project in one flow. In portal.azure.com, choose "Create a resource" and search for "Azure AI Foundry". Either way, set Resource group to rg-ai103-labs and Region to the one you chose yesterday. Name the resource something globally unique like foundry-ai103-YOURINITIALS — the name becomes part of your endpoint URL, so it must be unique across Azure. The create flow may also offer to set up dependent resources such as storage; accept the defaults, since several Foundry features (agents, evaluations) rely on them.` },
      { heading: 'Create from the CLI',
        body: `Under the hood, a Foundry resource is an Azure AI services multi-service account, so the CLI equivalent uses the cognitiveservices commands. The --custom-domain flag sets the unique DNS name and is required for features like Entra ID authentication, which you will adopt later. Creation takes about a minute. Note that the free tier is not available for the multi-service kind in most regions, but you are only charged for what you call — an idle Foundry resource with no deployments costs nothing.`,
        code: `az cognitiveservices account create \\
  --name foundry-ai103-jdo \\
  --resource-group rg-ai103-labs \\
  --location eastus \\
  --kind AIServices \\
  --sku S0 \\
  --custom-domain foundry-ai103-jdo \\
  --yes
az cognitiveservices account show -n foundry-ai103-jdo -g rg-ai103-labs \\
  --query "{endpoint:properties.endpoint, state:properties.provisioningState}" -o json`,
        codeLang: 'bash',
        output: `{
  "endpoint": "https://foundry-ai103-jdo.cognitiveservices.azure.com/",
  "state": "Succeeded"
}` },
      { heading: 'Create and explore your project',
        body: `Back in ai.azure.com, open your new resource and choose "Create project" (or use the default project created in the flow). Name it proj-ai103-labs. The project is where the exam lives: model deployments, the chat playground, agents, evaluations, and tracing are all per-project. Open the project settings page and look at three things: the project endpoint (a URL like https://your-resource.services.ai.azure.com/api/projects/proj-ai103-labs), the Connections section (where links to Azure AI Search, storage, and other services will appear in later weeks), and the Users section (role-based access for collaborators). That Users page is your first sight of how access really works on Azure: people and apps get roles on the resource, such as Azure AI Developer, rather than copies of a key — keep that in mind for section four.`,
        code: `az cognitiveservices account project create \\
  --name proj-ai103-labs \\
  --cognitive-services-account-name foundry-ai103-jdo \\
  --resource-group rg-ai103-labs \\
  --location eastus 2>/dev/null || \\
echo "if the project extension is unavailable, create the project in ai.azure.com instead"`,
        codeLang: 'bash',
        output: `{
  "name": "proj-ai103-labs",
  "provisioningState": "Succeeded",
  "type": "Microsoft.CognitiveServices/accounts/projects"
}` },
      { heading: 'Endpoint, keys, and the keyless plan',
        body: `In the Foundry portal, open your project and find "View keys and endpoint" (or in the Azure portal, your resource -> "Keys and Endpoint"). You get two interchangeable keys and the endpoint. Two keys exist so you can rotate without downtime: move callers to key two, regenerate key one, move back. Keys work everywhere and are fine for this week, but they are shared secrets: anyone holding one can spend your money, and Azure cannot tell one key-holder from another. The exam strongly prefers keyless authentication with Microsoft Entra ID and managed identities, where each caller has its own identity and a role assignment such as Cognitive Services OpenAI User — week 7 of this journey switches you over. Today, just record where keys live and plan not to hardcode them. Put the endpoint in a local .env file (already gitignored from day 29), never in source.`,
        code: `cd ~/ai-103-journey
cat >> .env <<'EOF'
FOUNDRY_ENDPOINT=https://foundry-ai103-jdo.cognitiveservices.azure.com/
FOUNDRY_PROJECT=proj-ai103-labs
AZURE_REGION=eastus
EOF
cat >> notes.md <<'EOF'
# Lab inventory (teardown on day 84)
- Resource group: rg-ai103-labs (eastus)
- Foundry resource: foundry-ai103-jdo (S0, AIServices kind)
- Project: proj-ai103-labs
EOF
git add notes.md && git commit -m "day 32: record Foundry lab inventory"`,
        codeLang: 'bash',
        output: `[main 4b2c9d1] day 32: record Foundry lab inventory
 1 file changed, 4 insertions(+)` },
      { heading: 'Cost check',
        body: `An empty Foundry resource and project cost nothing to keep alive — you pay when you deploy models and call them, or when attached services (like Azure AI Search) run. Still, build the habit now: at the end of every Azure day, open Cost Management -> Cost analysis, filter by rg-ai103-labs, and confirm the number is what you expect. Today it should be zero. If it is ever not zero and you do not know why, find the resource and delete it before investigating further. And keep the inverse habit for later weeks: when a lab creates something that bills by the hour (a provisioned deployment, a search service on a paid tier), delete it — or the whole rg-ai103-labs group if the lab phase is over — the same day.` }
    ],
    pitfalls: [
      'Picking a non-unique resource name and getting a confusing create failure — the name becomes a DNS subdomain, so it must be globally unique; add your initials or a short random suffix.',
      'Pasting the API key into a Python file and committing it — keys go in .env (gitignored) or better, get replaced by Entra ID keyless auth in week 7.',
      'Creating the resource in a different region than planned — several model deployments are region-gated, and moving means recreating; stay in your chosen region all journey.'
    ],
    examTie: 'The "plan" domain tests whether you can provision and organize Foundry resources — hub vs project, project endpoints, connections, and the move from API keys to managed identity are all named exam skills.',
    quiz: [
      { q: 'What kind of Azure resource is a Foundry resource under the hood?',
        choices: [
          'An Azure Machine Learning compute cluster',
          'An Azure AI services multi-service account (kind AIServices)',
          'A Storage account with blob containers',
          'An Azure Kubernetes Service cluster'
        ],
        answer: 1,
        explain: 'Foundry resources are created as cognitive services accounts of kind AIServices, which is why az cognitiveservices account create is the CLI equivalent of the portal flow.' },
      { q: 'Why is --custom-domain required when creating the Foundry resource with the CLI?',
        choices: [
          'It enables the free pricing tier',
          'It sets the unique DNS name, which is required for features like Entra ID (keyless) authentication',
          'It binds the resource to a virtual network',
          'It is purely cosmetic and never required'
        ],
        answer: 1,
        explain: 'The custom domain becomes the resource\u2019s endpoint hostname. Token-based (Entra ID) authentication requires a custom subdomain, which is why you set it now ahead of the week-7 keyless switch.' },
      { q: 'Where should the project endpoint and keys be stored during this journey?',
        choices: [
          'Hardcoded as constants in each script',
          'In a committed config.json so the repo is self-contained',
          'In a gitignored .env file, with keys slated for replacement by Entra ID auth',
          'In the GitHub README for easy access'
        ],
        answer: 2,
        explain: 'Endpoints and keys are local configuration and secrets. The .env file was gitignored on day 29; committing keys to GitHub means treating them as compromised and rotating them.' },
      { q: 'Why do Foundry resources expose two API keys instead of one?',
        choices: [
          'One key is read-only and one is read-write',
          'So you can rotate credentials without downtime: move callers to the second key, regenerate the first, then move back',
          'The second key is a backup for Microsoft support',
          'Two keys double your rate limit'
        ],
        answer: 1,
        explain: 'Both keys grant identical access. The pair exists purely to support zero-downtime rotation — a standard secret-management practice that the keyless (Entra ID) approach makes unnecessary.' }
    ]
  },
  {
    day: 33,
    objectives: [
      'Browse the Foundry model catalog and filter by task type',
      'Compare a flagship LLM with a mini-class model on cost and capability',
      'Select an embedding model and a multimodal model for later labs',
      'Write a "right model for the task" note with three concrete examples'
    ],
    sections: [
      { heading: 'The model catalog',
        body: `In ai.azure.com, open the Model catalog from the left navigation. It lists hundreds of models — from OpenAI (the GPT families), Microsoft (Phi), Meta (Llama), Mistral, Cohere, and more — each card showing the task it performs, the provider, and how it can be deployed. Use the filters on the left: filter by task (chat completion, embeddings, image generation, audio) and by collection. Open two or three model cards and actually read them: a card tells you the context window, the supported deployment types, benchmark highlights, and license terms for open models — all inputs to a selection decision. Notice also that the catalog mixes first-party models (sold and billed by Microsoft) with partner and open models, which can carry different billing meters and terms; for this journey you will stay on first-party and Microsoft models so every charge lands in one place. The exam expects you to know the categories cold: LLMs for reasoning and generation, small language models (SLMs) for cheap focused tasks, embedding models for retrieval, and multimodal models that accept images or audio alongside text.` },
      { heading: 'Flagship vs mini-class',
        body: `The single most useful cost skill for this journey is knowing the flagship/mini split. A flagship like GPT-4.1 maximizes reasoning quality and context size; its mini-class sibling (GPT-4.1-mini) is dramatically cheaper per token and handles the large majority of everyday tasks — classification, summarization, straightforward chat, tool calling — with quality most users cannot distinguish. Rule of thumb for your budget: default to mini-class for every lab, and reach for a flagship only when a lab specifically compares quality or the task genuinely needs deep reasoning. On the exam, "cost-effective" in a scenario almost always points at the mini-class or an SLM like Phi-4.`,
        code: `# indicative pay-per-token pricing (USD per 1M tokens) — check the catalog for current numbers
cat <<'EOF'
model            input   output   class
gpt-4.1          ~2.00   ~8.00    flagship LLM
gpt-4.1-mini     ~0.40   ~1.60    mini LLM
gpt-4.1-nano     ~0.10   ~0.40    nano LLM
Phi-4            ~0.13   ~0.50    SLM (serverless)
text-embedding-3-small  ~0.02   -    embeddings
EOF`,
        codeLang: 'bash',
        output: `model            input   output   class
gpt-4.1          ~2.00   ~8.00    flagship LLM
gpt-4.1-mini     ~0.40   ~1.60    mini LLM
gpt-4.1-nano     ~0.10   ~0.40    nano LLM
Phi-4            ~0.13   ~0.50    SLM (serverless)
text-embedding-3-small  ~0.02   -    embeddings` },
      { heading: 'Pick your lab models',
        body: `Decide today which models you will deploy in week 6 so there is no browsing paralysis later. For chat and agents: a mini-class model such as GPT-4.1-mini. For embeddings: text-embedding-3-small — cheap, strong, and the natural partner for the AI Search labs in the extract domain. For multimodal: a GPT-4o-class model that accepts images, which the vision weeks will use for captioning and visual Q&A. Optionally note an SLM (Phi-4) for the deployment-options comparison on day 35. Two selection criteria beyond price are worth writing down: context window (how many tokens the model can consider at once — matters when you start stuffing retrieved document chunks into prompts) and token limits on output, which cap how long a single response can be. Write your four choices into notes.md; exam questions that say "choose a model" are really asking whether you can match capability class to scenario.` },
      { heading: 'List what your resource can see',
        body: `Model availability varies by region and changes often, so verify against your own resource rather than trusting any table (including the one above). The CLI can list the models available to your Foundry resource in your region. If a model you want is missing, that is a region problem, not an account problem — another reason you picked a well-supported region like eastus on day 31.`,
        code: `az cognitiveservices account list-models \\
  --name foundry-ai103-jdo \\
  --resource-group rg-ai103-labs \\
  --query "[].{name:name, version:version, kind:kind}" -o table | head -15`,
        codeLang: 'bash',
        output: `Name                      Version    Kind
------------------------  ---------  ----------
gpt-4.1-mini              2025-04-14 OpenAI
gpt-4.1-nano              2025-04-14 OpenAI
gpt-4o                    2024-11-20 OpenAI
text-embedding-3-small    1          OpenAI
text-embedding-3-large    1          OpenAI` },
      { heading: 'Write the "right model" note',
        body: `Close the day by writing one paragraph in notes.md titled "Right model for the task" with three examples in your own words. For instance: a customer-support chatbot answering from product docs gets a mini-class LLM plus text-embedding-3-small for retrieval; a pipeline extracting totals from 50,000 receipts gets the cheapest model that is accurate enough, because per-token cost dominates at volume; a mobile app captioning photos for accessibility gets a multimodal model. Add a fourth of your own from your day job if you can — anchoring the pattern to a system you know makes it stick. Commit the note. This exercise is the written form of an entire exam skill family.` }
    ],
    pitfalls: [
      'Assuming a model in the public catalog is deployable in your region — always confirm with the deploy dialog or list-models for your resource before designing around it.',
      'Reaching for the flagship by default "to be safe" — at 5x to 20x the token price, that habit exhausts a study budget and is the wrong answer to exam scenarios that emphasize cost.',
      'Treating embedding models as interchangeable with chat models — embeddings produce vectors for retrieval, not text; a chat model cannot substitute in a vector index pipeline.'
    ],
    examTie: 'The "plan" domain explicitly tests choosing between LLMs, SLMs, and multimodal models per scenario, plus cost-aware model selection — exactly the flagship/mini/embedding reasoning you practiced today.',
    quiz: [
      { q: 'A scenario asks for the most cost-effective model to summarize support tickets in bulk with good quality. Which class should you choose first?',
        choices: [
          'The flagship GPT-4.1 for maximum quality',
          'A mini-class model such as GPT-4.1-mini',
          'An embedding model such as text-embedding-3-small',
          'An image generation model'
        ],
        answer: 1,
        explain: 'Mini-class models handle summarization well at a fraction of flagship token prices. When an exam scenario stresses cost-effectiveness with standard task difficulty, mini-class (or an SLM) is the intended answer.' },
      { q: 'What is the role of text-embedding-3-small in your planned labs?',
        choices: [
          'Generating chat responses in the playground',
          'Converting text into vectors so Azure AI Search can retrieve similar content',
          'Transcribing audio for speech labs',
          'Moderating unsafe content'
        ],
        answer: 1,
        explain: 'Embedding models map text to dense vectors. Those vectors populate a search index so retrieval (RAG) can find semantically similar chunks — embeddings never generate prose.' },
      { q: 'az cognitiveservices account list-models shows your desired model missing. What is the most likely cause?',
        choices: [
          'Your subscription is suspended',
          'The model is not available in your resource\u2019s region',
          'The CLI is outdated',
          'You forgot to create a project'
        ],
        answer: 1,
        explain: 'Model availability is regional. If a model is absent from the list for your resource, deploying it requires a region where it is offered — it is not an account or permission problem.' },
      { q: 'When is choosing a flagship LLM over its mini-class sibling justified in a scenario?',
        choices: [
          'Always — newer is better',
          'When the task needs deep reasoning or maximum quality and the scenario accepts the higher per-token cost',
          'Only when the mini model is deprecated',
          'When the prompt is longer than 100 tokens'
        ],
        answer: 1,
        explain: 'Flagships earn their premium on hard reasoning and quality-critical tasks. The exam rewards matching capability to need, so "most cost-effective" or "high volume" scenarios point away from flagships.' }
    ]
  },
  {
    day: 34,
    objectives: [
      'Match five scenarios to the appropriate Foundry service and model',
      'Decide when to use grounding, vector search, or fine-tuning',
      'Map agent scenarios to memory, tool, and knowledge integration needs',
      'Verify selections against the study guide wording for choosing services'
    ],
    sections: [
      { heading: 'The exam\u2019s favorite question shape',
        body: `A large share of AI-103 questions is "You are building X. Which service/model/approach should you use?" The skill is pattern-matching a scenario to a small decision tree, and today you build that tree. Work five scenarios in writing before reading the next section: (1) a FAQ chatbot for a small business, (2) Q&A over 10,000 internal PDFs, (3) alt-text generation for a photo library, (4) an agent that checks order status and issues refunds, (5) a voice interface for a mobile app. For each, name the service, the model class, and the data approach.` },
      { heading: 'The five scenarios, answered',
        body: `One: FAQ chatbot — a Foundry project with a mini-class chat deployment; if the FAQ is short, paste it into the system prompt (grounding via prompt) and skip infrastructure. Two: Q&A over 10,000 PDFs — retrieval-augmented generation: chunk and embed the documents into Azure AI Search (vector or hybrid index), and have the mini-class LLM answer with citations from retrieved chunks. Three: alt-text — a multimodal model (GPT-4o class) or the Image Analysis captions API for pure captioning. Four: order-status agent — a Foundry agent with function-calling tools wired to your order APIs, plus content safety guardrails. Five: voice interface — Azure Speech (speech-to-text in, text-to-speech out) wrapping your chat deployment as the agent's modality. Notice the pattern: every answer names one Azure service, one model class, and one data strategy. If any of the three is missing from your answer, it is not complete.`,
        code: `# save as scenarios.py — your five answers as a checkable matrix
rows = [
    ("FAQ chatbot",        "Foundry chat deployment", "mini-class LLM", "ground FAQ in system prompt"),
    ("Doc Q&A (10k PDFs)", "Foundry + Azure AI Search", "mini LLM + text-embedding-3-small", "RAG: vector/hybrid index"),
    ("Alt-text for photos", "Image Analysis / multimodal", "GPT-4o class", "none — image is the input"),
    ("Order/refund agent", "Foundry agent", "mini-class LLM", "function tools + policy index + guardrails"),
    ("Voice interface",    "Azure Speech", "speech-to-text / text-to-speech", "wraps the chat deployment"),
]
width = max(len(r[0]) for r in rows)
for scenario, service, model, data in rows:
    print(f"{scenario:<{width}} | {service} | {model} | {data}")`,
        codeLang: 'python',
        output: `FAQ chatbot         | Foundry chat deployment | mini-class LLM | ground FAQ in system prompt
Doc Q&A (10k PDFs)  | Foundry + Azure AI Search | mini LLM + text-embedding-3-small | RAG: vector/hybrid index
Alt-text for photos | Image Analysis / multimodal | GPT-4o class | none — image is the input
Order/refund agent  | Foundry agent | mini-class LLM | function tools + policy index + guardrails
Voice interface     | Azure Speech | speech-to-text / text-to-speech | wraps the chat deployment` },
      { heading: 'Grounding vs vector search vs fine-tuning',
        body: `When a model needs knowledge it does not have, you have three escalating options, and the exam wants them in this order. First, ground it in the prompt: cheap and instant, fine for small stable facts like a one-page FAQ. Second, retrieval (RAG) with vector or hybrid search: the default for large or frequently changing corpora — you retrieve relevant chunks at question time, so updates mean reindexing, not retraining. Third, fine-tuning: last resort. Fine-tuning changes model behavior and style, not knowledge; it costs training time, hosting, and maintenance, and it goes stale the moment your data changes. A scenario that says "answers must reflect this week's policy documents" is always RAG, never fine-tuning.`,
        code: `# save as decide.py — the decision tree as runnable code
def choose_knowledge_strategy(corpus_docs: int, changes_weekly: bool,
                              needs_new_behavior: bool) -> str:
    if needs_new_behavior:
        return "fine-tune (last resort: teaches style/behavior, not fresh facts)"
    if corpus_docs <= 5 and not changes_weekly:
        return "ground in the prompt (system message) — cheapest, zero infra"
    return "RAG: embed into Azure AI Search, retrieve at question time"

scenarios = {
    "FAQ chatbot (1 page, stable)": choose_knowledge_strategy(1, False, False),
    "10k internal PDFs, updated weekly": choose_knowledge_strategy(10000, True, False),
    "must answer in strict JSON schema": choose_knowledge_strategy(10000, True, True),
}
for name, plan in scenarios.items():
    print(f"{name:38s} -> {plan}")`,
        codeLang: 'python',
        output: `FAQ chatbot (1 page, stable)           -> ground in the prompt (system message) — cheapest, zero infra
10k internal PDFs, updated weekly      -> RAG: embed into Azure AI Search, retrieve at question time
must answer in strict JSON schema      -> fine-tune (last resort: teaches style/behavior, not fresh facts)` },
      { heading: 'Memory, tools, and knowledge for agents',
        body: `Agent scenarios add three integration questions the exam checks separately. Memory: does the agent need to recall earlier turns or past sessions? Conversation history within a thread is built in; durable cross-session memory is a design choice you add. Tools: what can the agent do — call an order API via function calling, run code, search the web? Each capability is a declared tool with a schema the model reads to decide when and how to call it. Knowledge: what must it know — usually a search index attached for retrieval. The refund agent from scenario four needs all three: thread memory for the conversation, function tools for "get order" and "issue refund", and a policy index so it quotes the refund rules correctly. Guardrails (content filters, and human approval before the refund executes) complete the picture. When you analyze an agent scenario, write the four headers — memory, tools, knowledge, guardrails — and force yourself to fill each one, even if the answer is "not needed"; an explicit "not needed" means you decided, rather than forgot.` },
      { heading: 'Check yourself against the study guide',
        body: `Open the study guide and find the "plan" domain wording about selecting appropriate services, models, and retrieval approaches. Read each of your five scenario answers against that wording and adjust any mismatch in vocabulary — the exam marks answers using Microsoft's names ("Azure AI Search", "Foundry", "Content Safety"), so use those names in your notes. Commit your scenario write-up as notes/day34-services.md; you will reuse it as a cheat sheet in the review weeks.` }
    ],
    pitfalls: [
      'Jumping to fine-tuning when the scenario is really about fresh or private knowledge — knowledge problems are retrieval problems; fine-tuning teaches behavior, not facts.',
      'Proposing vector search for a one-page FAQ — grounding small stable content in the system prompt is simpler, faster, and free of search infrastructure.',
      'Forgetting the guardrail half of an agent answer — an agent that can issue refunds needs content safety and a human approval step, and exam scenarios score that omission.'
    ],
    examTie: 'This is the "plan" domain\u2019s core selection skill verbatim: choose the appropriate services, models, tools, and retrieval methods for a scenario, and justify grounding versus search versus fine-tuning.',
    quiz: [
      { q: 'You must build Q&A over 10,000 internal PDFs that change weekly. Which approach fits?',
        choices: [
          'Fine-tune a model on the PDFs every week',
          'Paste all PDFs into the system prompt',
          'RAG: chunk and embed the PDFs into Azure AI Search and retrieve relevant chunks at question time',
          'Train a custom classification model'
        ],
        answer: 2,
        explain: 'Large, frequently changing corpora are the textbook RAG case. Reindexing reflects updates immediately, while fine-tuning is slow, costly, and stale the moment a document changes.' },
      { q: 'Why is fine-tuning considered the last resort for knowledge needs?',
        choices: [
          'It is against Azure policy',
          'It teaches behavior and style rather than fresh knowledge, and adds training, hosting, and staleness costs',
          'Fine-tuned models cannot be deployed',
          'It only works for image models'
        ],
        answer: 1,
        explain: 'Fine-tuning adjusts how a model responds, not what it knows about your current data. It also creates ongoing hosting and retraining obligations, so prompt grounding and RAG are always tried first.' },
      { q: 'An agent must check order status via your internal API and quote refund policy from documents. Which integrations does it need?',
        choices: [
          'Only a bigger language model',
          'A function-calling tool for the order API plus a knowledge connection to the policy index',
          'Fine-tuning on past support chats',
          'A speech-to-text deployment'
        ],
        answer: 1,
        explain: 'Acting on the world is a tool (function calling against the API); knowing policy is knowledge (retrieval from a search index). Both attach to the agent alongside its thread memory.' },
      { q: 'For a small business FAQ that fits on one page and rarely changes, the best grounding approach is:',
        choices: [
          'Build a vector index in Azure AI Search',
          'Fine-tune on the FAQ text',
          'Include the FAQ directly in the system prompt',
          'Deploy a provisioned-throughput flagship model'
        ],
        answer: 2,
        explain: 'Small, stable content rides in the system prompt with zero infrastructure and zero extra cost. Search indexes and fine-tuning solve problems this scenario does not have.' }
    ]
  },
  {
    day: 35,
    objectives: [
      'Describe the Foundry deployment types and when each applies',
      'Compare serverless pay-per-token with provisioned throughput on cost behavior',
      'Choose the deployment type that fits a 150-dollar monthly study budget',
      'Sketch a CI/CD promotion path for model and agent deployments'
    ],
    sections: [
      { heading: 'How models get deployed',
        body: `Deploying a model in Foundry means making it callable under a deployment name at your endpoint. The main decision is the deployment type. Serverless / Global Standard is pay-per-token: no standing charge, you pay only for tokens processed, with shared capacity and per-minute rate limits (measured in tokens per minute — hit the quota and calls return HTTP 429 until the window resets). Provisioned Throughput (PTU) reserves dedicated capacity billed by the hour whether or not you call it, buying predictable latency and high sustained volume. Between them sit variants like Data Zone (data processed within a geographic boundary for compliance) and Batch (large offline jobs submitted as files, at a discount, with results returned within a window, commonly 24 hours). The exam tests matching these to scenario constraints: cost, latency, throughput, and data residency.` },
      { heading: 'Cost behavior: tokens vs reservation',
        body: `Pay-per-token has a floor of zero: a quiet week costs a quiet amount. Provisioned throughput has a floor of the hourly PTU rate times 730 hours a month — a single PTU can cost more than your entire monthly budget, and the meter runs while you sleep. The break-even question is volume: provisioned wins only when sustained token volume is high enough that per-token billing would exceed the reservation, or when you contractually need guaranteed latency. Run the numbers for a study workload to see why the choice is not close.`,
        code: `# save as deploy_cost.py
def monthly_serverless_cost(million_tokens_per_day: float,
                            blended_per_1m: float = 1.0) -> float:
    return million_tokens_per_day * blended_per_1m * 30

def monthly_ptu_cost(ptu_count: int = 1, hourly_per_ptu: float = 2.0) -> float:
    return ptu_count * hourly_per_ptu * 24 * 30

heavy_lab_day = monthly_serverless_cost(million_tokens_per_day=0.5)
print(f"serverless, 0.5M tokens/day for a month : \${heavy_lab_day:,.0f}")
print(f"one provisioned PTU, always on          : \${monthly_ptu_cost():,.0f}")
print(f"break-even volume vs 1 PTU              : {monthly_ptu_cost() / 30 / 1.0:,.0f}M tokens/day")`,
        codeLang: 'python',
        output: `serverless, 0.5M tokens/day for a month : $15
one provisioned PTU, always on          : $1,440
break-even volume vs 1 PTU              : 48M tokens/day` },
      { heading: 'The budget verdict',
        body: `The arithmetic is decisive: even an unrealistically heavy study month of 15 million tokens costs about 15 dollars serverless, while one always-on PTU costs around 1,440 dollars — ten times your entire budget. Your standing decision, to record in notes.md: every deployment in this journey is serverless/Global Standard with mini-class models, rate limits respected by keeping lab scripts small. Provisioned throughput enters your vocabulary for the exam (predictable latency, guaranteed capacity, hourly billing) but never your tenant. Batch is worth remembering for the exam too: when a scenario describes large offline jobs with no latency requirement and asks for the cheapest option, Batch is the answer. If a lab ever does create something billed by the hour, delete it the same day — and if you are ever unsure what is costing money, deleting the whole rg-ai103-labs group and recreating the free pieces is always a valid reset.` },
      { heading: 'Sketch the CI/CD story',
        body: `The "plan" domain also asks how deployments move between dev, test, and prod. The pattern: define everything as code — Bicep or Terraform for the Foundry resource and model deployments, config files for agents — keep it in your Git repo, and let a pipeline apply it per environment. Deployment names stay identical across environments (your code never changes, only the pipeline variable for which project/endpoint it targets), and promotion is a pull request, not a portal clicking session. Mature versions of this pipeline also run evaluation suites as a quality gate — a model or prompt change only promotes if groundedness and safety scores hold — which you will be able to build for real after the evaluation weeks. A minimal sketch with the CLI shows the shape: the same create command parameterized by environment.`,
        code: `# sketch: promote the same deployment config across environments
for ENV in dev test prod; do
  RG="rg-ai103-\${ENV}"   # in real life these pre-exist per environment
  echo "would apply bicep/main.bicep to $RG with deployment name chat-mini"
done
# The real pipeline (GitHub Actions or Azure DevOps) runs:
#   az deployment group create --resource-group rg-ai103-prod \\
#     --template-file bicep/main.bicep --parameters env=prod
# with the deployment NAME ("chat-mini") identical in every environment.`,
        codeLang: 'bash',
        output: `would apply bicep/main.bicep to rg-ai103-dev with deployment name chat-mini
would apply bicep/main.bicep to rg-ai103-test with deployment name chat-mini
would apply bicep/main.bicep to rg-ai103-prod with deployment name chat-mini` },
      { heading: 'Close the week',
        body: `You finished week 5 with a Git-tracked journey repo, a polished Python capstone, and a live Foundry resource with a project in rg-ai103-labs. Verify the state of things before you stop: git log --oneline shows days 29–35 committed and pushed; Cost Management -> Cost analysis filtered to rg-ai103-labs shows zero spend; and notes.md records your resource names, region, chosen models (mini chat, embedding, multimodal), and the serverless-only rule. That notes file is now your single source of truth for week 6, which deploys your first model and calls it from Python — everything today was groundwork so that week is pure progress. No teardown needed tonight: an idle Foundry resource costs nothing.` }
    ],
    pitfalls: [
      'Creating a provisioned deployment "to try it" — PTU bills by the hour from the moment it provisions; one forgotten weekend can exceed the whole 150-dollar budget.',
      'Renaming deployments between environments — keeping the deployment name constant is what lets one codebase target dev, test, and prod unchanged.',
      'Choosing Global Standard when a scenario specifies data must be processed within a geographic boundary — that requirement points to Data Zone deployment types.'
    ],
    examTie: 'The "plan" domain tests deployment-type selection (serverless vs provisioned vs batch vs data zone) and CI/CD promotion of model and agent deployments across environments — both of which you decided and sketched today.',
    quiz: [
      { q: 'Which deployment option fits a 150-dollar monthly study budget with intermittent lab use?',
        choices: [
          'Provisioned Throughput Units for guaranteed capacity',
          'Serverless (Global Standard) pay-per-token with mini-class models',
          'A reserved instance for one year',
          'An always-on dedicated VM hosting an open model'
        ],
        answer: 1,
        explain: 'Pay-per-token has a zero floor — idle weeks cost nothing — and mini-class models keep heavy lab days in the dollars. Any reserved or provisioned capacity bills around the clock and can exceed the whole budget.' },
      { q: 'When does Provisioned Throughput become the right answer in an exam scenario?',
        choices: [
          'For any production workload',
          'When sustained volume is high enough to beat per-token pricing, or predictable latency and guaranteed capacity are hard requirements',
          'Whenever the model is a flagship LLM',
          'When the team dislikes rate limits'
        ],
        answer: 1,
        explain: 'PTU trades a high hourly floor for dedicated capacity. It wins on economics only at high sustained volume, or on requirements when latency must be guaranteed regardless of shared-capacity conditions.' },
      { q: 'A scenario requires that data be processed within a specific geographic boundary. Which deployment choice addresses it?',
        choices: [
          'Global Standard, since it is the default',
          'Batch deployment',
          'A Data Zone deployment type',
          'Provisioned Throughput with more PTUs'
        ],
        answer: 2,
        explain: 'Data Zone types constrain processing to a geographic boundary for compliance. Global types may process anywhere in the world, and PTU or Batch do not by themselves express a residency guarantee.' },
      { q: 'Why should the model deployment name be identical across dev, test, and prod?',
        choices: [
          'Azure requires it for billing',
          'So application code referencing the deployment works unchanged in every environment; only the endpoint/target changes',
          'So logs merge into one stream',
          'It is just a naming convention with no functional effect'
        ],
        answer: 1,
        explain: 'Code calls models by deployment name. Keeping names constant means promotion between environments is a pipeline parameter change, not a code change — the core of the CI/CD story the exam describes.' }
    ]
  }
];
