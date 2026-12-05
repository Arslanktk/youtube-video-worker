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
  createRef,
  easeInCubic,
  easeInOutSine,
  easeOutCubic,
  waitFor,
} from '@motion-canvas/core';

const FONT = 'Poppins';
const LOGO = '/img/logo-space-maths.png';
const HERO = '/img/space-day6-hero.jpg';

// Channel colours (from day6-space-escape script.md):
// deep indigo #1B1440, violet #7C3AED, cyan #22D3EE, gold #F59E0B.
const BG1 = '#1B1440';
const BG2 = '#1B1440';
const BG3 = '#0B1E33';
const BG4 = '#2E1065';
const BG5 = '#0B2E4D';
const BG6 = '#241B4D';
const BG7 = '#1B1440';
const VIOLET = '#7C3AED';
const CYAN = '#22D3EE';
const GOLD = '#F59E0B';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const PANEL = '#241B4D';

// Space and Maths Day 6 - You Need 11.2 km/s to Escape Earth Forever
// Narration: Kokoro am_fenrir (approved voice; script already am_fenrir).
// TIMING: opening 6.47s and hero 5.567s measured from the am_fenrir wavs
// in day6-space-escape/build/voice/. The other five segments have no
// wavs yet; durations are ESTIMATED at 2.65 words/sec (the measured
// am_fenrir pace on this video: opening 17 words in 6.47s, hero 15 words
// in 5.567s). RE-MEASURE after narration and adjust T before the
// fed-scene job is built. S = narration + 0.2s gap, except the last.
// Facts (verified 5 Dec 2026, NASA + physicsfundamentals):
// Earth escape velocity 11.2 km/s (11.186); 11.2 x 3600 = 40,300 km/h;
// jet ~900 km/h, 40,300 / 900 = 44.8, stated as 45 times faster;
// Moon escape velocity 2.38 km/s.
// VISUAL-FIRST: one hero visual per scene, one headline OR one number
// per frame, every scene its own background colour (real hard cuts),
// hero image full-screen in scene 2, animated bars in scene 3.
// TEXT FIT (smoke-test lesson): headlines 4 words max, captions
// 34 chars max, big numbers sized so they fit 980px.
// ASSETS: /img/logo-space-maths.png + /img/space-day6-hero.jpg
// (copied from day6-space-escape/assets/hero.jpg, Nano Banana rocket,
// 1152x2048, no text). The worker copy of the hero is NOT in the
// worker render project yet; the job builder must copy it there.

