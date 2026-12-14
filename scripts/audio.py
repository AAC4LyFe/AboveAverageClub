"""Run from project root with Python, Node and FFmpeg with flite support."""
import json, subprocess as sp, tempfile, pathlib, re
questions=json.loads(sp.check_output(['node','-p',"JSON.stringify(require('./harmony.js').QUESTIONS)"]))
pathlib.Path('audio').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
 for i,q in enumerate(questions,1):
  text='Question '+str(i)+'. '+q['text']+' '+ ' '.join('Choice '+('ay' if l=='A' else l)+'. '+x+'.' for l,x in zip('ABCDE',q['options']))
  text+=' Or, this does not apply to me. Skip.'
  text=text.replace('2 AM','two in the morning').replace('’',"'").replace('“','').replace('”','').replace('push-ups','push ups')
  f=pathlib.Path(tmp)/'text.txt'; f.write_text(text)
  sp.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i','flite=textfile='+str(f)+':voice=slt','-af','atempo=0.94,volume=1.3','-ar','24000','-b:a','56k','audio/q%02d.mp3'%i],check=True)
