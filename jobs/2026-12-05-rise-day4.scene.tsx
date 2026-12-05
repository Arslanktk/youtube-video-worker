import {
  Circle,
  Img,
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
const LOGO = '/img/rf-logo-square.png';

// Channel colours (from day4-rise-kodak script.md):
// navy #0B1220, gold #F59E0B, red #E63946.
const BG1 = '#0B1220';
const BG2 = '#1A120B';
const BG3 = '#2B0A0A';
const BG4 = '#1A0A0A';
const BG5 = '#0B1220';
const GOLD = '#F59E0B';
const RED = '#E63946';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#16233A';

// Rise and Fall Day 4 - Kodak Invented the Digital Camera, Lost $30 Billion
// Narration: tts-casper (approved Rise voice; replaces Piper ryan).
// TIMING: segment durations measured from the original Piper wavs
// (opening 6.165, peak 5.851, trap 6.049, fall 5.735, payoff 4.725).
// RE-MEASURE after re-narration with casper and adjust T before the
// fed-scene job is built. S = narration + 0.2s gap, except the last.
// Facts (verified 4 Dec 2026, Wikipedia + IEEE + MIT + Reuters):
// Steve Sasson built the first digital camera at Kodak, Dec 1975,
// 8 pounds, 0.01 megapixels; Kodak worth about $30 billion at its
// 1997 peak; sold 90% of US film; Chapter 11 on 19 Jan 2012 with
// $5.1bn assets against $6.75bn liabilities.
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts).
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/rf-logo-square.png only (programmatic hero visuals).

const T = {
  intro: 0.5,
  s1: 6.365,
  s2: 6.051,
  s3: 6.249,
  s4: 5.935,
  s5: 4.725,
  end: 2.0,
  // Total: 0.5 + 6.365 + 6.051 + 6.249 + 5.935 + 4.725 + 2.0 = 31.83s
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

  const camera = createRef<Node>();

  // act 2 stickers
  const sticker1997 = createRef<Node>();
  const sticker30b = createRef<Node>();
  const sticker90 = createRef<Node>();

  // act 3 beats
  const filmStrip = createRef<Node>();
  const rollLabel = createRef<Node>();
  const shelved = createRef<Node>();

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

  // ---------- act 1: the first digital camera ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        text={'FIRST DIGITAL CAMERA'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={camera} position={[0, -280]}>
        <Rect width={420} height={280} radius={36} fill={GOLD} />
        <Circle size={150} fill={BG1} />
        <Circle size={96} fill={GOLD} />
        <Rect width={90} height={44} radius={12} fill={WHITE} position={[130, -110]} />
      </Node>
      <Txt
        text={'1975'}
        fontSize={150}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 120]}
      />
      <Txt
        text={'8 POUNDS'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, 300]}
      />
    </Node>,
  );

  // ---------- act 2: the peak, three stickers ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        text={'WORTH $30 BILLION'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={sticker1997} opacity={0} scale={0.92}>
        <Txt
          text={'1997'}
          fontSize={130}
          fontWeight={700}
          fontFamily={FONT}
          fill={GOLD}
          position={[0, -380]}
        />
      </Node>
      <Node ref={sticker30b} opacity={0} scale={0.92}>
        <Txt
          text={'$30 BILLION'}
          fontSize={110}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -140]}
        />
      </Node>
      <Node ref={sticker90} opacity={0} scale={0.92}>
        <Txt
          text={'90% OF FILM'}
          fontSize={64}
          fontWeight={700}
          fontFamily={FONT}
          fill={GOLD}
          position={[0, 60]}
        />
        <Txt
          text={'IN AMERICA'}
          fontSize={44}
          fontWeight={600}
          fontFamily={FONT}
          fill={MUTED}
          position={[0, 150]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: film was the business ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        text={'FILM WAS THE BUSINESS'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={filmStrip} opacity={0} scale={0.92} position={[0, -300]}>
        <Rect width={900} height={170} radius={20} fill={'#1E293B'} />
        <Rect width={120} height={110} radius={12} fill={GOLD} position={[-300, 0]} />
        <Rect width={120} height={110} radius={12} fill={GOLD} opacity={0.6} position={[-100, 0]} />
        <Rect width={120} height={110} radius={12} fill={GOLD} opacity={0.3} position={[100, 0]} />
        <Rect width={120} height={110} radius={12} fill={'#334155'} position={[300, 0]} />
      </Node>
      <Node ref={rollLabel} opacity={0} scale={0.92}>
        <Txt
          text={'ONE LESS ROLL'}
          fontSize={64}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -40]}
        />
        <Txt
          text={'EVERY DIGITAL PHOTO'}
          fontSize={44}
          fontWeight={600}
          fontFamily={FONT}
          fill={MUTED}
          position={[0, 50]}
        />
      </Node>
      <Node ref={shelved} opacity={0} scale={0.92}>
        <Rect width={640} height={130} radius={24} fill={RED} position={[0, 280]} />
        <Txt
          text={'SHELVED IT'}
          fontSize={64}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 280]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: bankruptcy ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        text={'BANKRUPT, JAN 2012'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={'$6.75 BILLION'}
        fontSize={110}
        fontWeight={700}
        fontFamily={FONT}
        fill={RED}
        position={[0, -380]}
      />
      <Txt
        text={'IN DEBTS'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -220]}
      />
      <Txt
        text={'JANUARY 2012'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 20]}
      />
    </Node>,
  );

  // ---------- act 5: payoff ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        text={'INVENTED THE FUTURE'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -380]}
      />
      <Txt
        text={'REFUSED TO SELL IT'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={RED}
        position={[0, -260]}
      />
      <Txt
        text={'THE CAMERA SURVIVED'}
        fontSize={44}
        fontWeight={600}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, -120]}
      />
      <Txt
        text={'THE COMPANY DID NOT'}
        fontSize={44}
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
        text={'Kodak invented it in 1975'}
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
    camera().scale(1.06, T.s1, easeInOutSine),
    waitFor(T.s1),
  );

  // HARD CUT to act 2
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('90% of film in America');
  yield* popIn(sticker1997);
  yield* waitFor(1.9);
  yield* popIn(sticker30b);
  yield* waitFor(1.9);
  yield* all(popIn(sticker90), waitFor(1.851));

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('Shelved its own invention');
  yield* popIn(filmStrip);
  yield* waitFor(2.0);
  yield* popIn(rollLabel);
  yield* waitFor(2.0);
  yield* all(popIn(shelved), waitFor(1.849));

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('$6.75 billion in debts');
  yield* all(
    act4().scale(1.03, T.s4, easeInOutSine),
    waitFor(T.s4),
  );

  // HARD CUT to act 5
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('The company did not');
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
