# 《饶》30 秒样片 · SPEC

GOAL:    看完记住一件事：饶 = 饣（吃饱）+ 尧（高）；鄱阳是“左边烟火，右边风骨”的地方，并想看完整版。
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    30.0 s x 30 = 900 frames. Score: 姜夔《暗香》opening two phrases, 74 BPM (0.811 s/beat, 24.3 frames/beat).
         Phrase 1 0.90–14.85 s (ends on 笛, a long 下工), hit at 15.20 s, phrase 2 16.20–29.50 s (final 摘 at 26.74 s).

LOOK:    The medium is 宣纸 + 墨 + 朱漆. Five parts, nothing else:
         - paper: #ECE5D6 xuan with 3% mottling, fibres at 5%, 2.8% grain (assets/img/paper.png). Ground of 烟火 (食) scenes.
         - lacquer: #18110D 漆 with one soft sheen upper right (+55% lum), 10% grain (assets/img/lacquer.png). Ground of 风骨 (高) scene.
         - ink #1D1915: every stroke of 饶 and all text on paper. Character edges roughened by turbulence displacement, scale 5.
         - 朱 #B5352A: only 饣 (the eating half), the era seals and the final seal. One red focus per frame.
         - 月白 #E8E0D0: text and 尧 on lacquer.
         Display: 饶 from Make Me a Hanzi stroke data (Arphic Kai, brush), 800 px box (char 640 px tall = 59% of height).
         Text: Noto Serif SC 600/900. Season character 150 px, dish name 46 px, strata 38 px, subtitles 36 px (all ≥ 28 px).
         Depth: none. Paper is flat; the only light is the lacquer sheen.
OBJECTS: 饶 written stroke by stroke in stroke order; a top-down porcelain bowl drawn as one brush ring (r 280);
         藜蒿炒腊肉 (green stem sections + three-layer pork slices), 银鱼 (nine slender translucent fish, black eyes),
         湖蟹 (写意 crab: carapace, two claws, eight jointed legs), 鲶鱼糊 (thick cream-brown soup, chili and scallion);
         a real photo of Poyang Lake (birds over the lake flats, Alastair Rae, CC BY-SA 2.0); square 朱 seals.
MOTION:  write: each stroke a 0.22–0.45 s draw along its median, power1.inOut, 0.06 s between strokes.
         arrive: expo.out 0.8–1.0 s. move/camera: power3.inOut 0.7–0.9 s. exit: power3.in, 0.4–0.5 s.
         text in: per character ink-in (opacity .15 → 1, blur 6 → 0, 0.13 s, 0.07 s apart). Landed text holds dead still.
SHOTS:
  S1 写  0.00–7.60  paper. 饶 written stroke by stroke 0.25–3.55 (VO1 1.00 "鄱阳，古称饶州。").
                    《说文解字》 vertical at 4.10, "饶，饱也。" ink-in 5.15 (VO2 4.00). 饣 floods 朱 6.20.
                    Split 6.80: 尧 exits right +260 and fades; 饣 travels left 240 px → hand-off.
  S2 食  7.60–15.40 paper. 饣 holds left. Bowl ring brushes on 7.95–8.75 (VO3 8.00 "左边，是一口锅。").
                    Lake photo bleeds into the bowl 9.45 (VO4 10.00). Seasons, one per second: 春 10.80, 夏 11.80,
                    秋 12.80, 冬 13.80. A silver fish leaves the bowl 14.35 and darts right; lacquer irises open
                    from its head 14.95–15.40, the hit lands 15.20.
  S3 高  15.40–24.00 lacquer. 尧 rises 160 px into place 15.55 (VO5 16.00 "右边的尧，是高。").
                    Five strata land one on another 17.00 / 17.80 / 18.60 / 19.40 / 20.20 (VO6 18.20).
                    Music note 21.00: "此刻配乐：姜夔《暗香》……" holds to 23.9.
  S4 饶  24.00–30.00 paper wipes in from the left carrying 饣 (24.00–24.95). Split subtitles: 烟火 on paper,
                    风骨 on lacquer (VO7 24.40). Merge 26.55–27.30: 尧 slides into 饣, lacquer recedes, 尧 turns ink.
                    Lake photo prints in behind 27.10 (VO8 27.30 "这，就是饶。"). Seal 饶州 stamps 28.05 (hit).
                    "江西 · 鄱阳" 28.30. Hold to 30.00.
BANNED:  black void with floating elements; glow, particles, lens flares; purple/blue gradients; glass cards;
         italic accent words; numbered labels; monospace caps; everything centred; everything fading up at once;
         titles that drift after landing; corner labels and frame borders; logo docked in a corner;
         generic stock food photos from elsewhere (food is drawn instead, until real Poyang footage exists).
QA:      3.6 (饶 complete), 5.9 (quote readable), 7.5 (split hand-off), 11.3 / 12.3 / 13.3 / 14.3 (one dish each),
         15.1 (iris mid-open), 18.0 and 21.5 (strata + music note), 25.5 (split screen, both subtitles),
         28.6 and 29.9 (final card with seal, photo behind, credit).
SOUND:   score as above, sampled shakuhachi (xiao stand-in) + nylon-string plucks (qin stand-in) + strings, choir swell
         on the last note; taiko + Chinese cymbal at 15.20; taiko + wood block on the seal 28.05.
         VO: zh-CN-YunjianNeural at -10% rate (placeholder AI voice). Music ducked to 0.45 under voice.
