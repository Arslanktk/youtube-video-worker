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
  sequence,
  waitFor,
} from '@motion-canvas/core';

const FONT = 'Poppins';
const LOGO = '/img/logo-space-maths.png';

// Channel colours (from day4-space-sun script.md):
// violet background #1B1440, gold #F59E0B Sun accents,
// violet #A78BFA maths accents, blue #38BDF8 check accents.
const BG1 = '#1B1440';
const BG2 = '#241B4D';
const BG3 = '#2E1065';
const BG4 = '#0B1E33';
const BG5 = '#1B1440';
const GOLD = '#F59E0B';
const VIOLET = '#A78BFA';
const BLUE = '#38BDF8';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#241B4D';

// Space and Maths Day 4 - 1,300,000 Earths Fit Inside the Sun
// Narration: Kokoro am_adam, speed 1.0 (switched from am_fenrir 5 Dec 2026:
// the user judged the fenrir render average and asked for a better voice).
// TIMING: segment durations MEASURED from the am_adam wavs (5 Dec 2026):
// s1 5.06, s2 13.55, s3 9.75, s4 12.29, s5 6.17 (raw narration).
// S = narration + 0.2s gap, except the last segment.
// Facts (verified 4 Dec 2026, NASA + BBC Sky at Night + calculation):
// Sun 1,392,700 km wide, Earth 12,742 km, ratio 109.3, stated as 109;
// 109 x 109 x 109 = about 1.3 million; volumes 1,412,000 trillion vs
// 1.083 trillion cubic km, same 1.3 million by volume.
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts),
// beats change the frame every ~3s inside the long scenes.
// TEXT FIT (smoke-test lesson): headlines are 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px (see sizes below).
// ASSETS: /img/logo-space-maths.png only (programmatic hero visuals).

