"""Собирает i18n.js: словарь (tr/dict.js), новые строки (tr/09.json) и движок (tr/engine.js). Запуск из корня: python3 tr/build.py"""
import json
new = json.load(open('tr/09.json'))
add = ',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v, ensure_ascii=False) for k, v in new.items())
open('i18n.js', 'w').write(open('tr/dict.js').read() + 'Object.assign(window.I18N_DICT,{\n' + add + '\n});\n' + open('tr/engine.js').read())
print(len(new), 'новых строк')
