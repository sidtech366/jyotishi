import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
js = "\n".join(open(f).read() for f in ["../../tools/lib/astro.js","../../tools/lib/lalkitab.js","engine.js","shad.js","data1.js","data2.js","cities.js","dosh.js","ratna.js","app.js","avj.js","anubhav.js","saar.js","phal.js","monthw.js","vedic.js","sarv.js","nadi.js","precise.js","qv.js","ev.js","lkyuti.js","ishta.js","upay.js","anuyog.js","tajik.js","smart.js","navamsha.js","lifeguide.js","vargas.js","varga2.js","aiexport.js","datefmt.js"])
html = open("template.html").read().replace("/*__SCRIPTS__*/", js)
open("../index.html","w").write(html)
print(len(html))