const T = {
  intro: 0.5,
  s1: 6.67,
  s2: 5.767,
  s3: 8.5,
  s4: 7.4,
  s5: 5.9,
  s6: 6.6,
  s7: 4.5,
  end: 1.5,
  // Total: 0.5 + 6.67 + 5.767 + 8.5 + 7.4 + 5.9 + 6.6 + 4.5 + 1.5 = 47.34s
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
  const act6 = createRef<Node>();
  const act7 = createRef<Node>();
  const endCard = createRef<Node>();

  const rocket1 = createRef<Node>();
  const heroImg = createRef<Img>();
  const rocket5 = createRef<Node>();

  // act 3 bars (fill rects grow left to right)
  const barEarth = createRef<Rect>();
  const barMoon = createRef<Rect>();
  const barJet = createRef<Rect>();
  const badge45 = createRef<Node>();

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

  // ---------- act 1: rocket + the number ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        text={'TO LEAVE EARTH'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={rocket1} position={[0, -280]}>
        <Line
          points={[
            [0, -190],
            [70, 90],
            [-70, 90],
          ]}
          closed={true}
          fill={WHITE}
        />
        <Line
          points={[
            [-70, 40],
            [-130, 130],
            [-70, 90],
          ]}
          closed={true}
          fill={CYAN}
        />
        <Line
          points={[
            [70, 40],
            [130, 130],
            [70, 90],
          ]}
          closed={true}
          fill={CYAN}
        />
        <Circle size={56} fill={CYAN} position={[0, -60]} />
        <Circle size={70} fill={GOLD} position={[0, 150]} />
        <Circle size={40} fill={'#FBBF24'} position={[0, 150]} />
      </Node>
      <Txt
        text={'11.2'}
        fontSize={190}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 180]}
      />
      <Txt
        text={'KM/S'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, 340]}
      />
    </Node>,
  );

  // ---------- act 2: hero image, full screen, caption only ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Img ref={heroImg} src={HERO} width={1080} height={1920} />
      <Rect width={1080} height={1920} fill={BG2} opacity={0.12} />
    </Node>,
  );

  // ---------- act 3: three bars, 45 times faster ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        text={'45 TIMES FASTER'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Txt
        text={'EARTH  ·  11.2 KM/S'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[-360, -460]}
        offset={[-1, 0]}
      />
      <Rect width={900} height={80} radius={40} fill={WHITE} opacity={0.12} position={[0, -360]} />
      <Rect
        ref={barEarth}
        width={0}
        height={80}
        radius={40}
        fill={GOLD}
        position={[-450, -360]}
      />
      <Txt
        text={'MOON  ·  2.38 KM/S'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={VIOLET}
        position={[-360, -180]}
        offset={[-1, 0]}
      />
      <Rect width={900} height={80} radius={40} fill={WHITE} opacity={0.12} position={[0, -80]} />
      <Rect
        ref={barMoon}
        width={0}
        height={80}
        radius={40}
        fill={VIOLET}
        position={[-450, -80]}
      />
      <Txt
        text={'JET  ·  900 KM/H'}
        fontSize={44}
        fontWeight={700}
        fontFamily={FONT}
        fill={CYAN}
        position={[-360, 100]}
        offset={[-1, 0]}
      />
      <Rect width={900} height={80} radius={40} fill={WHITE} opacity={0.12} position={[0, 200]} />
      <Rect
        ref={barJet}
        width={0}
        height={80}
        radius={40}
        fill={CYAN}
        position={[-450, 200]}
      />
      <Node ref={badge45} opacity={0} scale={0.92}>
        <Txt
          text={'45×'}
          fontSize={140}
          fontWeight={700}
          fontFamily={FONT}
          fill={GOLD}
          position={[0, 460]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: it is about energy ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        text={'IT IS ABOUT ENERGY'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Line
        points={[
          [40, -260],
          [-70, 60],
          [0, 60],
          [-40, 300],
          [80, -40],
          [10, -40],
        ]}
        closed={true}
        fill={GOLD}
        position={[0, -220]}
      />
      <Txt
        text={'v = √(2GM/r)'}
        fontSize={96}
        fontWeight={700}
        fontFamily={FONT}
        fill={CYAN}
        position={[0, 220]}
      />
      <Txt
        text={'MOTION BEATS GRAVITY'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 360]}
      />
    </Node>,
  );

  // ---------- act 5: go slower, gravity wins ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        text={'GRAVITY ALWAYS WINS'}
        fontSize={60}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Node ref={rocket5} position={[0, -160]}>
        <Line
          points={[
            [0, -150],
            [56, 70],
            [-56, 70],
          ]}
          closed={true}
          fill={WHITE}
        />
        <Circle size={44} fill={CYAN} position={[0, -50]} />
      </Node>
      <Line
        points={[
          [0, 180],
          [-50, 100],
          [50, 100],
        ]}
        closed={true}
        fill={CYAN}
        position={[0, 220]}
      />
      <Txt
        text={'FALLS BACK'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={CYAN}
        position={[0, 480]}
      />
    </Node>,
  );

  // ---------- act 6: the Moon lets go easier ----------
  view.add(
    <Node ref={act6} opacity={0}>
      <Txt
        text={'THE MOON LETS GO'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -700]}
      />
      <Circle size={340} fill={'#CBD5E1'} position={[0, -320]} />
      <Circle size={70} fill={'#94A3B8'} position={[-70, -380]} />
      <Circle size={48} fill={'#94A3B8'} position={[60, -260]} />
      <Txt
        text={'2.38 KM/S'}
        fontSize={120}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 60]}
      />
      <Txt
        text={'EARTH NEEDS 11.2'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, 220]}
      />
    </Node>,
  );

  // ---------- act 7: payoff ----------
  view.add(
    <Node ref={act7} opacity={0}>
      <Txt
        text={'11.2 KM/S'}
        fontSize={150}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -380]}
      />
      <Txt
        text={'EARTH LETS GO'}
        fontSize={64}
        fontWeight={700}
        fontFamily={FONT}
        fill={GOLD}
        position={[0, -200]}
      />
      <Txt
        text={'THAT IS THE SPEED'}
        fontSize={48}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -60]}
      />
    </Node>,
  );

  // ---------- end card ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      <Img src={LOGO} width={280} height={280} position={[0, -480]} />
      <Txt
        text={'SPACE AND MATHS'}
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
        text={'NEXT: THE MOON IS 1.3 SECONDS AWAY'}
        fontSize={34}
        fontWeight={600}
        fontFamily={FONT}
        fill={CYAN}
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
        text={'11.2 km every second'}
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
    rocket1().scale(1.06, T.s1, easeInOutSine),
    waitFor(T.s1),
  );

  // HARD CUT to act 2 (hero image, slow zoom, caption only)
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('Faster and faster, away');
  yield* all(
    heroImg().scale(1.08, T.s2, easeInOutSine),
    waitFor(T.s2),
  );

  // HARD CUT to act 3 (bars grow one by one)
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('Jet flies at 900 km/h');
  yield* all(
    barEarth().width(840, 1.8, easeOutCubic),
    barEarth().position.x(-450 + 840 / 2, 1.8, easeOutCubic),
    waitFor(1.8),
  );
  yield* all(
    barMoon().width(178, 1.6, easeOutCubic),
    barMoon().position.x(-450 + 178 / 2, 1.6, easeOutCubic),
    waitFor(1.6),
  );
  yield* all(
    barJet().width(24, 1.2, easeOutCubic),
    barJet().position.x(-450 + 24 / 2, 1.2, easeOutCubic),
    waitFor(1.2),
  );
  yield* all(popIn(badge45), waitFor(3.5));

  // HARD CUT to act 4
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('Motion beats gravity');
  yield* all(
    act4().scale(1.04, T.s4, easeInOutSine),
    waitFor(T.s4),
  );

  // HARD CUT to act 5 (rocket rises, then falls back)
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('Slower? You fall back');
  yield* rocket5().position.y(-320, 2.6, easeOutCubic);
  yield* rocket5().position.y(60, 2.6, easeInCubic);
  yield* waitFor(0.7);

  // HARD CUT to act 6
  bg().fill(BG6);
  act5().opacity(0);
  act6().opacity(1);
  yield* swapCaption('Moon: only 2.38 km/s');
  yield* all(
    act6().scale(1.04, T.s6, easeInOutSine),
    waitFor(T.s6),
  );

  // HARD CUT to act 7
  bg().fill(BG7);
  act6().opacity(0);
  act7().opacity(1);
  yield* swapCaption('That is the speed');
  yield* all(
    act7().scale(1.04, T.s7, easeInOutSine),
    waitFor(T.s7),
  );

  // end card (hard cut back to BG1)
  bg().fill(BG1);
  act7().opacity(0);
  endCard().opacity(1, 0.4);
  yield* all(
    panel().opacity(0, 0.2),
    caption().opacity(0, 0.2),
    waitFor(T.end),
  );
});
