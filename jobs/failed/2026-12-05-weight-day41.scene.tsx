import {
  Circle,
  Img,
  Line,
  Node,
  Rect,
  Txt,
  makeScene2D,
} from '@motion-canvas/2d';
import {
  all,
  createComputed,
  createRef,
  createSignal,
  delay,
  easeInCubic,
  easeInOutSine,
  easeOutBack,
  easeOutCubic,
  sequence,
  waitFor,
} from '@motion-canvas/core';

const NAVY = '#0B1220';
const PANEL = '#16233A';
const TEAL = '#2DD4BF';
const AMBER = '#F59E0B';
const SAND = '#D9C7A7';
const GRASS = '#14532D';
const LEAF = '#166534';
const LEAF2 = '#15803D';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const FONT = 'Poppins';

// Day 41 - GLP-1 Weight Regain: How To Hold The Loss
// First Weight Short under the visual-first rules (visual-improvement-plan).
// Narration: Kokoro af_heart ONLY, speed 1.0, 5 segments, 108 words.
// Segment durations (measured from day41-narration/*.wav, each scene
// includes the 0.2 s silence gap that sits between narration segments;
// S5 = s5a 6.19 + gap 0.2 + s5b 2.77):
// s1 4.95s | s2 9.09s | s3 5.06s | s4 10.71s | s5 9.16s
// Total video = 0.5 intro + 39.77 narration + 2.0 hold = 42.27 s.
// Timeline (seconds, 30 fps): 0.00-0.50 intro | scenes cut hard (opacity
// swap, no slides) so ffmpeg scene detection registers real cuts.
// Target: >= 8 hard cuts. Hero visuals: programmatic sunrise path (S1/S5),
// animated calorie bar + week strip (S2), creeping line chart (S3),
// real plate photo (S4a), steps counter (S4b), real journal photo (S4c).
// On-screen numbers, exactly as scripted: 7,700; 11 weeks; 1.2-1.6;
// 10,000; about 300. No number twice on one frame. No banned phrases,
// no drug brand, no dose amount.

const INTRO = 0.5;
const S1 = 5.15;
const S2 = 9.29;
const S3 = 5.26;
const S4 = 10.91;
const S5 = 9.16;
const HOLD = 2.0;
const BEAT = S4 / 3;

