import {
  Img,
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
  easeInOutSine,
  easeOutCubic,
  sequence,
  waitFor,
} from '@motion-canvas/core';

const FONT = 'Poppins';
const LOGO = '/img/be-logo.png';

// Channel colours (from day6-breakthrough-ustc script.md):
// dark teal-green #052E2B, bright green #4ADE80, cyan #22D3EE.
const BG1 = '#052E2B';
const BG2 = '#1A2E0F';
const BG3 = '#0B2E33';
const BG4 = '#1F1A1A';
const BG5 = '#052E2B';
const GREEN = '#4ADE80';
const CYAN = '#22D3EE';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#134E4A';
const OLD = '#F87171';

// Breakthrough Engineering Day 6 - 9 Minutes to 80% - But Only 300 Cycles
// (title.py 100/100; thumbnail "80% IN 9 MIN / 300 CYCLES")
// Narration: Kokoro am_adam, speed 1.05 (switched from am_fenrir 5 Dec 2026:
// the user judged the fenrir render average and asked for a better voice).
// TIMING: segment durations MEASURED from the am_adam wavs (5 Dec 2026):
// s1 6.49, s2 4.31, s3 12.22, s4 8.30, s5 2.52 (raw narration).
// S = narration + 0.2s gap, except the last.
// Facts (verified 5 Dec 2026, USTC paper): USTC battery charges
// 20-80% in 9 minutes and still keeps 2,000 cycles; the fast charge
// (9 minutes) is rated for 300 cycles; at a slower 20-minute charge
// it keeps 1,000 cycles. Guard: never present 9 minutes AND 1,000
// cycles as one battery. The 5-hour figure is the slow old-way
// charge used in the opening comparison.
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts).
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/be-logo.png only (programmatic hero visuals).

const T = {
  intro: 0.5,
  s1: 6.69,
  s2: 4.51,
  s3: 12.42,
  s4: 8.5,
  s5: 2.52,
  end: 2.0,
  // Total: 0.5 + 6.69 + 4.51 + 12.42 + 8.5 + 2.52 + 2.0 = 37.14s
};

