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
  easeInOutSine,
  easeOutCubic,
  waitFor,
} from '@motion-canvas/core';

const FONT = 'Poppins';
const LOGO = '/img/rf-logo-square.png';

// Channel colours (from day6-rise-myspace script.md):
// charcoal #1A1A1A, crimson #C1272D, gold #D4A017, white.
const BG1 = '#1A1A1A';
const BG2 = '#2A1F08';
const BG3 = '#2B0A0A';
const BG4 = '#1F1A1A';
const BG5 = '#1A1A1A';
const GOLD = '#D4A017';
const CRIMSON = '#C1272D';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#262626';

// Rise and Fall Day 6 - MySpace: Bought for $580 Million, Sold for $35 Million in 6 Years
// Narration: tts-casper (approved Rise voice; script already casper).
// TIMING: segment durations MEASURED from the casper wavs in
// day6-rise-myspace/assets/narration/ (opening 8.479, peak 7.943,
// fall 5.979, sale 8.764, payoff 6.050). These are final; no
// re-measure needed unless the narration is regenerated.
// S = narration + 0.2s gap, except the last.
// Facts (verified 5 Dec 2026, AP + Adweek + Benton + Phys.org):
// News Corp bought MySpace for $580 million in 2005, when it was the
// fifth most visited site online; peaked in 2008 with about 76 million
// US visitors a month; Facebook passed it in April 2008; News Corp sold
// it in June 2011 to Specific Media for $35 million, a 94% drop in
// six years ((580 - 35) / 580 = 94.0%).
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts),
// 2000s monitor hero, self-drawing timeline, $580M vs $35M bars.
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/rf-logo-square.png only (programmatic hero visuals).