const T = {
  intro: 0.5,
  s1: 5.26,
  s2: 13.75,
  s3: 9.95,
  s4: 12.49,
  s5: 6.17,
  end: 2.0,
  // Total: 0.5 + 5.26 + 13.75 + 9.95 + 12.49 + 6.17 + 2.0 = 50.12s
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

  const sun1 = createRef<Node>();
  const headline1 = createRef<Txt>();
  const sunGlow = createRef<Circle>();
  const bigNum = createRef<Txt>();

  // act 2 beats
  const headline2 = createRef<Txt>();
  const beatA = createRef<Node>();
  const beatB = createRef<Node>();
  const beatC = createRef<Node>();
  const beatD = createRef<Node>();
  const count109 = createSignal(0);
  const count109Text = createComputed(() =>
    Math.round(count109()).toString(),
  );
  const countNum = createRef<Txt>();

  // act 3 beats
  const headline3 = createRef<Txt>();
  const cube = createRef<Node>();
  const formula = createRef<Node>();
  const cubeResult = createRef<Node>();
  const result3 = createRef<Txt>();

  // act 4 beats
  const headline4 = createRef<Txt>();
  const sunBar = createRef<Rect>();
  const earthBar = createRef<Rect>();
  const volResult = createRef<Node>();
  const result4 = createRef<Txt>();

  // act 5 payoff
  const line5a = createRef<Txt>();
  const line5b = createRef<Txt>();
  const line5c = createRef<Txt>();
  const line5d = createRef<Txt>();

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

  // ---------- act 1: the Sun + the big number ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        ref={headline1}
        text={'FIT INSIDE THE SUN'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Node ref={sun1} position={[0, -260]}>
        <Circle ref={sunGlow} size={620} fill={GOLD} opacity={0.25} />
        <Circle size={460} fill={GOLD} opacity={0.55} />
        <Circle size={340} fill={'#FBBF24'} />
      </Node>
      <Txt
        ref={bigNum}
        text={'1,300,000'}
        fontSize={170}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 180]}
      />
      <Txt
        text={'EARTHS'}
        fontSize={54}
        fontWeight={600}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, 330]}
      />
    </Node>,
  );

  // ---------- act 2: width, four beats ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        ref={headline2}
        text={'109 EARTHS ACROSS'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Node ref={beatA} opacity={0} scale={0.92}>
        <Rect width={900} height={110} radius={55} fill={GOLD} position={[0, -420]} />
        <Txt
          text={'SUN  ·  1,392,700 KM'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={BG1}
          position={[0, -420]}
        />
      </Node>
      <Node ref={beatB} opacity={0} scale={0.92}>
        <Circle size={110} fill={BLUE} position={[-300, -180]} />
        <Txt
          text={'EARTH  ·  12,742 KM'}
          fontSize={44}
          fontWeight={700}
          fontFamily={FONT}
          fill={BLUE}
          position={[60, -180]}
        />
      </Node>
      <Node ref={beatC} opacity={0} scale={0.92}>
        <Txt
          text={'1,392,700 ÷ 12,742'}
          fontSize={64}
          fontWeight={700}
          fontFamily={FONT}
          fill={VIOLET}
          position={[0, 60]}
        />
      </Node>
      <Node ref={beatD} opacity={0} scale={0.92}>
        <Txt
          ref={countNum}
          text={count109Text}
          fontSize={200}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 320]}
        />
        <Txt
          text={'EARTHS ACROSS THE SUN'}
          fontSize={44}
          fontWeight={600}
          fontFamily={FONT}
          fill={GOLD}
          position={[0, 500]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: the cube ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        ref={headline3}
        text={'GROWS WITH THE CUBE'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Node ref={cube} opacity={0} scale={0.92} position={[0, -260]}>
        <Rect width={380} height={380} fill={VIOLET} opacity={0.9} />
        <Line
          points={[
            [-190, -190],
            [-90, -290],
            [290, -290],
            [190, -190],
          ]}
          closed={true}
          fill={'#C4B5FD'}
        />
        <Line
          points={[
            [190, -190],
            [290, -290],
            [290, 90],
            [190, 190],
          ]}
          closed={true}
          fill={'#7C3AED'}
        />
        <Txt
          text={'109'}
          fontSize={120}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
        />
      </Node>
      <Node ref={formula} opacity={0} scale={0.92}>
        <Txt
          text={'109 × 109 × 109'}
          fontSize={100}
          fontWeight={700}
          fontFamily={FONT}
          fill={GOLD}
          position={[0, 140]}
        />
      </Node>
      <Node ref={cubeResult} opacity={0} scale={0.92}>
        <Txt
          ref={result3}
          text={'= 1.3 MILLION'}
          fontSize={84}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 300]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: check it with the volumes ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        ref={headline4}
        text={'CHECK THE VOLUMES'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Txt
        text={'SUN'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={BLUE}
        position={[-220, -560]}
      />
      <Txt
        text={'1,412,000 TRILLION'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={WHITE}
        position={[-220, -500]}
      />
      <Rect
        ref={sunBar}
        width={280}
        height={620}
        radius={24}
        fill={BLUE}
        offset={[0, 1]}
        position={[-220, 420]}
        scale={[1, 0]}
      />
      <Txt
        text={'EARTH'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[220, -560]}
      />
      <Txt
        text={'1.083 TRILLION'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={WHITE}
        position={[220, -500]}
      />
      <Rect
        ref={earthBar}
        width={280}
        height={24}
        radius={12}
        fill={GOLD}
        offset={[0, 1]}
        position={[220, 420]}
        scale={[1, 0]}
      />
      <Node ref={volResult} opacity={0} scale={0.92}>
        <Txt
          ref={result4}
          text={'÷  =  1.3 MILLION'}
          fontSize={72}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 620]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 5: payoff ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        ref={line5a}
        text={'BY VOLUME'}
        fontSize={48}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, -530]}
        opacity={0}
      />
      <Txt
        ref={line5b}
        text={'1.3 MILLION TIMES'}
        fontSize={96}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -350]}
        opacity={0}
      />
      <Txt
        ref={line5c}
        text={'BIGGER'}
        fontSize={120}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -170]}
        opacity={0}
      />
      <Txt
        ref={line5d}
        text={'NOT 109 TIMES BIGGER'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -30]}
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
        text={'SPACE AND MATHS'}
        fontSize={64}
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
        text={'NEXT: THE MOON IS 1.3 SECONDS AWAY'}
        fontSize={34}
        fontWeight={600}
        fontFamily={FONT}
        fill={GOLD}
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
        text={'1.3 million Earths fit inside'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={WHITE}
        textAlign={'center'}
      />
    </Rect>,
  );

  // ---------- timeline (am_adam timing; internal beats sum to T.sN) ----------
  yield* all(
    logo().opacity(1, 0.4),
    panel().position.y(785, 0.5, easeOutCubic),
    panel().opacity(1, 0.4),
  );
  act1().opacity(1);
  yield* all(
    headline1().opacity(1, 0.5, easeOutCubic),
    headline1().position.y(-700, 0.5, easeOutCubic),
    sun1().scale(1.08, T.s1, easeInOutSine),
    sequence(
      0.5,
      sunGlow().opacity(0.45, 1.2, easeInOutSine),
      sunGlow().opacity(0.25, 1.2, easeInOutSine),
    ),
    sequence(
      1.0,
      bigNum().scale(1.05, 0.5, easeOutCubic),
      bigNum().scale(1, 0.5, easeOutCubic),
    ),
    waitFor(T.s1),
  );

  // HARD CUT to act 2 (four beats, one every ~3s)
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('The Sun is 109 times wider');
  yield* all(
    headline2().opacity(1, 0.5, easeOutCubic),
    headline2().position.y(-700, 0.5, easeOutCubic),
    popIn(beatA),
    waitFor(3.0),
  );
  yield* popIn(beatB);
  yield* waitFor(3.0);
  yield* popIn(beatC);
  yield* waitFor(3.0);
  yield* all(
    popIn(beatD),
    count109(109, 3.4, easeOutCubic),
    sequence(
      3.4,
      countNum().scale(1.06, 0.3, easeOutCubic),
      countNum().scale(1, 0.3, easeOutCubic),
    ),
    waitFor(4.15),
  );

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('109 times 109 times 109');
  yield* all(
    headline3().opacity(1, 0.5, easeOutCubic),
    headline3().position.y(-700, 0.5, easeOutCubic),
    popIn(cube),
    waitFor(3.0),
  );
  yield* popIn(formula);
  yield* waitFor(3.0);
  yield* all(
    popIn(cubeResult),
    sequence(
      0.5,
      result3().scale(1.08, 0.4, easeOutCubic),
      result3().scale(1, 0.4, easeOutCubic),
    ),
    waitFor(3.65),
  );

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('Divide them, 1.3 million again');
  yield* all(
    headline4().opacity(1, 0.5, easeOutCubic),
    headline4().position.y(-700, 0.5, easeOutCubic),
    sunBar().scale.y(1, 3.2, easeOutCubic),
    waitFor(3.2),
  );
  yield* all(
    earthBar().scale.y(1, 2.3, easeOutCubic),
    waitFor(2.3),
  );
  yield* all(
    popIn(volResult),
    sequence(
      0.5,
      result4().scale(1.08, 0.4, easeOutCubic),
      result4().scale(1, 0.4, easeOutCubic),
    ),
    waitFor(6.99),
  );

  // HARD CUT to act 5: the four payoff lines stagger in
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('1.3 million times bigger');
  yield* all(
    sequence(
      0.1,
      all(
        line5a().opacity(1, 0.4, easeOutCubic),
        line5a().position.y(-560, 0.4, easeOutCubic),
      ),
      all(
        line5b().opacity(1, 0.4, easeOutCubic),
        line5b().position.y(-380, 0.4, easeOutCubic),
      ),
      all(
        line5c().opacity(1, 0.4, easeOutCubic),
        line5c().position.y(-200, 0.4, easeOutCubic),
      ),
      all(
        line5d().opacity(1, 0.4, easeOutCubic),
        line5d().position.y(-60, 0.4, easeOutCubic),
      ),
    ),
    act5().scale(1.04, T.s5, easeInOutSine),
    waitFor(T.s5),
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
