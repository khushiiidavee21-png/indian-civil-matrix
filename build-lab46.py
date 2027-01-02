"""Bundle the readable module sources for file:// and GitHub Pages. No dependencies."""
from pathlib import Path
import re
dist=Path(__file__).resolve().parent
def read(name): return (dist/name).read_text()
def strip(s):return re.sub(r'^import .*?;\s*$', '', s, flags=re.M).replace('export function ','function ').replace('export const ','const ')
def module(name,source,imports,exports):return f'const {name}=(()=>{{\n{imports}\n{strip(read(source))}\nreturn {{ {", ".join(exports)} }};\n}})();\n'
bundle='/* Generated from ICM V46 readable modules; rebuild with build-lab46.py. */\n(()=>{\n"use strict";\n'
bundle+=module('__models','virtual-models44.mjs','',['experiments','subjects','defaults','evaluate','format'])
bundle+=module('__ops','virtual-operations46.mjs','',['operations','samples','sampleFor','apparatusName','graphDefaults'])
bundle+=module('__bench','virtual-apparatus46.mjs','const {format}=__models;',['drawInteractiveBench','drawChart','drawSieveChart'])
bundle+='(()=>{\nconst {experiments,subjects,defaults,evaluate,format}=__models;\nconst {operations,samples,sampleFor,apparatusName,graphDefaults}=__ops;\nconst {drawInteractiveBench,drawChart,drawSieveChart}=__bench;\n'+strip(read('virtual-lab46.mjs'))+'\n})();\n})();\n'
(dist/'virtual-lab46.bundle.js').write_text(bundle)
html=dist/'virtual-lab.html';s=html.read_text().replace('type="module" src="virtual-lab46.mjs"','src="virtual-lab46.bundle.js"');html.write_text(s)
p=dist/'offline.js';s=p.read_text();s=s.replace('const files=[','const files=["virtual-lab46.bundle.js",',1) if 'virtual-lab46.bundle.js' not in s else s;p.write_text(s)