export default makeScene2D(function* (view) {
  view.fill(NAVY);

  const logo = createRef<Img>();
  const panel = createRef<Rect>();
  const caption = createRef<Txt>();

  const scene1 = createRef<Node>();
  const scene2 = createRef<Node>();
  const scene3 = createRef<Node>();
  const beatA = createRef<Node>();
  const beatB = createRef<Node>();
  const beatC = createRef<Node>();
  const endCard = createRef<Node>();

  const sun1 = createRef<Node>();
  const sun5 = createRef<Node>();
  const headline1 = createRef<Txt>();

  // scene 2 refs
  const cal = createSignal(0);
  const calNum = createRef<Txt>();
  const fillBar = createRef<Rect>();
  const shineBar = createRef<Rect>();
  const weekStrip = createRef<Node>();
  const weekLabel = createRef<Txt>();
  const weekSquares = Array.from({length: 11}, () => createRef<Rect>());

  // scene 3 refs: chart points (same curve as the dots) + tracer
  const chartDots = Array.from({length: 12}, () => createRef<Circle>());
  const chartPoints: [number, number][] = Array.from({length: 12}, (_, i) => {
    const t = i / 11;
    return [-400 + i * (800 / 11), 380 - 740 * Math.pow(t, 1.3)];
  });
  const traceT = createSignal(0);
  const tracePos = createComputed(() => {
    const t = traceT();
    return [-400 + t * 800, 380 - 740 * Math.pow(t, 1.3)] as [number, number];
  });
  const tracer = createRef<Circle>();
  const tracerGlow = createRef<Circle>();
  const chartLine = createRef<Line>();

  // scene 4a refs: shine sweep + bottom pill slide
  const shineA = createRef<Rect>();
  const pillA = createRef<Node>();

  // scene 4b refs: pulse ring around the steps number
  const ringB = createRef<Circle>();

  // scene 4c refs: tracking dots already pop; add a check sweep
  const checkC = createRef<Line>();

  // end card refs: staggered slide-in for the title lines
  const endTitle = createRef<Txt>();
  const endBrand = createRef<Txt>();
  const endSite = createRef<Txt>();

  // scene 4b refs
  const steps = createSignal(0);
  const stepDots = Array.from({length: 8}, () => createRef<Circle>());

  // scene 4c refs
  const trackDots = Array.from({length: 7}, () => createRef<Circle>());

  const imgA = createRef<Img>();
  const imgC = createRef<Img>();

  function* swapCaption(text: string) {
    yield* caption().opacity(0, 0.15);
    caption().text(text);
    yield* caption().opacity(1, 0.2);
  }

  function* cut(from: any, to: any) {
    yield* all(from().opacity(0, 0.05), to().opacity(1, 0.05));
  }

  // ---------- scene 1: sunrise park path (programmatic hero) ----------
  view.add(
    <Node ref={scene1}>
      <Node ref={sun1}>
        <Rect width={1080} height={1920} fill={'#0B2E2B'} />
        <Circle size={900} fill={AMBER} opacity={0.22} position={[0, -420]} />
        <Circle size={280} fill={'#FBBF24'} position={[0, -420]} />
        <Rect width={1080} height={900} fill={GRASS} position={[0, 510]} />
        <Rect width={300} height={1150} fill={SAND} position={[0, 420]} />
        <Circle size={240} fill={LEAF} position={[-380, -100]} />
        <Circle size={200} fill={LEAF2} position={[380, -160]} />
        <Circle size={260} fill={LEAF2} position={[-420, 300]} />
        <Circle size={220} fill={LEAF} position={[420, 260]} />
        <Circle size={280} fill={LEAF} position={[-350, 660]} />
        <Circle size={240} fill={LEAF2} position={[350, 640]} />
      </Node>
      <Rect width={980} height={120} radius={24} fill={NAVY} opacity={0.55} position={[0, -620]} />
      <Txt
        ref={headline1}
        text={'A LITTLE EACH WEEK'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
    </Node>,
  );

  // ---------- scene 2: calorie bar + week strip ----------
  view.add(
    <Node ref={scene2} opacity={0}>
      <Circle size={760} fill={TEAL} opacity={0.07} position={[720, -820]} />
      <Circle size={820} fill={AMBER} opacity={0.06} position={[-720, 820]} />
      <Txt
        ref={calNum}
        text={() => Math.round(cal()).toLocaleString('en-US')}
        fontSize={170}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -480]}
      />
      <Txt
        text={'CALORIES'}
        fontSize={54}
        fontWeight={600}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, -330]}
      />
      <Rect width={920} height={120} radius={60} fill={PANEL} position={[0, -80]} />
      <Rect
        ref={fillBar}
        width={920}
        height={120}
        radius={60}
        fill={TEAL}
        offset={[-1, 0]}
        position={[-460, -80]}
        scale={[0, 1]}
      />
      <Rect
        ref={shineBar}
        width={70}
        height={120}
        fill={WHITE}
        opacity={0.18}
        rotation={15}
        position={[-460, -80]}
      />
      <Txt
        text={'ONE KILO OF FAT'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 60]}
      />
      <Node ref={weekStrip} opacity={0}>
        {weekSquares.map((ref, i) => (
          <Rect
            ref={ref}
            width={56}
            height={56}
            radius={12}
            fill={TEAL}
            position={[-400 + i * 80, 240]}
            opacity={0}
          />
        ))}
        <Txt
          ref={weekLabel}
          text={'WEEK 11'}
          fontSize={48}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 360]}
          opacity={0}
        />
      </Node>
    </Node>,
  );

  // ---------- scene 3: creeping weight line ----------
  view.add(
    <Node ref={scene3} opacity={0}>
      <Circle size={760} fill={TEAL} opacity={0.07} position={[-720, -820]} />
      <Txt
        text={'CREEPS BACK'}
        fontSize={54}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Rect width={880} height={6} fill={MUTED} opacity={0.5} position={[0, 420]} />
      <Rect width={6} height={880} fill={MUTED} opacity={0.5} position={[-440, 0]} />
      <Line
        ref={chartLine}
        points={chartPoints}
        stroke={TEAL}
        lineWidth={6}
        opacity={0}
      />
      <Circle ref={tracerGlow} size={80} fill={TEAL} opacity={0} position={tracePos} />
      <Circle ref={tracer} size={34} fill={WHITE} position={tracePos} opacity={0} />
      {chartDots.map((ref, i) => {
        const t = i / 11;
        const x = -400 + i * (800 / 11);
        const y = 380 - 740 * Math.pow(t, 1.3);
        return (
          <Circle
            ref={ref}
            size={30}
            fill={TEAL}
            position={[x, y]}
            opacity={0}
          />
        );
      })}
      <Txt
        text={'WEEK 1'}
        fontSize={36}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[-380, 500]}
      />
      <Txt
        text={'WEEK 11'}
        fontSize={36}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[380, 500]}
      />
    </Node>,
  );

  // ---------- scene 4a: protein plate (real photo, no face) ----------
  view.add(
    <Node ref={beatA} opacity={0}>
      <Img ref={imgA} src={'/img/food.webp'} width={1080} height={1920} />
      <Rect
        ref={shineA}
        width={180}
        height={1920}
        fill={WHITE}
        opacity={0.1}
        rotation={15}
        position={[-700, 0]}
      />
      <Rect width={980} height={130} radius={24} fill={NAVY} opacity={0.6} position={[0, -700]} />
      <Txt
        text={'PROTEIN'}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={pillA} position={[0, 40]} opacity={0}>
        <Rect width={980} height={120} radius={24} fill={NAVY} opacity={0.6} position={[0, 640]} />
        <Txt
          text={'1.2 - 1.6 G PER KILO'}
          fontSize={48}
          fontWeight={700}
          fontFamily={FONT}
          fill={TEAL}
          position={[0, 640]}
        />
      </Node>
    </Node>,
  );

  // ---------- scene 4b: steps counter ----------
  view.add(
    <Node ref={beatB} opacity={0}>
      <Circle size={760} fill={TEAL} opacity={0.07} position={[720, -820]} />
      <Circle size={820} fill={AMBER} opacity={0.06} position={[-720, 820]} />
      <Txt
        text={'WALKING'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Circle
        ref={ringB}
        size={380}
        fill={'transparent'}
        stroke={TEAL}
        lineWidth={6}
        position={[0, -420]}
        opacity={0}
        scale={0.92}
      />
      <Txt
        text={() => Math.round(steps()).toLocaleString('en-US')}
        fontSize={150}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -420]}
      />
      <Txt
        text={'STEPS'}
        fontSize={54}
        fontWeight={600}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, -280]}
      />
      {stepDots.map((ref, i) => (
        <Circle
          ref={ref}
          size={34}
          fill={AMBER}
          position={[-350 + i * 100, 40 + (i % 2) * 70]}
          opacity={0}
          scale={0.92}
        />
      ))}
      <Txt
        text={'ABOUT 300 CALORIES'}
        fontSize={48}
        fontWeight={700}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, 320]}
      />
    </Node>,
  );

  // ---------- scene 4c: tracking journal (real photo, no face) ----------
  view.add(
    <Node ref={beatC} opacity={0}>
      <Rect width={1080} height={1920} radius={0} clip>
        <Img ref={imgC} src={'/img/tracking-land.webp'} width={2940} height={1920} position={[0, 0]} />
      </Rect>
      <Rect width={980} height={130} radius={24} fill={NAVY} opacity={0.6} position={[0, -700]} />
      <Txt
        text={'TRACKING'}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node position={[0, 470]}>
        {trackDots.map((ref, i) => (
          <Circle
            ref={ref}
            size={44}
            fill={TEAL}
            position={[-240 + i * 80, 0]}
            opacity={0}
            scale={0.92}
          />
        ))}
      </Node>
      <Line
        ref={checkC}
        points={[
          [-240, 470],
          [240, 470],
        ]}
        stroke={TEAL}
        lineWidth={4}
        opacity={0}
      />
      <Rect width={980} height={120} radius={24} fill={NAVY} opacity={0.6} position={[0, 600]} />
      <Txt
        text={'EVERY DAY'}
        fontSize={48}
        fontWeight={700}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, 600]}
      />
    </Node>,
  );

  // ---------- scene 5: end card over sunrise ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      <Node ref={sun5}>
        <Rect width={1080} height={1920} fill={'#0B2E2B'} />
        <Circle size={900} fill={AMBER} opacity={0.22} position={[0, -420]} />
        <Circle size={280} fill={'#FBBF24'} position={[0, -420]} />
        <Rect width={1080} height={900} fill={GRASS} position={[0, 510]} />
        <Rect width={300} height={1150} fill={SAND} position={[0, 420]} />
        <Circle size={240} fill={LEAF} position={[-380, -100]} />
        <Circle size={200} fill={LEAF2} position={[380, -160]} />
        <Circle size={260} fill={LEAF2} position={[-420, 300]} />
        <Circle size={220} fill={LEAF} position={[420, 260]} />
        <Circle size={280} fill={LEAF} position={[-350, 660]} />
        <Circle size={240} fill={LEAF2} position={[350, 640]} />
      </Node>
      <Rect width={1080} height={1920} fill={NAVY} opacity={0.45} />
      <Img src={'/img/logo.png'} width={420} height={90} position={[0, -560]} />
      <Txt
        ref={endTitle}
        text={'HOLD THE LOSS'}
        fontSize={80}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -350]}
        opacity={0}
      />
      <Txt
        ref={endBrand}
        text={'WEIGHT INSIDER'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -190]}
        opacity={0}
      />
      <Txt
        ref={endSite}
        text={'weightinsider.com'}
        fontSize={56}
        fontWeight={600}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, -90]}
        opacity={0}
      />
      <Txt
        text={'Follow for the next number.'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -20]}
      />
      <Txt
        text={'General information, not medical advice.'}
        fontSize={32}
        fontWeight={400}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 120]}
      />
      <Txt
        text={'NEXT: DOSE TOO HIGH OR TOO LOW'}
        fontSize={34}
        fontWeight={600}
        fontFamily={FONT}
        fill={AMBER}
        position={[0, 220]}
      />
    </Node>,
  );

  // ---------- static chrome: logo + caption panel ----------
  view.add(
    <Img
      ref={logo}
      src={'/img/logo.png'}
      width={260}
      height={56}
      position={[-374, -896]}
      opacity={0}
    />,
  );
  view.add(
    <Rect
      ref={panel}
      width={980}
      height={190}
      radius={28}
      fill={PANEL}
      position={[0, 900]}
      opacity={0}
    >
      <Txt
        ref={caption}
        text={'Appetite returns, week by week.'}
        fontSize={52}
        fontWeight={600}
        fontFamily={FONT}
        fill={WHITE}
        textAlign={'center'}
      />
    </Rect>,
  );

  // ---------- timeline (durations UNCHANGED: af_heart narration) ----------
  yield* all(
    logo().opacity(1, 0.4),
    panel().position.y(785, 0.5, easeOutCubic),
    panel().opacity(1, 0.4),
  );

  // scene 1 (S1): headline slides in, sunrise push-in + gentle breathe
  yield* all(
    headline1().opacity(1, 0.5, easeOutCubic),
    headline1().position.y(-620, 0.5, easeOutCubic),
    sun1().scale(1.08, S1, easeInOutSine),
    waitFor(S1),
  );

  // hard cut to scene 2 (S2): calorie bar fills with a shine sweep,
  // count-up 0 -> 7,700, then the week strip lands and the number pulses
  yield* all(
    cut(scene1, scene2),
    swapCaption('A little each day adds up.'),
  );
  yield* all(
    cal(7700, S2 - 2.5, easeOutCubic),
    fillBar().scale.x(1, S2 - 2.5, easeOutCubic),
    shineBar().position.x(460, S2 - 2.5, easeOutCubic),
    waitFor(S2 - 2.5),
  );
  // week strip: 11 squares flip in, then WEEK 11 label; number + bar pulse
  yield* all(
    weekStrip().opacity(1, 0.2),
    sequence(
      0.16,
      ...weekSquares.map(ref => ref().opacity(1, 0.12)),
    ),
    delay(1.6, weekLabel().opacity(1, 0.3)),
    sequence(
      0.3,
      calNum().scale(1.06, 0.4, easeOutCubic),
      calNum().scale(1, 0.4, easeOutCubic),
    ),
    sequence(
      0.3,
      fillBar().scale.y(1.12, 0.4, easeOutCubic),
      fillBar().scale.y(1, 0.4, easeOutCubic),
    ),
    waitFor(2.5),
  );

  // hard cut to scene 3 (S3): line draws itself, tracer travels the curve,
  // dots pop in one by one behind it
  yield* all(
    cut(scene2, scene3),
    swapCaption('100 calories at a time.'),
  );
  yield* all(
    sequence(
      0.32,
      ...chartDots.map(ref => ref().opacity(1, 0.2)),
    ),
    chartLine().opacity(0.5, 1.0, easeOutCubic),
    tracer().opacity(1, 0.3),
    tracerGlow().opacity(0.3, 0.3),
    traceT(1, S3, easeInOutSine),
    waitFor(S3),
  );

  // hard cut to scene 4 (S4): three beats
  yield* all(
    cut(scene3, beatA),
    swapCaption('Three habits hold the loss.'),
  );
  yield* all(
    imgA().scale(1.07, BEAT, easeInOutSine),
    shineA().position.x(700, BEAT, easeOutCubic),
    pillA().opacity(1, 0.4, easeOutCubic),
    pillA().position.y(0, 0.5, easeOutCubic),
    waitFor(BEAT),
  );

  // hard cut to beat B: steps counter 0 -> 10,000, dots pop, ring pulses
  yield* cut(beatA, beatB);
  yield* all(
    steps(10000, BEAT - 0.3, easeOutCubic),
    sequence(
      0.22,
      ...stepDots.map(ref =>
        all(ref().opacity(1, 0.15), ref().scale(1, 0.15, easeOutCubic)),
      ),
    ),
    ringB().opacity(0.9, 0.4, easeOutCubic),
    ringB().scale(1, 0.4, easeOutCubic),
    sequence(
      1.2,
      ringB().scale(1.05, 0.5, easeInOutSine),
      ringB().scale(1, 0.5, easeInOutSine),
    ),
    waitFor(BEAT),
  );

  // hard cut to beat C: tracking journal + daily dots pop, line connects them
  yield* cut(beatB, beatC);
  yield* all(
    imgC().scale(1.06, BEAT, easeInOutSine),
    sequence(
      0.25,
      ...trackDots.map(ref =>
        all(ref().opacity(1, 0.15), ref().scale(1, 0.15, easeOutCubic)),
      ),
    ),
    checkC().opacity(0.6, 0.8, easeOutCubic),
    waitFor(BEAT),
  );

  // hard cut to end card (S5): title lines stagger in over the sunrise
  yield* all(
    cut(beatC, endCard),
    panel().opacity(0, 0.2),
    caption().opacity(0, 0.2),
  );
  yield* all(
    sun5().scale(1.08, S5, easeInOutSine),
    sequence(
      0.15,
      all(
        endTitle().opacity(1, 0.4, easeOutCubic),
        endTitle().position.y(-380, 0.4, easeOutCubic),
      ),
      all(
        endBrand().opacity(1, 0.4, easeOutCubic),
        endBrand().position.y(-220, 0.4, easeOutCubic),
      ),
      all(
        endSite().opacity(1, 0.4, easeOutCubic),
        endSite().position.y(-120, 0.4, easeOutCubic),
      ),
    ),
    waitFor(S5),
  );

  // end hold
  yield* waitFor(HOLD);
});
