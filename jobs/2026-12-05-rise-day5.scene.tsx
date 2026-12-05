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

// Channel colours (from day5-rise-yahoo script.md):
// deep violet #191233, purple #A78BFA, red #E63946.
const BG1 = '#191233';
const BG2 = '#241B4D';
const BG3 = '#0B1E33';
const BG4 = '#2B0A0A';
const BG5 = '#191233';
const PURPLE = '#A78BFA';
const RED = '#E63946';
const BLUE = '#38BDF8';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#241B4D';

// Rise and Fall Day 5 - Yahoo Said No to $44.6 Billion, Sold for $4.48 Billion
// Narration: tts-casper (approved Rise voice; replaces Piper ryan).
// TIMING: segment durations measured from the original Piper wavs
// (opening 6.699, offer 5.724, wait 5.306, fall 6.339, payoff 4.168).
// RE-MEASURE after re-narration with casper and adjust T before the
// fed-scene job is built. S = narration + 0.2s gap, except the last.
// Facts (verified 4 Dec 2026, Adweek + Computerworld + Network World
// + Wikipedia): Yahoo worth about $125 billion at its Jan 2000 peak;
// Microsoft offered $44.6 billion ($31 a share) 1 Feb 2008, board
// rejected it 11 Feb 2008 as too low; Yahoo held out for about $40 a
// share, Microsoft walked away 3 May 2008; Verizon bought the core
// business for $4.48 billion, deal closed 13 Jun 2017, about one
// tenth of the offer. "About $40 billion" cost is arithmetic:
// 44.6 minus 4.48 = 40.12.
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts).
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/rf-logo-square.png only (programmatic hero visuals).

const T = {
  intro: 0.5,
  s1: 6.899,
  s2: 5.924,
  s3: 5.506,
  s4: 6.539,
  s5: 4.168,
  end: 2.0,
  // Total: 0.5 + 6.899 + 5.924 + 5.506 + 6.539 + 4.168 + 2.0 = 31.54s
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

  // act 2 beats
  const offerLabel = createRef<Node>();
  const share31 = createRef<Node>();
  const tooLow = createRef<Node>();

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

  // ---------- act 1: Yahoo said no ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        text={'YAHOO SAID NO'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={'$44.6 BILLION'}
        fontSize={110}
        fontWeight={700}
        fontFamily={FONT}
        fill={PURPLE}
        position={[0, -380]}
      />
      <Txt
        text={'WORTH $125 BILLION'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -180]}
      />
      <Txt
        text={'IN 2000'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -80]}
      />
      <Circle size={220} fill={PURPLE} opacity={0.2} position={[0, 220]} />
      <Txt
        text={'?'}
        fontSize={150}
        fontWeight={700}
        fontFamily={FONT}
        fill={PURPLE}
        position={[0, 220]}
      />
    </Node>,
  );

  // ---------- act 2: the offer, too low ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        text={'MICROSOFT OFFERED'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={offerLabel} opacity={0} scale={0.92}>
        <Txt
          text={'FEB 2008  ·  $44.6 BILLION'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={PURPLE}
          position={[0, -380]}
        />
      </Node>
      <Node ref={share31} opacity={0} scale={0.92}>
        <Txt
          text={'$31 A SHARE'}
          fontSize={110}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -140]}
        />
      </Node>
      <Node ref={tooLow} opacity={0} scale={0.92}>
        <Rect width={520} height={130} radius={24} fill={RED} position={[0, 120]} />
        <Txt
          text={'TOO LOW'}
          fontSize={64}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 120]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: wanted $40, Microsoft walked away ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        text={'WANTED $40 A SHARE'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={'$40'}
        fontSize={170}
        fontWeight={700}
        fontFamily={FONT}
        fill={PURPLE}
        position={[0, -380]}
      />
      <Txt
        text={'A SHARE'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -200]}
      />
      <Txt
        text={'MICROSOFT WALKED AWAY'}
        fontSize={44}
        fontWeight={600}
        fontFamily={FONT}
        fill={RED}
        position={[0, 20]}
      />
      <Txt
        text={'MAY 2008'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 120]}
      />
    </Node>,
  );

  // ---------- act 4: sold for one tenth ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        text={'SOLD FOR $4.48B'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={'$4.48 BILLION'}
        fontSize={110}
        fontWeight={700}
        fontFamily={FONT}
        fill={RED}
        position={[0, -380]}
      />
      <Txt
        text={'JUNE 2017'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -220]}
      />
      <Rect width={620} height={130} radius={24} fill={PURPLE} position={[0, 40]} />
      <Txt
        text={'ONE TENTH'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={BG1}
        position={[0, 40]}
      />
      <Txt
        text={'OF THE 2008 OFFER'}
        fontSize={44}
        fontWeight={600}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 180]}
      />
    </Node>,
  );

  // ---------- act 5: payoff ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        text={'NEVER CAME BACK'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -380]}
      />
      <Txt
        text={'COST ABOUT $40 BILLION'}
        fontSize={48}
        fontWeight={700}
        fontFamily={FONT}
        fill={RED}
        position={[0, -260]}
      />
      <Txt
        text={'SAYING NO COST YAHOO'}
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
        text={'NEXT: MYSPACE, SOLD FOR $35 MILLION'}
        fontSize={34}
        fontWeight={600}
        fontFamily={FONT}
        fill={PURPLE}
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
        text={'Worth $125 billion in 2000'}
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
  yield* swapCaption('Board said: too low');
  yield* popIn(offerLabel);
  yield* waitFor(1.9);
  yield* popIn(share31);
  yield* waitFor(1.9);
  yield* all(popIn(tooLow), waitFor(1.624));

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('Microsoft walked away');
  yield* all(
    act3().scale(1.04, T.s3, easeInOutSine),
    waitFor(T.s3),
  );

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('One tenth of the offer');
  yield* all(
    act4().scale(1.04, T.s4, easeInOutSine),
    waitFor(T.s4),
  );

  // HARD CUT to act 5
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('Saying no cost $40 billion');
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
