import json,sys
s=open('/home/user/gtt-phone/app.src.html').read()
s=s.replace('@@APPCSS@@',open('/home/user/gtt-phone/app.css').read()+open('/home/user/gtt-phone/diy.css').read())
s=s.replace('@@APPJS@@',open('/home/user/gtt-phone/app.js').read()+open('/home/user/gtt-phone/draw.js').read()+open('/home/user/gtt-phone/diy.js').read()+open('/home/user/gtt-phone/sync.js').read())
s=s.replace('@@QRLIB@@',open('/home/user/gateway_to_tomorrow26133/lib/qrcode.js').read())
A=json.load(open('/home/user/gtt-phone/assets.json'))
for k,v in A.items(): s=s.replace(k,v)
open(sys.argv[1],'w').write(s); print('ok',len(s)//1024,'KB')
