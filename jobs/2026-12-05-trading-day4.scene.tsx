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

// Channel colours (from day4-trading-green-red script.md):
// dark background, green #22C55E, red #EF4444, cyan #22D3EE.
const BG1 = '#0B1220';
const BG2 = '#2B0A0A';
const BG3 = '#052E1B';
const BG4 = '#0B1220';
const GREEN = '#22C55E';
const RED = '#EF4444';
const CYAN = '#22D3EE';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#16233A';

// Trade Charts Explained Day 4 - Green Candle vs Red Candle, in 30 Seconds
// Narration: tts-casper (approved Trading voice; replaces MAI_03).
// TIMING: segment durations measured from the original MAI_03 wavs
// (opening 4.656, red 7.888, green 9.36, payoff 9.52).
// RE-MEASURE after re-narration with casper and adjust T before the
// fed-scene job is built. S = narration + 0.2s gap, except the last.
// Facts (verified 4 Dec 2026, Yahoo Finance BTC-USD daily + StatMuse
// + bitcoinbtcsats.com): 12 Mar 2020 red: open $7,914, close $4,971,
// -37.2%; 13 Mar 2020 green: open $5,018, close $5,564, low $4,107,
// +10.9% open to close. Rule: green = close above open, red = close
// below open; the low does not decide the colour.
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts).
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/trading-logo.png only (programmatic hero visuals).
// Compliance: education only, not financial advice, spoken at the end
// and on the payoff card. No buy/sell recommendation.

const T = {
  intro: 0.5,
  s1: 4.856,
  s2: 8.088,
  s3: 9.56,
  s4: 9.52,
  end: 2.0,
  // Total: 0.5 + 4.856 + 8.088 + 9.56 + 9.52 + 2.0 = 34.52s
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

  const candles = createRef<Node>();

  // act 2 beats
  const redOpen = createRef<Node>();
  const redClose = createRef<Node>();
  const redBadge = createRef<Node>();

  // act 3 beats
  const greenOpen = createRef<Node>();
  const greenClose = createRef<Node>();
  const greenLow = createRef<Node>();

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

  // ---------- act 1: two candles, one rule ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        text={'GREEN OR RED?'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={'ONE RULE'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={CYAN}
        position={[0, -600]}
      />
      <Node ref={candles} position={[0, -240]}>
        <Rect width={14} height={340} fill={GREEN} position={[-160, 0]} />
        <Rect width={90} height={200} radius={12} fill={GREEN} position={[-160, -40]} />
        <Rect width={14} height={340} fill={RED} position={[160, 0]} />
        <Rect width={90} height={200} radius={12} fill={RED} position={[160, 60]} />
      </Node>
      <Txt
        text={'BTC, DAILY, MAR 2020'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 180]}
      />
    </Node>,
  );

  // ---------- act 2: the red day ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        text={'OPENED $7,914'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={redOpen} opacity={0} scale={0.92}>
        <Rect width={14} height={200} fill={RED} position={[0, -380]} />
        <Rect width={120} height={180} radius={12} fill={RED} position={[0, -280]} />
        <Txt
          text={'12 MAR 2020'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -120]}
        />
      </Node>
      <Node ref={redClose} opacity={0} scale={0.92}>
        <Txt
          text={'CLOSED $4,971'}
          fontSize={72}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 60]}
        />
        <Line
          points={[
            [0, 200],
            [-50, 120],
            [50, 120],
          ]}
          closed={true}
          fill={RED}
          position={[0, 80]}
        />
      </Node>
      <Node ref={redBadge} opacity={0} scale={0.92}>
        <Rect width={420} height={130} radius={24} fill={RED} position={[0, 340]} />
        <Txt
          text={'RED'}
          fontSize={72}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 340]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: the green day ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        text={'OPENED $5,018'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={greenOpen} opacity={0} scale={0.92}>
        <Rect width={14} height={200} fill={GREEN} position={[0, -380]} />
        <Rect width={120} height={180} radius={12} fill={GREEN} position={[0, -280]} />
        <Txt
          text={'13 MAR 2020'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -120]}
        />
      </Node>
      <Node ref={greenClose} opacity={0} scale={0.92}>
        <Txt
          text={'CLOSED $5,564'}
          fontSize={72}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 60]}
        />
        <Line
          points={[
            [0, 40],
            [-50, 120],
            [50, 120],
          ]}
          closed={true}
          fill={GREEN}
          position={[0, 80]}
        />
      </Node>
      <Node ref={greenLow} opacity={0} scale={0.92}>
        <Txt
          text={'LOW $4,107, STILL GREEN'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[0, 300]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: payoff ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        text={'COLOUR IS THE CLOSE'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -380]}
      />
      <Txt
        text={'NOT THE LOW'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, -260]}
      />
      <Txt
        text={'BITCOIN, DAILY, 12-13 MAR 2020'}
        fontSize={36}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -120]}
      />
      <Txt
        text={'EDUCATION ONLY, NOT FINANCIAL ADVICE'}
        fontSize={30}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -40]}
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
        text={'One rule decides the colour'}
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
    candles().scale(1.05, T.s1, easeInOutSine),
    waitFor(T.s1),
  );

  // HARD CUT to act 2
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('Closed lower, so red');
  yield* popIn(redOpen);
  yield* waitFor(2.6);
  yield* popIn(redClose);
  yield* waitFor(2.6);
  yield* all(popIn(redBadge), waitFor(2.488));

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('Fell to $4,107, still green');
  yield* popIn(greenOpen);
  yield* waitFor(3.0);
  yield* popIn(greenClose);
  yield* waitFor(3.0);
  yield* all(popIn(greenLow), waitFor(3.06));

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('The close decides, not the low');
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
