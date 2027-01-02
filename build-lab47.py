from pathlib import Path
import re
root=Path(__file__).resolve().parent
dist=root if (root/'virtual-lab47.mjs').exists() else root.parent/'dist'
def read(name): return (dist/name).read_text()
def strip(s):return re.sub(r'^import .*?;\s*$', '', s, flags=re.M).replace('export function ','function ').replace('export const ','const ')
def module(name,source,imports,exports):return f'const {name}=(()=>{{\n{imports}\n{strip(read(source))}\nreturn {{ {", ".join(exports)} }};\n}})();\n'
bundle='/* Generated from ICM V47 readable sources. */\n(()=>{\n"use strict";\n'
bundle+=module('__models','virtual-models44.mjs','',['experiments','subjects','defaults','evaluate','format'])
bundle+=module('__ops','virtual-operations46.mjs','',['operations','samples','sampleFor','apparatusName','graphDefaults'])
bundle+=module('__apparatus','virtual-apparatus47.mjs','const {format}=__models;',['drawInteractiveBench','drawChart','drawSieveChart'])
bundle+=module('__bench','virtual-bench47.mjs','const {format}=__models;const {drawInteractiveBench}=__apparatus;',['drawLabBench','sieveRows'])
bundle+=module('__practicals','virtual-practicals47.mjs','',['practical','practicalCount'])
bundle+='(()=>{\nconst {experiments,subjects,defaults,evaluate,format}=__models;\nconst {operations,samples,sampleFor,apparatusName,graphDefaults}=__ops;\nconst {drawChart,drawSieveChart}=__apparatus;\nconst {drawLabBench,sieveRows}=__bench;\nconst {practical}=__practicals;\n'+strip(read('virtual-lab47.mjs'))+'\n})();\n})();\n'
(dist/'virtual-lab47.bundle.js').write_text(bundle)
