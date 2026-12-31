"""Gera version.txt a partir de app/. Uso: python3 publish.py ["texto de novidade"]
Depois: git add -A && git commit && git push. Os celulares baixam ao abrir com internet."""
import datetime, hashlib, json, os, sys, zoneinfo
os.chdir(os.path.dirname(os.path.abspath(__file__)))
try:
    n = int(open('version.txt').readline().split()[1]) + 1
except FileNotFoundError:
    n = 1
today = datetime.datetime.now(zoneinfo.ZoneInfo('America/Sao_Paulo')).strftime('%d/%m/%Y')
news = sys.argv[1] if len(sys.argv) > 1 else ''
open('app/versao.js', 'w', encoding='utf-8').write(
    f'var VERSAO={json.dumps(f"{n} de {today}", ensure_ascii=False)};\n'
    f'var NOVIDADE={json.dumps(f"<p><b>Novidade:</b> {news}</p>" if news else "", ensure_ascii=False)};\n')
files = sorted(os.path.relpath(os.path.join(d, f), 'app') for d, _, fs in os.walk('app') for f in fs if f != 'version.txt')
lines = [f'version {n}'] + [f'{hashlib.sha256(open("app/" + f, "rb").read()).hexdigest()} {f}' for f in files]
open('version.txt', 'w').write('\n'.join(lines) + '\n')
print('versão', n, len(files), 'arquivos')
