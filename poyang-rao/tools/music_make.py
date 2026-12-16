import mido
from mido import Message, MetaMessage, MidiFile, MidiTrack
BPM=74; B=60/BPM; TPB=480
def tk(sec): return int(round(sec/B*TPB))
events={}  # ch -> list of (tick, msg)
def add(ch, sec, msg): events.setdefault(ch,[]).append((tk(sec), msg))
def note(ch, sec, dur, pitch, vel):
    add(ch, sec, Message('note_on', channel=ch, note=pitch, velocity=vel))
    add(ch, sec+dur, Message('note_off', channel=ch, note=pitch, velocity=0))
def cc(ch, sec, c, v): add(ch, sec, Message('control_change', channel=ch, control=c, value=int(max(0,min(127,v)))))
def prog(ch, p): add(ch, 0, Message('program_change', channel=ch, program=p))
def swell(ch, s, e, v0, vpk, v1, steps=24):
    # expression envelope: rise to peak at 35% then fall
    for i in range(steps+1):
        t=s+(e-s)*i/steps; x=i/steps
        v = v0+(vpk-v0)*(x/0.35) if x<0.35 else vpk+(v1-vpk)*((x-0.35)/0.65)
        cc(ch, t, 11, v)

# channels
MEL,QIN,STR,CEL,CHO,TAI,PER=0,1,2,3,4,5,9
prog(MEL,77); prog(QIN,24); prog(STR,49); prog(CEL,42); prog(CHO,52); prog(TAI,116)
for ch,rv,vol in [(MEL,90,100),(QIN,80,92),(STR,100,70),(CEL,90,72),(CHO,110,66),(TAI,100,110),(PER,90,96)]:
    cc(ch,0,91,rv); cc(ch,0,93,10 if ch!=STR else 40); cc(ch,0,7,vol); cc(ch,0,11,100)

# --- melody: Jiang Kui, 暗香 (仙吕宫 / 夷则宫), opening two phrases; 黄钟 = C4
A=[('舊',65,1),('時',72,1),('月',70,1),('色',72,2),('算',60,1),('幾',63,1),('番',65,1),('照',68,1),('我',72,2),('梅',70,1),('邊',68,1),('吹',70,1),('笛',68,3.2)]
Bm=[('喚',60,1),('起',63,1),('玉',65,1),('人',67,2),('不',65,1),('管',63,1),('清',62,1),('寒',60,2),('與',72,2),('攀',74,1),('摘',72,3.4)]
onsets={}
def melody(seq, start, tag):
    t=start
    for i,(ch_,p,d) in enumerate(seq):
        dur=d*B
        long_=d>=2
        vel=74 if not long_ else 82
        # grace from a step above on phrase-final long notes (xiao style)
        if long_ and i>0:
            gp=p+2 if p+2 not in (61,66,71,73) else p+1
            note(MEL, t-0.07, 0.07, gp, 58)
        note(MEL, t, dur*0.96, p, vel)
        swell(MEL, t, t+dur, 70, 112 if long_ else 100, 78 if long_ else 92, steps=12 if long_ else 6)
        if long_:  # gentle vibrato after onset
            cc(MEL, t, 1, 0); cc(MEL, t+dur*0.45, 1, 28); cc(MEL, t+dur*0.95, 1, 0)
        onsets[tag+ch_]=t
        t+=dur
    return t
endA=melody(A,0.9,'A'); endB=melody(Bm,16.2,'B')
print('melody A end %.2f  B end %.2f'%(endA,endB))
for k,v in onsets.items(): print(k, round(v,2), end='  ')
print()

# --- qin-like plucks (nylon guitar, low)
def pluck(sec, pitches, vel=68, arp=0.05, dur=3.0):
    for j,p in enumerate(pitches): note(QIN, sec+j*arp, dur, p, vel-j*4)
pluck(0.9,[44,56],72); pluck(onsets['A算'],[51,58],62); pluck(onsets['A梅'],[44,51],64); pluck(onsets['A笛'],[44,56,63],70,dur=3.4)
pluck(16.2,[44,56],70); pluck(onsets['B不'],[41,53],64); pluck(onsets['B寒'],[44,51],60); pluck(onsets['B與'],[44,56],62)
pluck(onsets['B摘'],[44,51,56,60,63],76,arp=0.07,dur=3.4)

# --- string pad
def pad(s,e,pitches,v0,vpk,v1,vel=56):
    for p in pitches: note(STR,s,e-s,p,vel)
    swell(STR,s,e,v0,vpk,v1,steps=20)
pad(0.9,14.9,[44,51,56],30,78,40)
pad(16.0,onsets['B不'],[44,51,60],35,80,70)
pad(onsets['B不'],onsets['B與'],[41,48,56],70,86,66)
pad(onsets['B與'],onsets['B摘'],[44,51,58],66,88,80)
pad(onsets['B摘'],29.7,[44,51,60,63],80,108,40)
# cello, section B
for s,e,p in [(16.2,onsets['B不'],44),(onsets['B不'],onsets['B與'],41),(onsets['B與'],29.6,44)]:
    note(CEL,s,e-s,p,58); swell(CEL,s,e,50,90,60,steps=12)
# choir swell on the last note
for p in [56,60,63]: note(CHO,onsets['B摘'],29.6-onsets['B摘'],p,50)
swell(CHO,onsets['B摘'],29.6,20,96,30,steps=20)

# --- hits: the turn (15.2) and the seal (28.05)
note(TAI,15.18,2.5,36,112); note(PER,15.2,3.0,52,88); note(PER,15.2,2.0,49,50)
note(TAI,28.21,1.5,36,72); note(PER,28.23,0.4,77,58)

mf=MidiFile(ticks_per_beat=TPB); 
meta=MidiTrack(); meta.append(MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM), time=0)); mf.tracks.append(meta)
for ch,evs in sorted(events.items()):
    tr=MidiTrack(); evs.sort(key=lambda x:(x[0], 0 if x[1].type in('program_change','control_change') else (1 if x[1].type=='note_off' else 2)))
    last=0
    for t,m in evs:
        tr.append(m.copy(time=max(0,t-last))); last=max(last,t)
    mf.tracks.append(tr)
mf.save('anxiang.mid'); print('saved')