export default makeScene2D(function* (view) {
  const bg = createRef<Rect>();
  const logo = createRef<Img>();
  const panel = createRef<Rect>();
  const caption = createRef<Txt>();

  const act1 = createRef<Node>();
  const act2 = createRef<Node>();
  const act3 = createRef<Node>();
  const act4 = createRef<Node>();
  const act5 = createRef<Node>();
  const endCard = createRef<Node>();

  // act 1 battery (80% fill)
  const fill1 = createRef<Rect>();
  const shine1 = createRef<Rect>();
  const headline1 = createRef<Txt>();

  // act 2 old battery (drains slowly)
  const fill2 = createRef<Rect>();
  const headline2 = createRef<Txt>();

  // act 3 battery (animated fill) + count-up
  const fill3 = createRef<Rect>();
  const shine3 = createRef<Rect>();
  const headline3 = createRef<Txt>();
  const count80 = createSignal(0);
  const count80Text = createComputed(() =>
    Math.round(count80()).toString(),
  );
  const count80Num = createRef<Txt>();
  const cycles3 = createRef<Node>();

  // act 4 beats
  const headline4 = createRef<Txt>();
  const slow4 = createRef<Node>();
  const choose4 = createRef<Node>();
  const redLine = createRef<Txt>();

  // act 5 payoff
  const headline5 = createRef<Txt>();
  const follow5 = createRef<Txt>();

  // end card
  const endLogo = createRef<Img>();
  const endName = createRef<Txt>();
  const endNext = createRef<Txt>();

  function* swapCaption(text: string) {
    yield* caption().opacity(0, 0.08);
    caption().text(text);
    yield* caption().opacity(1, 0.12);
  }

  function* popIn(node: any) {
    yield* all(
      node().opacity(1, 0.3),
      node().scale(1, 0.3, easeOutCubic),
    );
  }

  // ---------- background (full screen, colour set per scene = hard cut) ----------
  view.add(<Rect ref={bg} width={1080} height={1920} fill={BG1} />);

  // ---------- act 1: 9 minutes to 80% ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        ref={headline1}
        text={'9 MINUTES TO 80%'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Rect
        width={560}
        height={280}
        radius={32}
        stroke={GREEN}
        lineWidth={12}
        fill={BG1}
        position={[0, -240]}
      />
      <Rect
        ref={fill1}
        width={500}
        height={220}
        radius={20}
        fill={GREEN}
        offset={[-1, 0]}
        position={[-250, -240]}
        scale={[0.8, 1]}
      />
      <Rect
        ref={shine1}
        width={60}
        height={220}
        fill={WHITE}
        opacity={0.18}
        rotation={15}
        position={[-250, -240]}
      />
      <Rect width={30} height={110} radius={12} fill={GREEN} position={[296, -240]} />
      <Txt
        text={'USTC'}
        fontSize={48}
        fontWeight={700}
        fontFamily={FONT}
        fill={CYAN}
        position={[0, 120]}
      />
      <Txt
        text={'NOV 2026'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 200]}
      />
    </Node>,
  );

  // ---------- act 2: the old way ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        ref={headline2}
        text={'5 HOURS, BEFORE'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Rect
        width={560}
        height={280}
        radius={32}
        stroke={OLD}
        lineWidth={12}
        fill={BG2}
        position={[0, -240]}
      />
      <Rect
        ref={fill2}
        width={500}
        height={220}
        radius={20}
        fill={OLD}
        offset={[-1, 0]}
        position={[-250, -240]}
        scale={[0.2, 1]}
      />
      <Rect width={30} height={110} radius={12} fill={OLD} position={[296, -240]} />
      <Txt
        text={'20% IN 5 HOURS'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={OLD}
        position={[0, 120]}
      />
      <Txt
        text={'THE OLD WAY'}
        fontSize={44}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 210]}
      />
    </Node>,
  );

  // ---------- act 3: the new battery fills ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        ref={headline3}
        text={'9 MINUTES, 80%'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Rect
        width={560}
        height={280}
        radius={32}
        stroke={GREEN}
        lineWidth={12}
        fill={BG3}
        position={[0, -240]}
      />
      <Rect
        ref={fill3}
        width={500}
        height={220}
        radius={20}
        fill={GREEN}
        offset={[-1, 0]}
        position={[-250, -240]}
        scale={[0, 1]}
      />
      <Rect
        ref={shine3}
        width={60}
        height={220}
        fill={WHITE}
        opacity={0.18}
        rotation={15}
        position={[-250, -240]}
      />
      <Rect width={30} height={110} radius={12} fill={GREEN} position={[296, -240]} />
      <Txt
        ref={count80Num}
        text={count80Text}
        fontSize={140}
        fontWeight={700}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, 180]}
      />
      <Txt
        text={'% CHARGED'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 310]}
      />
      <Node ref={cycles3} opacity={0} scale={0.92}>
        <Txt
          text={'20% TO 80% IN 9 MIN'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={CYAN}
          position={[0, 440]}
        />
        <Txt
          text={'2,000 CYCLES'}
          fontSize={56}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[0, 540]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: the catch ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        ref={headline4}
        text={'BUT ONLY 300 CYCLES'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Node ref={slow4} opacity={0} scale={0.92}>
        <Txt
          text={'1,000 CYCLES, 20 MIN'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={CYAN}
          position={[0, -360]}
        />
        <Txt
          text={'SLOWER CHARGE, LONGER LIFE'}
          fontSize={40}
          fontWeight={600}
          fontFamily={FONT}
          fill={MUTED}
          position={[0, -260]}
        />
      </Node>
      <Node ref={choose4} opacity={0} scale={0.92}>
        <Txt
          text={'YOU CHOOSE: SPEED OR LIFE'}
          fontSize={40}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -60]}
        />
        <Txt
          ref={redLine}
          text={'9 MIN, 300 CYCLES'}
          fontSize={48}
          fontWeight={700}
          fontFamily={FONT}
          fill={OLD}
          position={[0, 40]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 5: payoff ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        ref={headline5}
        text={'9 MINUTES, 300 CYCLES'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -350]}
        opacity={0}
      />
      <Txt
        ref={follow5}
        text={'FOLLOW FOR MORE'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, -230]}
        opacity={0}
      />
    </Node>,
  );

  // ---------- end card ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      <Img ref={endLogo} src={LOGO} width={280} height={280} position={[0, -450]} opacity={0} />
      <Txt
        ref={endName}
        text={'BREAKTHROUGH ENGINEERING'}
        fontSize={52}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -190]}
        opacity={0}
      />
      <Txt
        text={'New Shorts every day'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -120]}
      />
      <Txt
        ref={endNext}
        text={'NEXT: 1,000 KM ON ONE CHARGE'}
        fontSize={34}
        fontWeight={600}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, 10]}
        opacity={0}
      />
    </Node>,
  );

  // ---------- static chrome: logo + caption panel ----------
  view.add(
    <Img
      ref={logo}
      src={LOGO}
      width={100}
      height={100}
      position={[-440, -860]}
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
        text={'A battery that charges in minutes'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={WHITE}
        textAlign={'center'}
      />
    </Rect>,
  );

  // ---------- timeline (am_adam timing; each act = narration + 0.2s gap,
  // the 0.2s caption swap fills the gap, so the main animation runs
  // T.sN - 0.2 and the act total is exactly T.sN) ----------
  yield* all(
    logo().opacity(1, 0.4),
    panel().position.y(785, 0.5, easeOutCubic),
    panel().opacity(1, 0.4),
  );
  act1().opacity(1);
  yield* all(
    headline1().opacity(1, 0.5, easeOutCubic),
    headline1().position.y(-700, 0.5, easeOutCubic),
    shine1().position.x(250, T.s1, easeOutCubic),
    act1().scale(1.04, T.s1, easeInOutSine),
    waitFor(T.s1),
  );

  // HARD CUT to act 2: the old battery slowly drains
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('Five hours to reach twenty');
  yield* all(
    headline2().opacity(1, 0.5, easeOutCubic),
    headline2().position.y(-700, 0.5, easeOutCubic),
    fill2().scale.x(0.12, T.s2 - 0.2, easeInOutSine),
    act2().scale(1.04, T.s2 - 0.2, easeInOutSine),
    waitFor(T.s2 - 0.2),
  );

  // HARD CUT to act 3: the battery fills, the count climbs, shine sweeps
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('Nine minutes, still 2,000 cycles');
  yield* all(
    headline3().opacity(1, 0.5, easeOutCubic),
    headline3().position.y(-700, 0.5, easeOutCubic),
    fill3().scale.x(0.8, 6.0, easeOutCubic),
    count80(80, 6.0, easeOutCubic),
    shine3().position.x(250, 6.0, easeOutCubic),
    waitFor(6.0),
  );
  yield* all(
    popIn(cycles3),
    sequence(
      0.5,
      count80Num().scale(1.08, 0.4, easeOutCubic),
      count80Num().scale(1, 0.4, easeOutCubic),
    ),
    waitFor(T.s3 - 0.2 - 6.0),
  );

  // HARD CUT to act 4: two beats, headline slides in with the first
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('Speed or life, you choose');
  yield* all(
    headline4().opacity(1, 0.5, easeOutCubic),
    headline4().position.y(-700, 0.5, easeOutCubic),
    popIn(slow4),
    waitFor(4.2),
  );
  yield* all(
    popIn(choose4),
    sequence(
      0.5,
      redLine().scale(1.08, 0.4, easeOutCubic),
      redLine().scale(1, 0.4, easeOutCubic),
    ),
    waitFor(4.1),
  );

  // HARD CUT to act 5: headline and follow slide in staggered
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('Follow for more breakthroughs');
  yield* all(
    headline5().opacity(1, 0.4, easeOutCubic),
    headline5().position.y(-380, 0.4, easeOutCubic),
    follow5().opacity(1, 0.4, easeOutCubic),
    follow5().position.y(-260, 0.4, easeOutCubic),
    act5().scale(1.04, T.s5 - 0.2, easeInOutSine),
    waitFor(T.s5 - 0.2),
  );

  // end card (hard cut back to BG1): logo, name and next stagger in
  bg().fill(BG1);
  act5().opacity(0);
  endCard().opacity(1, 0.4);
  yield* all(
    panel().opacity(0, 0.2),
    caption().opacity(0, 0.2),
    sequence(
      0.1,
      all(
        endLogo().opacity(1, 0.3, easeOutCubic),
        endLogo().position.y(-480, 0.3, easeOutCubic),
      ),
      all(
        endName().opacity(1, 0.3, easeOutCubic),
        endName().position.y(-220, 0.3, easeOutCubic),
      ),
      all(
        endNext().opacity(1, 0.3, easeOutCubic),
        endNext().position.y(-20, 0.3, easeOutCubic),
      ),
    ),
    waitFor(T.end),
  );
});
