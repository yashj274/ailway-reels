"""Ailway reel maker: plan.json -> ElevenLabs voice -> animation -> music -> finished MP4."""
import base64,json,os,subprocess,sys,urllib.request,urllib.error
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
HERE=os.path.dirname(os.path.abspath(__file__));R=48000;LEAD=.35
VOICE=os.environ.get('VOICE_ID') or 'YWaBwjubozVSPD1RgnRa'
END='ऐसे AI workflows, हम बनाते हैं। आइलवे Solutions.'
TYPES={'document','chat','pile','flow','calendar','draft','checklist'}
def short(v,n=30):
    v=' '.join(str(v).split())
    return v if len(v)<=n else v[:n+1].rsplit(' ',1)[0]
ENDF='रोज़ एक AI trick सीखो। Follow करो, आइलवे Solutions.'
def version(p,v):
    """Version 0 is the main Reel. 1 and 2 open differently, look different and have different music."""
    p=dict(p);o=p.get('openings') or []
    if v:
        if len(o)<v:sys.exit(f'The plan has no opening for version {v}')
        p['scenes']=[o[v-1]]+[s for s in p['scenes'][1:]]
    return p
def check(p):
    sc=[s for s in p.get('scenes',[]) if isinstance(s,dict) and s.get('type') in TYPES and str(s.get('say','')).strip()]
    if not 3<=len(sc)<=8:sys.exit(f'The plan needs 3 to 8 usable scenes, it has {len(sc)}')
    n=sum(len(s['say']) for s in sc)
    if n>700:sys.exit(f'The spoken text is too long ({n} characters, limit 700)')
    sc=[{k:([short(i) for i in v][:10] if isinstance(v,list) else str(v)[:220]) for k,v in s.items()} for s in sc]
    return sc+[{'type':'logo','say':ENDF,'follow':True} if p.get('ending')=='follow' else {'type':'logo','say':END}]
def speak(text):
    key=os.environ.get('ELEVENLABS_API_KEY','').strip()
    if not key:return None
    for m in (os.environ.get('VOICE_MODEL') or 'eleven_v4','eleven_v3','eleven_multilingual_v2'):
        q=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128',json.dumps({'text':text,'model_id':m}).encode(),{'xi-api-key':key,'Content-Type':'application/json'})
        try:
            d=json.load(urllib.request.urlopen(q,timeout=180));print('voice made with',m);return base64.b64decode(d['audio_base64']),d['alignment']
        except urllib.error.HTTPError as e:
            print(m,'gave',e.code,e.read()[:200].decode('utf8','replace'))
            if e.code in(401,403):break
    sys.exit('ElevenLabs did not return a voice. The video was not made.')
def times(sc,al):
    pos=0;t=[]
    for s in sc:
        a=pos;b=pos+len(s['say']);pos=b+2
        if al:
            st,en=al['character_start_times_seconds'],al['character_end_times_seconds'];i=min(a,len(st)-1);j=min(b-1,len(en)-1);t.append((st[i]+LEAD,en[j]+LEAD))
            if s['type']=='logo':k=min(a+s['say'].index('आइलवे'),len(st)-1);s['name']=round(st[k]-st[i]+.1,2)
        else:
            x=(t[-1][1]+.3) if t else LEAD;t.append((x,x+max(1.5,len(s['say'])/13)))
            if s['type']=='logo':s['name']=2.9
    for i,s in enumerate(sc):s['start']=0 if i==0 else round((t[i-1][1]+t[i][0])/2,3)
    for i,s in enumerate(sc):s['end']=sc[i+1]['start'] if i+1<len(sc) else round(t[i][1]+2.6,3)
    return sc[-1]['end']
