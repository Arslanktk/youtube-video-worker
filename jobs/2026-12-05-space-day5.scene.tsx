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

// Channel colours (from day5-space-earth-walk script.md):
// dark blue background #0B1E33, sky blue #38BDF8 accents,
// green #22C55E walking accents.
const BG1 = '#0B1E33';
const BG2 = '#0B2E4D';
const BG3 = '#052E2B';
const BG4 = '#12263A';
const BG5 = '#0B1E33';
const SKY = '#38BDF8';
const GREEN = '#22C55E';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#12263A';

// Space and Maths Day 5 - Walk 40,075 km and You Circle the Earth
// Narration: Kokoro am_adam, speed 1.0 (switched from am_fenrir 5 Dec 2026:
// the user judged the fenrir render average and asked for a better voice).
// TIMING: segment durations MEASURED from the am_adam wavs (5 Dec 2026):
// s1 8.17, s2 9.54, s3 9.49, s4 7.32, s5 7.17 (raw narration).
// S = narration + 0.2s gap, except the last.
// Facts (verified 4 Dec 2026, Wikipedia + Bhanzu + calculation):
// equatorial circumference 40,075 km = 2 x pi x 6,378.137 km;
// at 5 km/h that is 8,015 hours = 333.96 days, stated as 334 days.
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts),
// beats change the frame every ~3s inside the long scenes.
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/logo-space-maths.png only (programmatic hero visuals).

