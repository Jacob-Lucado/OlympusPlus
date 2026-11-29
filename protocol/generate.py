"""Writes the client's Olympus packet registry from protocol/olympus-packets.json.

Run it after adding a packet to the table: python3 protocol/generate.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'renderer/packages/olympus/src')
table = json.load(open(os.path.join(ROOT, 'protocol/olympus-packets.json')))

files = {}
for root, _, names in os.walk(SRC):
    for name in names:
        if name.endswith('.ts'):
            path = os.path.join(root, name)
            for cls in re.findall(r'export class (\w+)', open(path).read()):
                files[cls] = path

def module(cls):
    rel = os.path.relpath(files[cls], os.path.join(SRC, 'communication'))
    rel = rel[:-3]
    return rel if rel.startswith('.') else './' + rel

entries = table['serverToClient'] + table['clientToServer']
missing = [e['name'] for e in entries if e['name'] not in files]
if missing:
    raise SystemExit('No class for: ' + ', '.join(missing))

lines = ["import { IMessageConfiguration } from '@volt/api';", "import { GetCommunication } from '@volt/communication';"]
for e in sorted(entries, key=lambda e: e['name']):
    lines.append(f"import {{ {e['name']} }} from '{module(e['name'])}';")
lines += ['', '// Generated from protocol/olympus-packets.json by protocol/generate.py. Do not edit by hand.', '']
lines.append('export class OlympusMessages implements IMessageConfiguration')
lines.append('{')
lines.append('    private _events: Map<number, Function> = new Map();')
lines.append('    private _composers: Map<number, Function> = new Map();')
lines.append('')
lines.append('    constructor()')
lines.append('    {')
for e in table['serverToClient']:
    lines.append(f"        this._events.set({e['id']}, {e['name']});")
lines.append('')
for e in table['clientToServer']:
    lines.append(f"        this._composers.set({e['id']}, {e['name']});")
lines.append('    }')
lines.append('')
lines.append('    public get events(): Map<number, Function>')
lines.append('    {')
lines.append('        return this._events;')
lines.append('    }')
lines.append('')
lines.append('    public get composers(): Map<number, Function>')
lines.append('    {')
lines.append('        return this._composers;')
lines.append('    }')
lines.append('}')
lines.append('')
lines.append('let registered = false;')
lines.append('')
lines.append('/** Adds the Olympus packets to the game connection. Call it once, before the connection opens. */')
lines.append('export const RegisterOlympusMessages = (): void =>')
lines.append('{')
lines.append('    if(registered) return;')
lines.append('')
lines.append('    GetCommunication().connection.registerMessages(new OlympusMessages());')
lines.append('    registered = true;')
lines.append('};')
open(os.path.join(SRC, 'communication/OlympusMessages.ts'), 'w').write('\n'.join(lines) + '\n')
print('wrote', len(entries), 'packets')
