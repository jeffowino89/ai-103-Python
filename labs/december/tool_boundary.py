"""Offline policy exercise. `approved` represents a trusted policy decision,
not a model argument. Production approval needs principal/action binding.
"""
from dataclasses import dataclass, field


@dataclass
class Boundary:
    executed: set[str] = field(default_factory=set)

    def execute(self, tool: str, args: dict, *, approved: bool = False,
                action_id: str = '') -> str:
        if tool not in {'lookup', 'draft'}:
            raise PermissionError('Tool is not allowed')
        if not isinstance(args, dict) or set(args) != {'document_id'}:
            raise ValueError('Expected only document_id')
        identifier = args['document_id']
        if not isinstance(identifier, str) or not identifier.strip():
            raise ValueError('Invalid document_id')
        if tool == 'lookup':
            return f'Public fixture for {identifier}'
        if approved is not True:
            raise PermissionError('A trusted human approval decision is required')
        if not isinstance(action_id, str) or not action_id.strip():
            raise ValueError('An idempotency key is required')
        if action_id in self.executed:
            raise PermissionError('Action already executed')
        self.executed.add(action_id)
        return f'LOCAL DRAFT ONLY for {identifier}; nothing was sent'


if __name__ == '__main__':
    policy = Boundary()
    print(policy.execute('lookup', {'document_id': 'sample-1'}))
    print(policy.execute('draft', {'document_id': 'sample-1'}, approved=True,
                         action_id='trusted-approval-demo'))