const T = {
  intro: 0.5,
  s1: 8.37,
  s2: 9.74,
  s3: 9.69,
  s4: 7.52,
  s5: 7.17,
  end: 2.0,
  // Total: 0.5 + 8.37 + 9.74 + 9.69 + 7.52 + 7.17 + 2.0 = 44.99s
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

  const earth1 = createRef<Node>();
  const headline1 = createRef<Txt>();
  const earthGlow = createRef<Circle>();
  const bigNum = createRef<Txt>();

  // act 2 beats
  const headline2 = createRef<Txt>();
  const mathCircle = createRef<Node>();
  const mathFormula = createRef<Node>();
  const mathResult = createRef<Node>();
  const result2 = createRef<Txt>();

  // act 3 beats
  const headline3 = createRef<Txt>();
  const divLine = createRef<Node>();
  const hoursLine = createRef<Node>();
  const daysCount = createRef<Node>();
  const count334 = createSignal(0);
  const count334Text = createComputed(() =>
    Math.round(count334()).toString(),
  );
  const countNum = createRef<Txt>();

  // act 4 beats
  const headline4 = createRef<Txt>();
  const needBoats = createRef<Node>();
  const needSleep = createRef<Node>();
  const needFood = createRef<Node>();
  const answer4 = createRef<Txt>();

  // act 5 payoff
  const line5a = createRef<Txt>();
  const line5b = createRef<Txt>();
  const line5c = createRef<Txt>();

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

  // ---------- act 1: Earth + the big number ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        ref={headline1}
        text={'WALK AROUND THE EARTH'}
        fontSize={56}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Node ref={earth1} position={[0, -260]}>
        <Circle size={720} fill={'transparent'} stroke={SKY} lineWidth={6} opacity={0.5} />
        <Circle ref={earthGlow} size={520} fill={SKY} opacity={0.25} />
        <Circle size={380} fill={'#0EA5E9'} />
        <Circle size={120} fill={GREEN} position={[-90, -60]} />
        <Circle size={80} fill={GREEN} position={[100, 80]} />
      </Node>
      <Txt
        ref={bigNum}
        text={'40,075'}
        fontSize={170}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 180]}
      />
      <Txt
        text={'KILOMETRES'}
        fontSize={54}
        fontWeight={600}
        fontFamily={FONT}
        fill={SKY}
        position={[0, 330]}
      />
    </Node>,
  );

  // ---------- act 2: the maths is one circle ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        ref={headline2}
        text={'ONE CIRCLE'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Node ref={mathCircle} opacity={0} scale={0.92} position={[0, -300]}>
        <Circle size={420} fill={'transparent'} stroke={SKY} lineWidth={10} />
        <Circle size={36} fill={GREEN} position={[210, 0]} />
        <Txt
          text={'r = 6,378 km'}
          fontSize={44}
          fontWeight={600}
          fontFamily={FONT}
          fill={GREEN}
          position={[0, 300]}
        />
      </Node>
      <Node ref={mathFormula} opacity={0} scale={0.92}>
        <Txt
          text={'2 × π × 6,378'}
          fontSize={100}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 120]}
        />
      </Node>
      <Node ref={mathResult} opacity={0} scale={0.92}>
        <Txt
          ref={result2}
          text={'= 40,075 KM'}
          fontSize={110}
          fontWeight={700}
          fontFamily={FONT}
          fill={SKY}
          position={[0, 300]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: divide by 5, count the days ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        ref={headline3}
        text={'334 DAYS ON FOOT'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Node ref={divLine} opacity={0} scale={0.92}>
        <Txt
          text={'40,075 ÷ 5'}
          fontSize={110}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -380]}
        />
      </Node>
      <Node ref={hoursLine} opacity={0} scale={0.92}>
        <Txt
          text={'= 8,015 HOURS'}
          fontSize={96}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[0, -180]}
        />
      </Node>
      <Node ref={daysCount} opacity={0} scale={0.92}>
        <Txt
          ref={countNum}
          text={count334Text}
          fontSize={220}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 180]}
        />
        <Txt
          text={'DAYS, NO STOPPING'}
          fontSize={48}
          fontWeight={600}
          fontFamily={FONT}
          fill={SKY}
          position={[0, 380]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: real life needs more ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        ref={headline4}
        text={'NOT A TRAVEL PLAN'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -660]}
        opacity={0}
      />
      <Node ref={needBoats} opacity={0} scale={0.92}>
        <Circle size={200} fill={SKY} opacity={0.25} position={[-280, -260]} />
        <Txt
          text={'BOATS'}
          fontSize={56}
          fontWeight={700}
          fontFamily={FONT}
          fill={SKY}
          position={[-280, -260]}
        />
      </Node>
      <Node ref={needSleep} opacity={0} scale={0.92}>
        <Circle size={200} fill={GREEN} opacity={0.25} position={[280, -260]} />
        <Txt
          text={'SLEEP'}
          fontSize={56}
          fontWeight={700}
          fontFamily={FONT}
          fill={GREEN}
          position={[280, -260]}
        />
      </Node>
      <Node ref={needFood} opacity={0} scale={0.92}>
        <Circle size={200} fill={SKY} opacity={0.25} position={[0, 80]} />
        <Txt
          text={'FOOD'}
          fontSize={56}
          fontWeight={700}
          fontFamily={FONT}
          fill={SKY}
          position={[0, 80]}
        />
      </Node>
      <Txt
        ref={answer4}
        text={'A MATHS ANSWER'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 380]}
        opacity={0}
      />
    </Node>,
  );

  // ---------- act 5: payoff ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        ref={line5a}
        text={'40,075 KM AROUND'}
        fontSize={96}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -350]}
        opacity={0}
      />
      <Txt
        ref={line5b}
        text={'334 DAYS'}
        fontSize={110}
        fontWeight={700}
        fontFamily={FONT}
        fill={GREEN}
        position={[0, -170]}
        opacity={0}
      />
      <Txt
        ref={line5c}
        text={'ONE STEADY WALK'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={SKY}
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
        text={'NEXT: YOU NEED 11.2 KM/S TO ESCAPE'}
        fontSize={34}
        fontWeight={600}
        fontFamily={FONT}
        fill={SKY}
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
        text={'Walk 40,075 km, circle Earth'}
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
    earth1().scale(1.06, T.s1, easeInOutSine),
    sequence(
      0.5,
      earthGlow().opacity(0.45, 1.5, easeInOutSine),
      earthGlow().opacity(0.25, 1.5, easeInOutSine),
    ),
    sequence(
      1.0,
      bigNum().scale(1.05, 0.5, easeOutCubic),
      bigNum().scale(1, 0.5, easeOutCubic),
    ),
    waitFor(T.s1),
  );

  // HARD CUT to act 2
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('2 times pi times 6,378 km');
  yield* all(
    headline2().opacity(1, 0.5, easeOutCubic),
    headline2().position.y(-700, 0.5, easeOutCubic),
    popIn(mathCircle),
    waitFor(2.9),
  );
  yield* popIn(mathFormula);
  yield* waitFor(2.9);
  yield* all(
    popIn(mathResult),
    sequence(
      0.5,
      result2().scale(1.08, 0.4, easeOutCubic),
      result2().scale(1, 0.4, easeOutCubic),
    ),
    waitFor(3.64),
  );

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('8,015 hours, no stopping');
  yield* all(
    headline3().opacity(1, 0.5, easeOutCubic),
    headline3().position.y(-700, 0.5, easeOutCubic),
    popIn(divLine),
    waitFor(2.8),
  );
  yield* popIn(hoursLine);
  yield* waitFor(2.8);
  yield* all(
    popIn(daysCount),
    count334(334, 3.2, easeOutCubic),
    sequence(
      3.2,
      countNum().scale(1.06, 0.3, easeOutCubic),
      countNum().scale(1, 0.3, easeOutCubic),
    ),
    waitFor(3.49),
  );

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('Boats, sleep and food needed');
  yield* all(
    headline4().opacity(1, 0.5, easeOutCubic),
    headline4().position.y(-700, 0.5, easeOutCubic),
    popIn(needBoats),
    waitFor(2.2),
  );
  yield* popIn(needSleep);
  yield* waitFor(2.2);
  yield* all(
    popIn(needFood),
    answer4().opacity(1, 0.4, easeOutCubic),
    waitFor(2.82),
  );

  // HARD CUT to act 5: the three payoff lines stagger in
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('One steady walk, 334 days');
  yield* all(
    sequence(
      0.1,
      all(
        line5a().opacity(1, 0.4, easeOutCubic),
        line5a().position.y(-380, 0.4, easeOutCubic),
      ),
      all(
        line5b().opacity(1, 0.4, easeOutCubic),
        line5b().position.y(-200, 0.4, easeOutCubic),
      ),
      all(
        line5c().opacity(1, 0.4, easeOutCubic),
        line5c().position.y(-60, 0.4, easeOutCubic),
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
