import {
  Img,
  Line,
  Node,
  Rect,
  Txt,
  makeScene2D,
} from '@motion-canvas/2d';
import {
  all,
  createRef,
  easeInOutSine,
  easeOutCubic,
  waitFor,
} from '@motion-canvas/core';

const FONT = 'Poppins';
const LOGO = '/img/trading-logo.png';

// Channel colours (from day5-trading-daily-close script.md):
// dark background, green #22C55E, red #EF4444, cyan #22D3EE.
const BG1 = '#0B1220';
const BG2 = '#2B0A0A';
const BG3 = '#0B2E33';
const BG4 = '#0B1220';
const GREEN = '#22C55E';
const RED = '#EF4444';
const CYAN = '#22D3EE';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#16233A';

// Trade Charts Explained Day 5 - Why Traders Watch the Daily Close, in 30 Seconds
// Narration: tts-casper (approved Trading voice; replaces MAI_03).
// TIMING: segment durations measured from the original MAI_03 wavs
// (opening 8.848, close 9.104, why 7.952, payoff 6.0).
// RE-MEASURE after re-narration with casper and adjust T before the
// fed-scene job is built. S = narration + 0.2s gap, except the last.
// Facts (verified 4 Dec 2026, Yahoo Finance BTC-USD daily + StatMuse
// + bitcoinbtcsats.com): 12 Mar 2020: open $7,914, high $7,929,
// low $4,860, close $4,971, fall -37.2%. Close above the low:
// $4,971 - $4,860 = $111 (rounded figures). No claim that the close
// sets the next day's open (13 Mar opened at $5,018, not $4,971).
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts).
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/trading-logo.png only (programmatic hero visuals).
// Compliance: education only, not financial advice, spoken at the end
// and on the payoff card. No buy/sell recommendation.

const T = {
  intro: 0.5,
  s1: 9.048,
  s2: 9.304,
  s3: 8.152,
  s4: 6.0,
  end: 2.0,
  // Total: 0.5 + 9.048 + 9.304 + 8.152 + 6.0 + 2.0 = 35.0s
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

  const wickCandle = createRef<Node>();

  // act 2 beats
  const lowBeat = createRef<Node>();
  const closeBeat = createRef<Node>();
  const aboveBeat = createRef<Node>();

  // act 3 beats
  const why1 = createRef<Node>();
  const why2 = createRef<Node>();
  const why3 = createRef<Node>();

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

  // ---------- act 1: the long wick is not the story ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        text={'NOT THE LOW'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={wickCandle} position={[0, -240]}>
        <Rect width={16} height={120} fill={RED} position={[0, -260]} />
        <Rect width={130} height={200} radius={12} fill={RED} position={[0, -120]} />
        <Rect width={16} height={340} fill={RED} position={[0, 160]} />
        <Txt
          text={'LOW'}
          fontSize={48}
          fontWeight={700}
          fontFamily={FONT}
          fill={RED}
          position={[140, 300]}
        />
        <Txt
          text={'CLOSE'}
          fontSize={48}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[150, -120]}
        />
      </Node>
      <Txt
        text={'THE CLOSING PRICE DECIDES'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={CYAN}
        position={[0, 340]}
      />
    </Node>,
  );

  // ---------- act 2: low, close, $111 above ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        text={'LOW $4,860'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Line
        points={[
          [-360, -420],
          [0, 120],
          [360, -180],
        ]}
        stroke={RED}
        lineWidth={10}
      />
      <Node ref={lowBeat} opacity={0} scale={0.92}>
        <Txt
          text={'LOW $4,860'}
          fontSize={72}
          fontWeight={700}
          fontFamily={FONT}
          fill={RED}
          position={[0, -380]}
        />
      </Node>
      <Node ref={closeBeat} opacity={0} scale={0.92}>
        <Txt
          text={'CLOSE $4,971'}
          fontSize={72}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[0, -140]}
        />
      </Node>
      <Node ref={aboveBeat} opacity={0} scale={0.92}>
        <Rect width={640} height={130} radius={24} fill={GREEN} position={[0, 140]} />
        <Txt
          text={'$111 ABOVE THE LOW'}
          fontSize={56}
          fontWeight={700}
          fontFamily={FONT}
          fill={BG1}
          position={[0, 140]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: why the close is the finish ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        text={'CHARTS RECORD THE CLOSE'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={why1} opacity={0} scale={0.92}>
        <Txt
          text={'CHARTS RECORD THE CLOSE'}
          fontSize={48}
          fontWeight={700}
          fontFamily={FONT}
          fill={CYAN}
          position={[0, -360]}
        />
      </Node>
      <Node ref={why2} opacity={0} scale={0.92}>
        <Txt
          text={'JUDGED BY THE CLOSE'}
          fontSize={48}
          fontWeight={700}
          fontFamily={FONT}
          fill={CYAN}
          position={[0, -180]}
        />
      </Node>
      <Node ref={why3} opacity={0} scale={0.92}>
        <Txt
          text={'THE CLOSE IS THE FINISH'}
          fontSize={48}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[0, 0]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: payoff ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        text={'WATCH THE CLOSE'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -380]}
      />
      <Txt
        text={'BITCOIN, DAILY, 12 MAR 2020'}
        fontSize={36}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -240]}
      />
      <Txt
        text={'EDUCATION ONLY, NOT FINANCIAL ADVICE'}
        fontSize={30}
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
        text={'NEXT: THE 1% RULE, IN 30 SECONDS'}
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
        text={'The closing price is the story'}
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
    wickCandle().scale(1.05, T.s1, easeInOutSine),
    waitFor(T.s1),
  );

  // HARD CUT to act 2
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('$111 above the low');
  yield* popIn(lowBeat);
  yield* waitFor(2.8);
  yield* popIn(closeBeat);
  yield* waitFor(2.8);
  yield* all(popIn(aboveBeat), waitFor(3.304));

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('The close is the finish');
  yield* popIn(why1);
  yield* waitFor(2.6);
  yield* popIn(why2);
  yield* waitFor(2.6);
  yield* all(popIn(why3), waitFor(2.552));

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('Where the day really ended');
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