def sound(sc,D,voice,out,look=0):
    n=int(R*D);rng=np.random.default_rng(5+look);M=np.zeros((n,2));F=np.zeros((n,2))
    def put(b,s,t,g=1,p=0):
        i=int(t*R)
        if 0<=i<n:s=s[:n-i];b[i:i+len(s),0]+=s*g*np.cos((p+1)*np.pi/4)*1.4;b[i:i+len(s),1]+=s*g*np.sin((p+1)*np.pi/4)*1.4
    f=lambda m:440*2**((m-69+(0,3,-2)[look])/12);tt=lambda d:np.arange(int(d*R))/R;noise=lambda d:rng.standard_normal(int(d*R))
    flt=lambda s,fc,k='low':sosfilt(butter(2,fc,k,fs=R,output='sos'),s)
    def pluck(m,d=.5):t=tt(d);return(np.sin(2*np.pi*f(m)*t)+.35*np.sin(4*np.pi*f(m)*t)*np.exp(-t*9)+.12*np.sin(6*np.pi*f(m)*t)*np.exp(-t*16))*np.exp(-t*7)*np.minimum(1,t*400)
    def pad(ms,d,fc):t=tt(d);s=sum(np.sign(np.sin(2*np.pi*f(m)*q*t))*.25+np.sin(2*np.pi*f(m)*q*t)*.6 for m in ms for q in(1,1.004));return flt(s/len(ms),fc)*np.minimum(1,t/.35)*np.minimum(1,(d-t)/.4)
    kick=lambda:np.sin(2*np.pi*(46*tt(.35)+22*(1-np.exp(-tt(.35)*30))/3))*np.exp(-tt(.35)*11)
    def whoosh(d):t=np.linspace(0,1,int(d*R));s=noise(d);return(flt(s,900)*(1-t)+flt(s,[1500,6000],'band')*t)*np.sin(np.pi*t)**2
    thud=lambda d=.25,fr=85:np.sin(2*np.pi*fr*tt(d)*(1-.5*tt(d)))*np.exp(-tt(d)*20)+flt(noise(d),2200)*np.exp(-tt(d)*70)*.5
    click=lambda:(np.sin(2*np.pi*1900*tt(.06))+.5*flt(noise(.06),5000))*np.exp(-tt(.06)*110)
    C=[[(57,60,64),(53,57,60),(60,64,67),(55,59,62)],[(60,64,67),(57,60,64),(53,57,60),(55,59,62)],[(53,57,60),(55,59,62),(57,60,64),(57,60,64)]][look];L=sc[-1];mid=sc[len(sc)//2]['start'];lt=L['start']+L['name'];i=0
    while i*2<lt:put(M,pad(C[i%4],2.15,700 if i*2<mid else 1600),i*2,.11);i+=1
    for i in range(int(D/.25)):
        t=i*.25
        if t>lt:break
        c=C[(i//8)%4]+(C[(i//8)%4][0]+12,)
        if t<mid:
            if i%2==0:put(M,pluck([45,45,41,41][(i//4)%4],.6),t,.16)
        else:
            put(M,pluck(c[[0,1,2,3,2,1,2,3][i%8]]+12),t,.13,[-.5,.5][i%2])
            if i%2==0:put(M,kick(),t,.42)
            else:put(M,flt(noise(.05),7000,'high')*np.exp(-tt(.05)*80),t,.05,.3)
    put(M,pad((60,64,67,72),D-lt+.1,2100),lt,.12);[put(M,pluck(m,3),lt,g) for m,g in((36,.4),(48,.22),(60,.12))];put(F,thud(.6,52),lt,.8)
    for i,s in enumerate(sc):
        a,e=s['start'],s['end'];d=e-a;k=s['type']
        if i:put(F,whoosh(.45),a-.25,.32)
        for h,m in s.get('hits',[]):put(F,pluck(m,.5),a+h,.3);put(F,click(),a+h,.3)
        if k=='document':put(F,thud(.3,110),a+.05,.5);put(F,thud(.25,150),a+d*.55+.1,.7)
        if k=='chat':[put(F,click(),a+.35+j*.13,.12) for j in range(int(max(0,d*.38-.3)/.13))];put(F,pluck(84,.4),a+d*.38,.22);put(F,pluck(88,.4),a+d*.38+.1,.2)
        if k=='pile':m=len(s.get('items',[])) or 1;g=min(.28,(d-.8)/m);[put(F,thud(.28,70+(j*37%50)),a+.38+j*g,.5+.03*j,[-.5,.5,0][j%3]) for j in range(m)]
        if k=='flow':m=min(4,len(s.get('items',[]))) or 1;st=d*.72/m;[put(F,pluck(76+j*3,.6),a+.05+j*st+st*.45,.24) for j in range(m)]
        if k=='calendar':put(F,click(),a+d*.42,.5);put(F,pluck(84,.6),a+d*.42+.35,.24)
        if k=='draft':[put(F,click(),a+.25+j*.075,.09) for j in range(int(max(0,d*.62-.25)/.075))];put(F,thud(.2,160),a+d*.8+.05,.6);put(F,click(),a+d*.8+.05,.7)
        if k=='checklist':m=min(5,len(s.get('items',[]))) or 1;[put(F,pluck(79+j*2,.4),a+.5+(d-.9)*(j+.2)/m,.22) for j in range(m)]
        if k=='logo':[put(F,pluck(m,.5),a+.7+j*.11,.2) for j,m in enumerate((72,76,79,84,88))]
    ir=noise(1.3)*np.exp(-tt(1.3)*5);ir/=np.sqrt((ir**2).sum());wet=lambda b,g:b+g*np.stack([fftconvolve(b[:,c],ir)[:n] for c in(0,1)],1);M=wet(M,.25);F=wet(F,.12);mix=0
    if voice:
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',voice,'-ac','1','-ar',str(R),'-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=120','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
        V=np.zeros(n);i=int(LEAD*R);a=a[:n-i];V[i:i+len(a)]=a;V*=.21/np.sqrt((V[np.abs(V)>.01]**2).mean());e=np.convolve(np.abs(V[::480])>.02,np.ones(24)/24,'same');k=1-.62*np.clip(np.interp(np.arange(n),np.arange(len(e))*480,e)*1.6,0,1);M*=k[:,None];F*=(.55+.45*k)[:,None];mix=V[:,None]
    mix=mix+(M+F)*.8;mix*=np.minimum(1,(D-np.arange(n)/R)/1.2)[:,None];mix=np.tanh(mix*1.1);wavfile.write(out,R,(mix/np.abs(mix).max()*.9*32767).astype(np.int16))
def film(sc,D,out,stills=None,look=0):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch();q=b.new_page();err=[];q.on('pageerror',lambda e:err.append(str(e)));q.goto('file://'+HERE+'/film.html');q.wait_for_function('window.READY===true',timeout=30000);q.evaluate('p=>window.load(p)',{'scenes':sc,'dur':D,'look':look})
        g=lambda f:base64.b64decode(q.evaluate('f=>window.frame(f)',f).split(',')[1])
        if stills:
            for i,t in enumerate(stills):open(f'{out}/{i:02d}.jpg','wb').write(g(round(t*30)))
        else:
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-vf','scale=out_range=tv,format=yuv420p',out],stdin=subprocess.PIPE)
            for f in range(int(D*30)):ff.stdin.write(g(f))
            ff.stdin.close()
            if ff.wait():sys.exit('Drawing the video failed')
        if err:sys.exit('Animation error: '+err[0])
SHOTS={'hook','text','close','customer','phone','relief','talk'};UI={'away','quick','chat'}
def human(plan,out):
    """Story Reel with 3D people. Models: Microsoft Rocketbox (MIT), see human/ROCKETBOX-LICENSE.md."""
    sc=[s for s in plan.get('scenes',[]) if isinstance(s,dict) and s.get('shot') in SHOTS and str(s.get('say','')).strip()]
    if not 4<=len(sc)<=9:sys.exit(f'A human story needs 4 to 9 scenes, it has {len(sc)}')
    if sum(len(s['say']) for s in sc)>700:sys.exit('The spoken text is too long')
    for i,s in enumerate(sc):
        s['type']='human'
        if s['shot'] in('phone','relief') and s.get('ui') not in UI:s['ui']='chat'
        for k in('items','bubbles'):
            if k in s:s[k]=[short(x,44) for x in s[k]][:6]
    if 'आइलवे' not in sc[-1]['say']:sys.exit('The last scene must say the company name')
    sc[-1]['type']='logo'
    v=speak('\n\n'.join(s['say'] for s in sc))
    if not v and '--no-voice' not in sys.argv:sys.exit('There is no voice. The video was not made.')
    if v:open('voice.mp3','wb').write(v[0])
    D=times(sc,v and v[1]);lip=[]
    if v:a=v[1];lip=[[x+LEAD,y+LEAD,c] for c,x,y in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds'])]
    else:
        for s in sc:
            q=(s['end']-s['start']-.7-(2.6 if s['type']=='logo' else 0))/len(s['say']);lip+=[[s['start']+.3+i*q,s['start']+.3+(i+1)*q,c] for i,c in enumerate(s['say'])]
    data={'scenes':sc,'dur':D,'lip':lip};json.dump(data,open('human.json','w'),ensure_ascii=False)
    if '--stills' in sys.argv:
        os.makedirs('st',exist_ok=True);T=[round((s['start']+(s['end']-s['start'])*k)*30) for s in sc for k in(.3,.85)];draw((data,T,'st'));print(D);return
    import multiprocessing as mp
    n=int(D*30);w=max(1,(os.cpu_count() or 2)//2);cut=[n*i//w for i in range(w+1)]
    with mp.get_context('spawn').Pool(w) as p:p.map(draw,[(data,range(cut[i],cut[i+1]),f'seg{i}.mp4') for i in range(w)])
    open('segs.txt','w').write(''.join(f"file 'seg{i}.mp4'\n" for i in range(w)))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i','segs.txt','-c','copy','pic.mp4'],check=True)
    sound(sc,D,'voice.mp3' if v else None,'mix.wav',2);join(out)
def draw(job):
    """Draw some frames of a human story in a browser."""
    import functools,http.server,threading
    from playwright.sync_api import sync_playwright
    data,frames,out=job;h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory=HERE));threading.Thread(target=h.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);q=b.new_page();err=[];q.on('pageerror',lambda e:err.append(str(e)))
        q.goto(f'http://127.0.0.1:{h.server_port}/human/index.html');q.wait_for_function('window.READY||window.FAILED',timeout=180000)
        if q.evaluate('window.FAILED'):sys.exit(q.evaluate('window.FAILED'))
        q.evaluate('p=>window.load(p)',data);g=lambda f:base64.b64decode(q.evaluate('f=>window.frame(f)',f).split(',')[1])
        if out=='st':
            for i,f in enumerate(frames):open(f'st/{i:02d}.jpg','wb').write(g(f))
        else:
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','19','-preset','veryfast','-vf','scale=out_range=tv,format=yuv420p',out],stdin=subprocess.PIPE)
            for f in frames:ff.stdin.write(g(f))
            ff.stdin.close()
            if ff.wait():sys.exit('Drawing the video failed')
        if err:sys.exit('Animation error: '+err[0])
def join(out):
    subprocess.run(['ffmpeg','-v','error','-y','-i','pic.mp4','-i','mix.wav','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out],capture_output=True,text=True,check=True).stdout);print('finished',out,round(d,1),'seconds')
    if not 8<d<90:sys.exit('The video length is wrong')
BEAT=60/124
def upbeat(sc,D,voice,out):
    """An original dance track, 124 BPM: a quiet start, a build, a drop on the first job, and a clean ending."""
    n=int(R*D);rng=np.random.default_rng(8);M=np.zeros((n,2));K=np.zeros((n,2));F=np.zeros((n,2));tt=lambda d:np.arange(int(d*R))/R
    f=lambda m:440*2**((m-69)/12);flt=lambda s,fc,k='low':sosfilt(butter(2,fc,k,fs=R,output='sos'),s);noise=lambda d:rng.standard_normal(int(d*R))
    def put(b,s,t,g=1,p=0):
        i=int(t*R)
        if 0<=i<n:s=s[:n-i];b[i:i+len(s),0]+=s*g*np.cos((p+1)*np.pi/4)*1.41;b[i:i+len(s),1]+=s*g*np.sin((p+1)*np.pi/4)*1.41
    saw=lambda fr,t:2*((fr*t)%1)-1
    t=tt(.32);kick=np.sin(2*np.pi*(48*t+(1-np.exp(-t*38))*4.2))*np.exp(-t*9)+.25*flt(noise(.32),4000)*np.exp(-t*220)
    t=tt(.22);clap=flt(noise(.22),[900,7000],'band')*(np.exp(-t*26)+.6*np.exp(-np.abs(t-.012)*400)+.6*np.exp(-np.abs(t-.024)*400))
    hat=lambda d,k:flt(noise(d),8000,'high')*np.exp(-tt(d)*k)
    def bass(m,d):t=tt(d);return np.tanh(1.8*flt(saw(f(m),t)+.6*np.sin(2*np.pi*f(m)*t),520))*np.minimum(1,t*300)*np.exp(-t*4)*np.minimum(1,(d-t)*60)
    def stab(ms,d,fc):t=tt(d);x=sum(saw(f(m)*q,t+.013*j) for j,m in enumerate(ms) for q in(.995,1,1.006));return flt(x/len(ms),fc)*np.minimum(1,t*400)*np.exp(-t*9)
    def pad(ms,d,fc):t=tt(d);x=sum(saw(f(m)*q,t+.021*j) for j,m in enumerate(ms) for q in(.996,1.004));return flt(x/len(ms),fc)*np.minimum(1,t/.3)*np.minimum(1,(d-t)/.25)
    def pluck(m,d=.3):t=tt(d);return(np.sin(2*np.pi*f(m)*t)+.5*np.sin(4*np.pi*f(m)*t)*np.exp(-t*14)+.2*saw(f(m),t)*np.exp(-t*30))*np.exp(-t*11)*np.minimum(1,t*500)
    whoosh=lambda d:(lambda u:flt(noise(d),[700,6000],'band')*np.sin(np.pi*u)**2)(np.linspace(0,1,int(d*R)))
    C=[(65,69,72,76),(65,69,70,74),(64,67,72,76),(62,67,71,74)];C=[(62,65,69,72),(62,65,70,74),(60,65,69,72),(60,64,67,74)];B=[38,34,41,36]
    at={s['id']:s for s in sc};drop=next((s['start'] for s in sc if s['id']=='shop'),sc[0]['start']);last=sc[-1]['start'];brk=at['all']['start'] if 'all' in at else last;end=D-1.9;b0=-int(drop/BEAT+1e-6)
    for i in range(b0,int((D-drop)/BEAT)+1):
        x=drop+i*BEAT;c=(i//4)%4;q=i%4
        if x<-.01 or x>end+.02:continue
        full=x>=drop-.01 and not(brk-.01<=x<brk+BEAT*2-.01);build=x>=drop-8*BEAT-.01
        if full or(build and i<-2) or i%4==0 and x<drop-.01:put(K,kick,x,.95 if full else .55)
        if full:
            if q in(1,3):put(M,clap,x,.5)
            put(M,hat(.16,22),x+BEAT/2,.3,.2)
            for k in range(4):put(M,hat(.05,90),x+k*BEAT/4,.13 if k%2 else .09,-.3)
            for k,(o,g) in enumerate([(0,0),(.5,1),(.75,.7)]):
                if g:put(M,bass(B[c]+(12 if k==2 and q==3 else 0),BEAT*(.42 if k==1 else .24)),x+o*BEAT,.5*g)
            for o,g in {0:[(0,1),(.75,.8)],1:[(.5,1)],2:[(.25,.8),(1-.25,.9)],3:[(.5,1)]}[q]:put(M,stab(C[c],.34,2600 if x<last else 3400),x+o*BEAT,.3*g)
        elif build or x>=drop:
            put(M,hat(.05,70),x+BEAT/2,.14)
            if q in(1,3):put(M,clap,x,.22)
        ar=C[c]
        for k in range(4):put(M,pluck(ar[(i*4+k)%4]+12+(12 if (i+k)%5==0 else 0)),x+k*BEAT/4,(.15 if full else .1 if build else .06)*(1 if k%2==0 else .7),.5 if k%2 else -.5)
        if q==0:put(M,pad(C[c],BEAT*4+.1,1500 if full else 700+900*max(0,1+(x-drop)/(8*BEAT)) if x<drop else 1800),x,.2 if full else .26)
    for j in range(8):put(M,clap,drop-2*BEAT+j*BEAT/4,.1+.045*j)
    u=np.linspace(0,1,int(4*BEAT*R));put(F,flt(noise(4*BEAT),[500,9000],'band')[:len(u)]*u**2.4,drop-4*BEAT,.5);cr=flt(noise(1.6),5000,'high')*np.exp(-tt(1.6)*3.2)
    for x,g in[(drop,.34),(brk+2*BEAT,.26),(last,.3),(end,.3)]:put(F,cr,x,g)
    put(K,kick,end,1);put(M,pad((53,60,65,69,72),1.9,2600)*np.exp(-tt(1.9)*1.6)[:int(1.9*R)],end,.55);put(M,bass(29,.9),end,.6)
    for i,s in enumerate(sc):
        if i:put(F,whoosh(.4),s['start']-.22,.26)
        for h,m in s.get('hits',[]):put(F,pluck(m,.5),s['start']+h,.3)
    k=np.ones(n);p=1-.55*np.exp(-tt(.3)*13)
    for i in range(int((end-drop)/BEAT)+1):
        x=drop+i*BEAT
        if brk-.01<=x<brk+2*BEAT-.01:continue
        j=int(x*R);k[j:j+len(p)]=np.minimum(k[j:j+len(p)],p[:max(0,n-j)])
    M*=k[:,None];ir=noise(.9)*np.exp(-tt(.9)*7);ir/=np.sqrt((ir**2).sum());M=M+.13*np.stack([fftconvolve(M[:,c],ir)[:n] for c in(0,1)],1);mix=0;G=M+K*.9+F
    if voice:
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',voice,'-ac','1','-ar',str(R),'-af','highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=8:release=120','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
        V=np.zeros(n);i=int(LEAD*R);a=a[:n-i];V[i:i+len(a)]=a;V*=.24/np.sqrt((V[np.abs(V)>.01]**2).mean());e=np.convolve(np.abs(V[::480])>.02,np.ones(20)/20,'same');d=1-.5*np.clip(np.interp(np.arange(n),np.arange(len(e))*480,e)*1.6,0,1);M2=M*d[:,None];G=M2+K*.9*(.35+.65*d)[:,None]+F*d[:,None];mix=V[:,None]
    G*=.62;mix=mix+G;mix*=np.minimum(1,(D-np.arange(n)/R)/.5)[:,None];mix=np.tanh(mix*1.15);wavfile.write(out,R,(mix/np.abs(mix).max()*.9*32767).astype(np.int16))
def safar(plan,out):
    """A drawn film with one spoken line for each scene."""
    film_=plan['style'];L=json.load(open(HERE+f'/motion/{film_}.json'));says=plan['says']
    if len(says)!=len(L):sys.exit(f'This film needs {len(L)} spoken lines')
    kept=HERE+f"/requests/voice-{plan.get('id')}.json"
    if os.path.exists(kept):
        k=json.load(open(kept));v=(base64.b64decode(k['audio']),k['alignment']) if k['says']==says else None
    else:v=None
    v=v or speak('\n\n'.join(says))
    if v:json.dump({'says':says,'audio':base64.b64encode(v[0]).decode(),'alignment':v[1]},open('voice.json','w'),ensure_ascii=False)
    if not v and '--no-voice' not in sys.argv:sys.exit('There is no voice. The video was not made.')
    sp=[];pos=0
    for s in says:
        a,b=pos,pos+len(s);pos=b+2
        if v:al=v[1];sp.append((al['character_start_times_seconds'][a],al['character_end_times_seconds'][b-1]))
        else:sp.append((0,len(s)/13))
    HIT={'ask':[(.53,84),(1.58,84)],'read':[(1.05,76),(1.58,79),(2.1,84)],'reply':[(.53,79),(2.1,88)],'order':[(2.1,84),(2.25,88),(2.4,91)]} if film_=='safar' else {'line':[],'open':[(.1,60),(1.9,72)],'shop':[(0,72),(.5,79),(1.3,84)],'clinic':[(0,74),(1.3,81),(1.6,84),(1.95,88)],'office':[(0,76),(.9,79),(1.2,81),(1.5,84),(1.75,88)],'study':[(0,79),(1,81),(1.3,84),(1.6,88)],'all':[(.5,72),(.8,76),(1.1,79),(1.4,84)],'end':[(.6,88)]}
    sc=[];t=0;up=plan.get('music')=='upbeat'
    for l,(a,b) in zip(L,sp):
        d=max(l['dur'],b-a+(.45 if up else .65))+(1.2 if l['id']=='end' else 0)
        if up and l['id']!='end':d=np.ceil(round(d/BEAT,3))*BEAT
        sc.append({'id':l['id'],'type':'x','start':round(t,3),'end':round(t+d,3),'name':.2,'hits':HIT.get(l['id'],[])});t+=d
    D=sc[-1]['end'];vf=None
    if v:
        open('voice.mp3','wb').write(v[0]);raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voice.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32);V=np.zeros(int(D*R))
        for i,(s,(a,b)) in enumerate(zip(sc,sp)):
            e=min(b+.18,(sp[i+1][0]-.02) if i+1<len(sp) else b+.4);x=raw[max(0,int((a-.03)*R)):int(e*R)].copy();n=min(len(x)//4,int(.02*R));x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);j=int((s['start']+.3)*R)-int(LEAD*R);x=x[max(0,-j):];j=max(0,j);V[j:j+len(x)]=x[:len(V)-j]
        wavfile.write('placed.wav',R,(V/max(.01,np.abs(V).max())*.9*32767).astype(np.int16));vf='placed.wav'
    data={'scenes':sc,'dur':D,'film':film_}
    if '--stills' in sys.argv:
        os.makedirs('st',exist_ok=True);shoot((data,[round((s['start']+(s['end']-s['start'])*k)*30) for s in sc for k in(.25,.6,.97)],'st'));print(D);return
    import multiprocessing as mp
    n=int(D*30);w=max(1,os.cpu_count() or 2);cut=[n*i//w for i in range(w+1)]
    with mp.get_context('spawn').Pool(w) as p:p.map(shoot,[(data,range(cut[i],cut[i+1]),f'seg{i}.mp4') for i in range(w)])
    open('segs.txt','w').write(''.join(f"file 'seg{i}.mp4'\n" for i in range(w)))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i','segs.txt','-c','copy','pic.mp4'],check=True)
    (upbeat(sc,D,vf,'mix.wav') if up else sound(sc,D,vf,'mix.wav',0));join(out)
def shoot(job):
    import functools,http.server,threading
    from playwright.sync_api import sync_playwright
    data,frames,out=job;h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory=HERE));threading.Thread(target=h.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None);q=b.new_page(viewport={'width':1080,'height':1920});err=[];q.on('pageerror',lambda e:err.append(str(e)))
        q.goto(f'http://127.0.0.1:{h.server_port}/motion/index.html?film='+data['film']);q.wait_for_function('window.READY||window.FAILED',timeout=60000)
        if q.evaluate('window.FAILED'):sys.exit(q.evaluate('window.FAILED'))
        q.evaluate('p=>window.load(p)',data)
        def g(f):q.evaluate('f=>window.frame(f)',f);return q.screenshot(type='jpeg',quality=93)
        if out=='st':
            for i,f in enumerate(frames):open(f'st/{i:02d}.jpg','wb').write(g(f))
        else:
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-vf','scale=out_range=tv,format=yuv420p',out],stdin=subprocess.PIPE)
            for f in frames:ff.stdin.write(g(f))
            ff.stdin.close()
            if ff.wait():sys.exit('Drawing the video failed')
        if err:sys.exit('Animation error: '+err[0])
def main():
    plan=json.load(open(sys.argv[1],encoding='utf8'));out=sys.argv[2]
    if plan.get('style')=='human':return human(plan,out)
    if plan.get('style') in('safar','kaam'):return safar(plan,out)
    look=int(next((a.split('=')[1] for a in sys.argv if a.startswith('--version=')),0));sc=check(version(plan,look));v=speak('\n\n'.join(s['say'] for s in sc))
    if not v and '--no-voice' not in sys.argv:sys.exit('ELEVENLABS_API_KEY is missing, so there is no voice. The video was not made.')
    if v:open('voice.mp3','wb').write(v[0])
    D=times(sc,v and v[1])
    if '--stills' in sys.argv:
        os.makedirs('st',exist_ok=True);film(sc,D,'st',[s['start']+(s['end']-s['start'])*k for s in sc for k in(.35,.88)],look);print(D);return
    film(sc,D,'pic.mp4',look=look);sound(sc,D,'voice.mp3' if v else None,'mix.wav',look)
    join(out)
if __name__=='__main__':main()
