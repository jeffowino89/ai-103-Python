import unittest
from foundation import normalize
from tool_boundary import Boundary
from evaluate import check_output


class FoundationTests(unittest.TestCase):
    def test_normalizes_and_keeps_first_duplicate(self):
        self.assertEqual(normalize('[{"id":" a ","title":" First "},'
                                   '{"id":"a","title":"Second"}]'),
                         [{'id': 'a', 'title': 'First'}])

    def test_rejects_invalid_input(self):
        for text in ('not JSON', '{}', '[1]', '[{"id":"a"}]',
                     '[{"id":"a","title":" "}]', '[{"id":2,"title":"x"}]'):
            with self.subTest(text=text), self.assertRaises(ValueError):
                normalize(text)

    def test_empty_array(self):
        self.assertEqual(normalize('[]'), [])


class BoundaryTests(unittest.TestCase):
    def test_allowlisted_read(self):
        self.assertIn('Public fixture', Boundary().execute('lookup', {'document_id': 'a'}))

    def test_unauthorized_side_effect_and_tool_blocked(self):
        for tool in ('draft', 'send_bid'):
            with self.subTest(tool=tool), self.assertRaises(PermissionError):
                Boundary().execute(tool, {'document_id': 'a'})

    def test_argument_injection_blocked(self):
        with self.assertRaises(ValueError):
            Boundary().execute('lookup', {'document_id': 'a', 'approved': True})

    def test_duplicate_action_blocked(self):
        policy = Boundary()
        self.assertIn('nothing was sent', policy.execute('draft', {'document_id': 'a'},
                                                        approved=True, action_id='one'))
        with self.assertRaises(PermissionError):
            policy.execute('draft', {'document_id': 'a'}, approved=True, action_id='one')

    def test_idempotency_key_required(self):
        with self.assertRaises(ValueError):
            Boundary().execute('draft', {'document_id': 'a'}, approved=True)


class EvaluationTests(unittest.TestCase):
    def test_known_source_and_abstention(self):
        self.assertTrue(check_output({'answer': 'x', 'citations': ['a']}, {'a'}, answerable=True))
        self.assertTrue(check_output({'answer': 'Unknown', 'citations': [], 'abstained': True},
                                     {'a'}, answerable=False))

    def test_fabricated_citation_or_untyped_citation_rejected(self):
        for citations in (['fake'], [4], None):
            self.assertFalse(check_output({'answer': 'x', 'citations': citations},
                                          {'a'}, answerable=True))

    def test_answer_without_evidence_rejected(self):
        self.assertFalse(check_output({'answer': 'x', 'citations': []}, {'a'}, answerable=True))


if __name__ == '__main__':
    unittest.main()