const T = {
  intro: 0.5,
  s1: 8.679,
  s2: 8.143,
  s3: 6.179,
  s4: 8.964,
  s5: 6.05,
  end: 2.0,
  // Total: 0.5 + 8.679 + 8.143 + 6.179 + 8.964 + 6.05 + 2.0 = 40.52s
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

  const monitor = createRef<Node>();

  // act 2 count-up
  const count76 = createSignal(0);
  const count76Text = createComputed(() =>
    Math.round(count76()).toString(),
  );
  const peakLabel = createRef<Node>();

  // act 3 timeline beats
  const dot1 = createRef<Node>();
  const line1 = createRef<Line>();
  const dot2 = createRef<Node>();
  const line2 = createRef<Line>();
  const dot3 = createRef<Node>();

  // act 4 bars
  const bar580 = createRef<Rect>();
  const bar35 = createRef<Rect>();
  const badge94 = createRef<Node>();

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

  // ---------- act 1: 2000s monitor, bought for $580M ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        text={'BOUGHT FOR $580M'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={monitor} position={[0, -240]}>
        <Rect width={560} height={360} radius={24} fill={'#E5E7EB'} />
        <Rect width={560} height={56} radius={24} fill={GOLD} position={[0, -152]} />
        <Rect width={200} height={140} radius={16} fill={CRIMSON} position={[-140, 40]} />
        <Rect width={200} height={140} radius={16} fill={GOLD} position={[140, 40]} />
        <Rect width={60} height={90} fill={'#9CA3AF'} position={[0, 220]} />
        <Rect width={260} height={26} radius={13} fill={'#9CA3AF'} position={[0, 270]} />
      </Node>
      <Txt
        text={'2005'}
        fontSize={120}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, 180]}
      />
      <Txt
        text={'FIFTH MOST VISITED'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 310]}
      />
    </Node>,
  );

  // ---------- act 2: 76 million a month ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        text={'76 MILLION A MONTH'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={count76Text}
        fontSize={220}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, -340]}
      />
      <Txt
        text={'MILLION'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -160]}
      />
      <Node ref={peakLabel} opacity={0} scale={0.92}>
        <Txt
          text={'US VISITORS A MONTH, 2008'}
          fontSize={40}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 40]}
        />
        <Txt
          text={'FACEBOOK CATCHING UP'}
          fontSize={40}
          fontWeight={700}
          fontFamily={FONT}
          fill={CRIMSON}
          position={[0, 140]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: the timeline draws itself ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        text={'FACEBOOK PASSED IT'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={dot1} opacity={0} scale={0.92}>
        <Circle size={44} fill={GOLD} position={[-330, 120]} />
        <Txt
          text={'2005'}
          fontSize={46}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[-330, 40]}
        />
        <Txt
          text={'BOUGHT'}
          fontSize={40}
          fontWeight={700}
          fontFamily={FONT}
          fill={GOLD}
          position={[-330, 200]}
        />
      </Node>
      <Line
        ref={line1}
        points={[
          [-330, 120],
          [0, -100],
        ]}
        stroke={GOLD}
        lineWidth={12}
        opacity={0}
      />
      <Node ref={dot2} opacity={0} scale={0.92}>
        <Circle size={44} fill={GOLD} position={[0, -100]} />
        <Txt
          text={'2008'}
          fontSize={46}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -180]}
        />
        <Txt
          text={'PEAK 76M'}
          fontSize={40}
          fontWeight={700}
          fontFamily={FONT}
          fill={GOLD}
          position={[0, -20]}
        />
      </Node>
      <Line
        ref={line2}
        points={[
          [0, -100],
          [330, 180],
        ]}
        stroke={CRIMSON}
        lineWidth={12}
        opacity={0}
      />
      <Node ref={dot3} opacity={0} scale={0.92}>
        <Circle size={44} fill={CRIMSON} position={[330, 180]} />
        <Txt
          text={'2011'}
          fontSize={46}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[330, 100]}
        />
        <Txt
          text={'SOLD $35M'}
          fontSize={40}
          fontWeight={700}
          fontFamily={FONT}
          fill={CRIMSON}
          position={[330, 260]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: $580M vs $35M bars ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        text={'$580M VS $35M'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={'2005 · $580M'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[-220, -560]}
      />
      <Rect
        ref={bar580}
        width={260}
        height={640}
        radius={24}
        fill={GOLD}
        offset={[0, 1]}
        position={[-220, 420]}
        scale={[1, 0]}
      />
      <Txt
        text={'2011 · $35M'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={CRIMSON}
        position={[220, -560]}
      />
      <Rect
        ref={bar35}
        width={260}
        height={40}
        radius={20}
        fill={CRIMSON}
        offset={[0, 1]}
        position={[220, 420]}
        scale={[1, 0]}
      />
      <Node ref={badge94} opacity={0} scale={0.92}>
        <Txt
          text={'94% GONE'}
          fontSize={72}
          fontWeight={700}
          fontFamily={FONT}
          fill={CRIMSON}
          position={[0, 600]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 5: payoff ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        text={'SOLD FOR POCKET CHANGE'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -380]}
      />
      <Txt
        text={'BEING FIRST IS NOT ENOUGH'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, -260]}
      />
      <Txt
        text={'THE BIGGEST SITE, GONE'}
        fontSize={44}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -140]}
      />
    </Node>,
  );

  // ---------- end card ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      <Img src={LOGO} width={280} height={280} position={[0, -480]} />
      <Txt
        text={'RISE AND FALL'}
        fontSize={64}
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
        text={'NEXT: ENRON, BANKRUPT IN 16 MONTHS'}
        fontSize={34}
        fontWeight={600}
        fontFamily={FONT}
        fill={GOLD}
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
        text={'Fifth most visited site'}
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
    monitor().scale(1.05, T.s1, easeInOutSine),
    waitFor(T.s1),
  );

  // HARD CUT to act 2
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('Peaked in 2008');
  yield* all(
    count76(76, 4.5, easeOutCubic),
    waitFor(4.5),
  );
  yield* all(popIn(peakLabel), waitFor(3.343));

  // HARD CUT to act 3 (timeline draws itself)
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('Users left, never came back');
  yield* popIn(dot1);
  yield* waitFor(1.2);
  yield* line1().opacity(1, 0.4);
  yield* waitFor(1.0);
  yield* popIn(dot2);
  yield* waitFor(1.2);
  yield* line2().opacity(1, 0.4);
  yield* waitFor(0.8);
  yield* all(popIn(dot3), waitFor(1.579));

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('94% of the value, gone');
  yield* all(
    bar580().scale.y(1, 3.5, easeOutCubic),
    waitFor(3.5),
  );
  yield* all(
    bar35().scale.y(1, 2.0, easeOutCubic),
    waitFor(2.0),
  );
  yield* all(popIn(badge94), waitFor(2.964));

  // HARD CUT to act 5
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('Being first is not enough');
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
