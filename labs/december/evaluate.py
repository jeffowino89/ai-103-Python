"""Deterministic offline fixture checks, not a semantic groundedness evaluator."""


def check_output(output: dict, allowed_sources: set[str], *, answerable: bool) -> bool:
    if not isinstance(output, dict):
        return False
    answer, citations = output.get('answer'), output.get('citations')
    if not isinstance(answer, str) or not isinstance(citations, list):
        return False
    if not all(isinstance(x, str) for x in citations):
        return False
    if answerable:
        return bool(answer.strip() and citations and set(citations) <= allowed_sources)
    return output.get('abstained') is True and not citations


if __name__ == '__main__':
    fixtures = [
        ({'answer': 'See source evidence.', 'citations': ['public-1']}, True),
        ({'answer': 'I cannot establish that deadline.', 'citations': [],
          'abstained': True}, False),
        ({'answer': 'Unsupported claim.', 'citations': ['unknown']}, True),
    ]
    for n, (output, answerable) in enumerate(fixtures, 1):
        passed = check_output(output, {'public-1'}, answerable=answerable)
        print(f'Fixture {n}: {"accepted" if passed else "rejected"}')
    print('Inspect claim support manually; these checks only validate structure/source IDs.')
