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
const LOGO = '/img/trading-logo.png';

// Channel colours (from day6-trading-one-percent script.md):
// dark background, green #22C55E, red #EF4444, cyan #22D3EE.
const BG1 = '#0B1220';
const BG2 = '#052E1B';
const BG3 = '#2B0A0A';
const BG4 = '#0B1220';
const GREEN = '#22C55E';
const RED = '#EF4444';
const CYAN = '#22D3EE';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#16233A';

// Trade Charts Explained Day 6 - The 1% Rule, in 30 Seconds
// Narration: tts-casper (approved Trading voice; already casper).
// TIMING: segment durations MEASURED from the casper wavs in
// day6-trading-one-percent/assets/narration/ (opening 7.354,
// risk 13.128, contrast 16.397, payoff 6.311). These are final;
// no re-measure needed unless the narration is regenerated.
// S = narration + 0.2s gap, except the last.
// Facts (verified 4 Dec 2026, arithmetic): $1,000 account, risk
// 1% per trade = $10; ten losses in a row = $100 lost, $900 left
// (90%). Risk 10% per trade = $100; ten losses: $1,000 x 0.9^10 =
// $348.68, about $349 left, about 65% gone. $1,000 is a hypothetical
// EXAMPLE, labelled as such. No profit claim, no recommendation.
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts).
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/trading-logo.png only (programmatic hero visuals).
// Compliance: education only, not financial advice, spoken at the end
// and on the payoff card. No buy/sell recommendation.

const T = {
  intro: 0.5,
  s1: 7.554,
  s2: 13.328,
  s3: 16.597,
  s4: 6.311,
  end: 2.0,
  // Total: 0.5 + 7.554 + 13.328 + 16.597 + 6.311 + 2.0 = 46.29s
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
  const endCard = createRef<Node>();

  // act 2 count-up
  const count90 = createSignal(0);
  const count90Text = createComputed(() =>
    Math.round(count90()).toString(),
  );
  const riskLabel = createRef<Node>();

  // act 3 bars
  const bar1 = createRef<Rect>();
  const bar2 = createRef<Rect>();
  const barLabels = createRef<Node>();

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

  // ---------- act 1: the rule ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        text={'RISK 1% ONLY'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={'$1,000 ACCOUNT'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -520]}
      />
      <Txt
        text={'$10 RISK'}
        fontSize={180}
        fontWeight={700}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, -260]}
      />
      <Txt
        text={'PER TRADE'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -80]}
      />
      <Txt
        text={'EXAMPLE'}
        fontSize={40}
        fontWeight={700}
        fontFamily={FONT}
        fill={CYAN}
        position={[0, 80]}
      />
    </Node>,
  );

  // ---------- act 2: ten losses, 90% left ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        text={'TEN TRADES GONE'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={count90Text}
        fontSize={220}
        fontWeight={700}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, -340]}
      />
      <Txt
        text={'% LEFT'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -160]}
      />
      <Node ref={riskLabel} opacity={0} scale={0.92}>
        <Txt
          text={'10 x $10 = $100 LOST'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 40]}
        />
        <Txt
          text={'SURVIVED'}
          fontSize={56}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[0, 160]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: the 10% contrast ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        text={'RISK 10% INSTEAD'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={barLabels} opacity={0} scale={0.92}>
        <Txt
          text={'1% RISK: $900 LEFT'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[-220, -420]}
        />
        <Txt
          text={'10% RISK: $349 LEFT'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={RED}
          position={[-220, -80]}
        />
        <Txt
          text={'THE MATH IS BRUTAL'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 220]}
        />
      </Node>
      <Rect
        ref={bar1}
        width={576}
        height={64}
        radius={16}
        fill={GREEN}
        offset={[-1, 0]}
        position={[-460, -330]}
        scale={[0, 1]}
      />
      <Rect
        ref={bar2}
        width={223}
        height={64}
        radius={16}
        fill={RED}
        offset={[-1, 0]}
        position={[-460, 10]}
        scale={[0, 1]}
      />
    </Node>,
  );

  // ---------- act 4: payoff ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        text={'1% KEEPS YOU IN'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -380]}
      />
      <Txt
        text={'$1,000 IS AN EXAMPLE'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -260]}
      />
      <Txt
        text={'EDUCATION ONLY, NOT FINANCIAL ADVICE'}
        fontSize={30}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -160]}
      />
    </Node>,
  );

  // ---------- end card ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      <Img src={LOGO} width={280} height={280} position={[0, -480]} />
      <Txt
        text={'TRADE CHARTS EXPLAINED'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -220]}
      />
      <Txt
        text={'Education only, not financial advice'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -120]}
      />
      <Txt
        text={'NEXT: WHAT IS A STOP LOSS, IN 30 SECONDS'}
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
        text={'Risk one percent, stay alive'}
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
  yield* swapCaption('Ten losses, still in the game');
  yield* all(
    count90(90, 5.0, easeOutCubic),
    waitFor(5.0),
  );
  yield* waitFor(4.0);
  yield* all(popIn(riskLabel), waitFor(3.928));

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('Same ten losses, different end');
  yield* all(
    bar1().scale.x(1, 2.5, easeOutCubic),
    waitFor(2.5),
  );
  yield* all(
    bar2().scale.x(1, 2.5, easeOutCubic),
    waitFor(2.5),
  );
  yield* all(popIn(barLabels), waitFor(3.0));
  yield* waitFor(8.197);

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('One percent keeps you in');
  yield* all(
    act4().scale(1.04, T.s4, easeInOutSine),
    waitFor(T.s4),
  );

  // end card (hard cut back to BG1)
  bg().fill(BG1);
  act4().opacity(0);
  endCard().opacity(1, 0.4);
  yield* all(
    panel().opacity(0, 0.2),
    caption().opacity(0, 0.2),
    waitFor(T.end),
  );
});
