from pathlib import Path
import base64,json,re,subprocess
def enc(s):return base64.b64encode(s.encode()).decode()
def make(f):
 s=Path(f+'.html').read_text()
 if f=='week':s=s.replace('<script src="/week.js"></script>','<script>'+Path('week.js').read_text()+'</script>')
 s=s.replace('</head>', '<style>'+Path('harmony-marks.css').read_text()+'</style></head>')
 s=re.sub('<link [^>]*>','',s)
 s=s.replace('href="/"','href="#home"').replace('href="/assessment"','href="#home"').replace('href="/privacy"','target="_blank" href="https://aboveaverageclub.com/privacy"')
 if f=='assessment':
  s=s.replace('</head>','<style>'+Path('aac-style.css').read_text()+'#report-card,#mobile-toggle,#site-nav,footer{display:none!important}</style></head>')
  s=s.replace('Nothing is saved unless you choose to email yourself the report.', 'Email reports are disabled in this preview.')
  s=s.replace("fetch('/api/assessment',","Promise.reject('Preview').then(()=>fetch('/api/assessment',").replace(".then(function (r) { return r.json().catch",").then(function (r) { return r.json().catch")
  audio=Path('audio/choices' if '/audio/choices/' in Path('access.js').read_text() else 'audio')
  clips=['data:audio/mpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted(audio.glob('q*.mp3'))]
  s=s.replace('</body>','<script>window.aacAudio='+json.dumps(clips)+'</script></body>')
 else:
  s=s.replace('const hash=location.hash;', 'const hash=window.route;').replace("if(location.hash)try", "if(false)try")
  s=s.replace("localStorage.getItem(key)","null").replace('id="remember"','id="remember" disabled').replace('Remember my week in this browser','Preview only · Browser saving off').replace('location.reload()',"parent.postMessage('#home','*')")
  s=s.replace('j>today()','false').replace('day>today()','false').replace('Days open by local date. Times guide your day. No automatic messages.','Preview · All seven days open for review. The site opens each day by date.')
  s=s.replace('<head>','<head><script>window.route="ROUTE_HERE"</script>')
 for file in ['access','site','course','week','harmony']:
  s=re.sub(r'<script src="/'+file+r'\.js(?:\?[^"]*)?"></script>', lambda _: '<script>'+Path(file+'.js').read_text()+'</script>', s)
 s=s.replace('</body>',"""<script>document.addEventListener('click',function(e){let a=e.target.closest('a');if(!a)return;let h=a.getAttribute('href');if(h==='#home'||h.startsWith('/week#')){e.preventDefault();parent.postMessage(h.slice(h.indexOf('#')),'*')}});</script></body>""")
 return enc(s)
examples=json.loads(subprocess.check_output(['node','tests/examples.cjs']))
routes=['#r'+'-'.join(map(str,e['plan']['ids'])) for e in examples]
Path('../AAC-Harmony-Preview.html').write_text('''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AAC | Two lives. Two rhythms.</title><style>body{margin:0;background:#0b1729;color:#fff;font:14px system-ui;height:100vh;height:100dvh;display:flex;flex-direction:column}nav{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;padding:10px}button{padding:10px;color:#fff;background:#182e4c;border:1px solid #677589;border-radius:8px;font-weight:600;cursor:pointer}button.active{background:#edc776;color:#10243d}iframe{width:100%;flex:1;min-height:0;border:0}</style><nav><span>PREVIEW · Both examples score 60</span><button>Example A</button><button>Example B</button><button>Take assessment</button></nav><iframe title="AAC member experience"></iframe><script>
const pages=['''+json.dumps(make('assessment'))+','+json.dumps(make('week'))+'''], routes='''+json.dumps(routes)+''',frame=document.querySelector('iframe'),buttons=[...document.querySelectorAll('button')];
function load(h){const home=h==='#home';buttons.forEach((b,i)=>b.classList.toggle('active',i===(home?2:routes.indexOf(h))));frame.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(pages[home?0:1]),c=>c.charCodeAt(0))).replace('ROUTE_HERE',h)}
buttons.forEach((b,i)=>b.onclick=()=>load(routes[i]||'#home'));onmessage=e=>{if(e.source===frame.contentWindow&&typeof e.data==='string'&&/^#(home|r[0-9-]+)$/.test(e.data))load(e.data)};load(routes[0]);</script></html>''')
