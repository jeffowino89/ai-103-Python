"""Reference solution. Attempt the README challenge before reading this file."""
import json


def normalize(text: str) -> list[dict[str, str]]:
    try:
        rows = json.loads(text)
    except (json.JSONDecodeError, TypeError) as exc:
        raise ValueError('Expected valid JSON') from exc
    if not isinstance(rows, list):
        raise ValueError('Expected a JSON array')
    result, seen = [], set()
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError('Every record must be an object')
        if any(not isinstance(row.get(key), str) or not row[key].strip()
               for key in ('id', 'title')):
            raise ValueError('Every record needs a nonempty string id and title')
        identifier = row['id'].strip()
        if identifier not in seen:
            result.append({'id': identifier, 'title': row['title'].strip()})
            seen.add(identifier)
    return result


if __name__ == '__main__':
    print(normalize('[{"id":"sample-1","title":"Public opportunity"}]'))
