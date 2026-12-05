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
// Narration: am_fenrir (approved Breakthrough voice; already fenrir).
// TIMING: segment durations MEASURED from the am_fenrir wavs in
// day6-breakthrough-ustc/assets/narration/ (opening 6.549,
// oldway 4.284, newway 13.509, catch 8.953, payoff 2.614).
// These are final; no re-measure needed unless the narration is
// regenerated. S = narration + 0.2s gap, except the last.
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
  s1: 6.749,
  s2: 4.484,
  s3: 13.709,
  s4: 9.153,
  s5: 2.614,
  end: 2.0,
  // Total: 0.5 + 6.749 + 4.484 + 13.709 + 9.153 + 2.614 + 2.0 = 39.21s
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

  // act 3 battery (animated fill) + count-up
  const fill3 = createRef<Rect>();
  const count80 = createSignal(0);
  const count80Text = createComputed(() =>
    Math.round(count80()).toString(),
  );
  const cycles3 = createRef<Node>();

  // act 4 beats
  const slow4 = createRef<Node>();
  const choose4 = createRef<Node>();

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
        text={'9 MINUTES TO 80%'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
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
        text={'5 HOURS, BEFORE'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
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
        text={'9 MINUTES, 80%'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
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
      <Rect width={30} height={110} radius={12} fill={GREEN} position={[296, -240]} />
      <Txt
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
        text={'BUT ONLY 300 CYCLES'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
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
        text={'9 MINUTES, 300 CYCLES'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -380]}
      />
      <Txt
        text={'FOLLOW FOR MORE'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, -260]}
      />
    </Node>,
  );

  // ---------- end card ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      <Img src={LOGO} width={280} height={280} position={[0, -480]} />
      <Txt
        text={'BREAKTHROUGH ENGINEERING'}
        fontSize={52}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -220]}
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
        text={'NEXT: 1,000 KM ON ONE CHARGE'}
        fontSize={34}
        fontWeight={600}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, -20]}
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

  // ---------- timeline ----------
  yield* all(
    logo().opacity(1, 0.4),
    panel().position.y(785, 0.5, easeOutCubic),
    panel().opacity(1, 0.4),
  );
  act1().opacity(1);
  yield* all(
    act1().scale(1.04, T.s1, easeInOutSine),
    waitFor(T.s1),
  );

  // HARD CUT to act 2
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('Five hours to reach twenty');
  yield* all(
    act2().scale(1.04, T.s2, easeInOutSine),
    waitFor(T.s2),
  );

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('Nine minutes, still 2,000 cycles');
  yield* all(
    fill3().scale.x(0.8, 6.0, easeOutCubic),
    count80(80, 6.0, easeOutCubic),
    waitFor(6.0),
  );
  yield* all(popIn(cycles3), waitFor(7.309));

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('Speed or life, you choose');
  yield* popIn(slow4);
  yield* waitFor(4.5);
  yield* all(popIn(choose4), waitFor(4.153));

  // HARD CUT to act 5
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('Follow for more breakthroughs');
  yield* all(
    act5().scale(1.04, T.s5, easeInOutSine),
    waitFor(T.s5),
  );

  // end card (hard cut back to BG1)
  bg().fill(BG1);
  act5().opacity(0);
  endCard().opacity(1, 0.4);
  yield* all(
    panel().opacity(0, 0.2),
    caption().opacity(0, 0.2),
    waitFor(T.end),
  );
});
