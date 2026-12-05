import {
  Circle,
  Img,
  Line,
  Node,
  Polygon,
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
  easeOutBack,
  easeOutCubic,
  sequence,
  waitFor,
} from '@motion-canvas/core';

const NAVY = '#0B1220';
const PANEL = '#16233A';
const TEAL = '#2DD4BF';
const PINK = '#E11D48';
const PINKLIGHT = '#FB7185';
const PITH = '#FFF1F2';
const AMBER = '#F59E0B';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const FONT = 'Poppins';

// Day 43 - Half A Grapefruit Before Meals Lost 1.6 Kilos In 12 Weeks
// Narration: Kokoro af_heart, speed 0.565, ~106 wpm, 68 words.
// Segment durations are measured from the generated wavs (see
// day43-frames/day43-narration-meta.json); TIMING below is filled in
// from those measurements before render.
// Facts (2 sources each, see day43 ready-to-render file):
// Fujioka et al., J Med Food 2006, 91 obese adults, 12 weeks;
// half a fresh grapefruit 3x/day before meals: -1.6 kg vs placebo -0.3 kg;
// mechanism unknown; later trials (Silver 2011, Dow 2012) found no
// extra loss; grapefruit interacts with some medicines (NHS / FDA).
//
// VISUAL-FIRST build (visual-improvement-plan-2026-12-04.md):
// every scene has its own background colour so the cut is a real hard
// cut (ffmpeg scene detection), one hero visual per scene, one headline
// OR one number per frame, counters/bars animate, camera push-in on
// every hero. No Nano Banana hero: subagents cannot run Gemini; the
// programmatic grapefruit half + animated charts are the hero visuals
// (Rule 5 allows a programmatic hero diagram filling >= 50% of frame).

const BG1 = '#0B1220'; // navy
const BG2 = '#052E2B'; // deep teal
const BG3 = '#3A0F1E'; // deep rose
const BG4 = '#2E1F05'; // deep amber
const BG5 = '#1B1030'; // deep slate purple

// Measured narration durations (seconds) - Kokoro af_heart speed 0.565.
// s1 5.67 (10w, 105.7 wpm), s2 9.88 (16w, 97.2 wpm), s3 8.38 (9w, 64.4 wpm),
// s4 8.68 (15w, 103.7 wpm), s5 10.28 (15w, 93.4 wpm). Total 42.89s, 65 words,
// 90.9 wpm overall (number-heavy lines run slower at this speed).
const T = {
  intro: 0.5,
  s1: 5.67,
  s2: 9.88,
  s3: 8.38,
  s4: 8.68,
  s5: 10.28,
  end: 1.0,
  // Total: 0.5+5.67+9.88+8.38+8.68+10.28 + 4 swaps x 0.20 + end 1.0 = 45.19s
  // (was 46.79s: 4 caption swaps at 0.45s each had been left out of the sum)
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

  const grapefruit = createRef<Node>();
  const counter91 = createRef<Txt>();
  const calendar = createRef<Node>();
  const barGrape = createRef<Rect>();
  const barPlac = createRef<Rect>();
  const valGrape = createRef<Txt>();
  const valPlac = createRef<Txt>();
  const dots4 = createRef<Node>();
  const dot2006 = createRef<Node>();
  const dotX1 = createRef<Node>();
  const dotX2 = createRef<Node>();
  const year2006 = createRef<Txt>();
  const year2011 = createRef<Txt>();
  const year2012 = createRef<Txt>();
  const warnTri = createRef<Node>();
  const bottle = createRef<Node>();
  const miniGrape = createRef<Node>();
  const headline1 = createRef<Txt>();
  const headline2 = createRef<Txt>();
  const headline3 = createRef<Txt>();
  const headline4 = createRef<Txt>();
  const headline5 = createRef<Txt>();
  const endLogo = createRef<Img>();
  const endBrand = createRef<Txt>();
  const endSite = createRef<Txt>();

  const weekBoxes: any[] = [];
  for (let i = 0; i < 12; i++) {
    weekBoxes.push(createRef<Rect>());
  }

  // Animated numbers WITHOUT tween(): tween() calls useThread() and throws
  // "The thread is not available in the current context" during the
  // editor's recalculate (day40/day32, which use only signal animations,
  // render fine; day41/day43/day44, which used tween(), all fail the
  // same way). Signal animations + computed text work in recalculate.
  const count91 = createSignal(0);
  const count91Text = createComputed(() => Math.round(count91()).toString());
  const grapeVal = createSignal(0);
  const grapeValText = createComputed(() => grapeVal().toFixed(1) + ' KG');
  const placVal = createSignal(0);
  const placValText = createComputed(() => placVal().toFixed(1) + ' KG');

  function* swapCaption(text: string) {
    yield* caption().opacity(0, 0.08);
    caption().text(text);
    yield* caption().opacity(1, 0.12);
  }

  // ---------- background (full screen, colour set per scene = hard cut) ----------
  view.add(<Rect ref={bg} width={1080} height={1920} fill={BG1} />);

  // ---------- act 1: grapefruit half hero ----------
  view.add(
    <Node ref={act1} opacity={0}>
      <Txt
        ref={headline1}
        text={'NOT A FAT BURNER'}
        fontSize={62}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -690]}
        opacity={0}
      />
      <Node ref={grapefruit} position={[0, -60]}>
        <Circle size={760} fill={PINK} />
        <Circle size={680} fill={PITH} />
        <Circle size={620} fill={PINKLIGHT} />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => (
          <Line
            points={[
              [0, 0],
              [300, 0],
            ]}
            rotation={a}
            stroke={PITH}
            lineWidth={10}
          />
        ))}
        <Circle size={70} fill={PITH} />
      </Node>
      <Txt
        text={'no food melts fat away'}
        fontSize={42}
        fontWeight={400}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 560]}
      />
    </Node>,
  );

  // ---------- act 2: 12-week calendar + 91 counter ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        ref={headline2}
        text={'ONE TRIAL'}
        fontSize={54}
        fontWeight={600}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, -750]}
        opacity={0}
      />
      <Txt
        ref={counter91}
        text={count91Text}
        fontSize={170}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -540]}
      />
      <Txt
        text={'ADULTS WITH OBESITY'}
        fontSize={44}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -380]}
      />
      <Node ref={calendar} position={[0, 180]}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          return (
            <Node position={[(col - 1.5) * 224, (row - 1) * 154]}>
              <Rect
                ref={weekBoxes[i]}
                width={200}
                height={130}
                radius={20}
                fill={'#0F3D38'}
              />
              <Txt
                text={`WEEK ${i + 1}`}
                fontSize={34}
                fontWeight={700}
                fontFamily={FONT}
                fill={MUTED}
              />
            </Node>
          );
        })}
      </Node>
      <Txt
        text={'THREE TIMES A DAY'}
        fontSize={44}
        fontWeight={600}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, 620]}
      />
    </Node>,
  );

  // ---------- act 3: animated bar chart ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        ref={headline3}
        text={'12 WEEKS LATER'}
        fontSize={54}
        fontWeight={600}
        fontFamily={FONT}
        fill={PINKLIGHT}
        position={[0, -750]}
        opacity={0}
      />
      <Txt
        text={'GRAPEFRUIT'}
        fontSize={46}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -480]}
      />
      <Rect width={900} height={96} radius={48} fill={WHITE} opacity={0.12} position={[0, -360]} />
      <Rect
        ref={barGrape}
        width={0}
        height={96}
        radius={48}
        fill={TEAL}
        position={[-450, -360]}
      />
      <Txt
        ref={valGrape}
        text={grapeValText}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, -200]}
      />
      <Txt
        text={'PLACEBO'}
        fontSize={46}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 40]}
      />
      <Rect width={900} height={96} radius={48} fill={WHITE} opacity={0.12} position={[0, 160]} />
      <Rect
        ref={barPlac}
        width={0}
        height={96}
        radius={48}
        fill={MUTED}
        position={[-450, 160]}
      />
      <Txt
        ref={valPlac}
        text={placValText}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 320]}
      />
      <Txt
        text={'same meals, same habits'}
        fontSize={42}
        fontWeight={400}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 520]}
      />
    </Node>,
  );

  // ---------- act 4: three study dots ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        ref={headline4}
        text={'A NUDGE ONLY'}
        fontSize={62}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -690]}
        opacity={0}
      />
      <Txt
        text={'EXTRA LOSS VS CONTROL'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, -480]}
      />
      <Node ref={dots4} position={[0, -140]}>
        <Node ref={dot2006} position={[-320, 0]} opacity={0} scale={0.92}>
          <Circle size={300} fill={TEAL} />
          <Txt text={'1.6'} fontSize={72} fontWeight={700} fontFamily={FONT} fill={WHITE} />
          <Txt text={'KG'} fontSize={40} fontWeight={700} fontFamily={FONT} fill={WHITE} position={[0, 80]} />
        </Node>
        <Node ref={dotX1} position={[0, 0]} opacity={0} scale={0.92}>
          <Circle size={220} fill={PANEL} stroke={MUTED} lineWidth={4} />
          <Txt text={'x'} fontSize={90} fontWeight={700} fontFamily={FONT} fill={MUTED} />
        </Node>
        <Node ref={dotX2} position={[320, 0]} opacity={0} scale={0.92}>
          <Circle size={220} fill={PANEL} stroke={MUTED} lineWidth={4} />
          <Txt text={'x'} fontSize={90} fontWeight={700} fontFamily={FONT} fill={MUTED} />
        </Node>
      </Node>
      <Txt ref={year2006} text={'2006'} fontSize={44} fontWeight={700} fontFamily={FONT} fill={WHITE} position={[-320, 140]} opacity={0} />
      <Txt ref={year2011} text={'2011'} fontSize={44} fontWeight={700} fontFamily={FONT} fill={MUTED} position={[0, 140]} opacity={0} />
      <Txt ref={year2012} text={'2012'} fontSize={44} fontWeight={700} fontFamily={FONT} fill={MUTED} position={[320, 140]} opacity={0} />
      <Txt
        text={'later trials found no extra loss'}
        fontSize={42}
        fontWeight={400}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 420]}
      />
    </Node>,
  );

  // ---------- act 5: pill bottle + warning ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        ref={headline5}
        text={'CHECK FIRST'}
        fontSize={62}
        fontWeight={700}
        fontFamily={FONT}
        fill={AMBER}
        position={[0, -690]}
        opacity={0}
      />
      <Node ref={bottle} position={[-400, -60]} opacity={0}>
        <Rect width={300} height={430} radius={36} fill={WHITE} />
        <Rect width={210} height={90} radius={18} fill={AMBER} position={[0, -250]} />
        <Rect width={120} height={34} radius={17} fill={TEAL} position={[0, -60]} />
        <Rect width={120} height={34} radius={17} fill={TEAL} position={[0, 20]} />
      </Node>
      <Node ref={miniGrape} position={[300, -60]}>
        <Circle size={360} fill={PINK} />
        <Circle size={300} fill={PINKLIGHT} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
          <Line
            points={[
              [0, 0],
              [130, 0],
            ]}
            rotation={a}
            stroke={PITH}
            lineWidth={8}
          />
        ))}
        <Circle size={40} fill={PITH} />
      </Node>
      <Node ref={warnTri} position={[300, 330]}>
        <Line
          points={[
            [0, -150],
            [140, 100],
            [-140, 100],
          ]}
          closed={true}
          fill={AMBER}
        />
        <Txt
          text={'!'}
          fontSize={110}
          fontWeight={700}
          fontFamily={FONT}
          fill={NAVY}
          position={[0, 20]}
        />
      </Node>
      <Txt
        text={'some medicines clash with grapefruit'}
        fontSize={42}
        fontWeight={400}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 620]}
      />
    </Node>,
  );

  // ---------- end card ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      <Img ref={endLogo} src={'/img/logo.png'} width={420} height={90} position={[0, -290]} opacity={0} />
      <Txt
        ref={endBrand}
        text={'WEIGHT INSIDER'}
        fontSize={72}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -130]}
        opacity={0}
      />
      <Txt
        ref={endSite}
        text={'weightinsider.com'}
        fontSize={60}
        fontWeight={600}
        fontFamily={FONT}
        fill={TEAL}
        position={[0, -30]}
        opacity={0}
      />
      <Txt
        text={'FOLLOW FOR THE NEXT NUMBER'}
        fontSize={40}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 40]}
      />
      <Txt
        text={'GENERAL INFORMATION, NOT MEDICAL ADVICE'}
        fontSize={30}
        fontWeight={600}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 140]}
      />
    </Node>,
  );

  // ---------- static chrome: logo + caption panel ----------
  view.add(
    <Img
      ref={logo}
      src={'/img/logo.png'}
      width={260}
      height={56}
      position={[-374, -896]}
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
        text={'Grapefruit does not burn fat.'}
        fontSize={52}
        fontWeight={600}
        fontFamily={FONT}
        fill={WHITE}
        textAlign={'center'}
      />
    </Rect>,
  );

  // ---------- timeline (durations UNCHANGED: af_heart narration) ----------
  yield* all(
    logo().opacity(1, 0.4),
    panel().position.y(785, 0.5, easeOutCubic),
    panel().opacity(1, 0.4),
  );
  act1().opacity(1);
  yield* all(
    headline1().opacity(1, 0.5, easeOutCubic),
    headline1().position.y(-720, 0.5, easeOutCubic),
    grapefruit().scale(1.08, T.s1, easeInOutSine),
    grapefruit().rotation(12, T.s1, easeInOutSine),
    waitFor(T.s1),
  );

  // HARD CUT to act 2
  bg().fill(BG2);
  act1().opacity(0);
  act2().opacity(1);
  yield* swapCaption('Half a grapefruit, before each meal.');
  yield* all(
    headline2().opacity(1, 0.5, easeOutCubic),
    headline2().position.y(-780, 0.5, easeOutCubic),
    count91(91, 3, easeOutCubic),
    sequence(
      0.55,
      ...weekBoxes.map(b =>
        all(b().fill(TEAL, 0.3), b().scale(1.1, 0.3, easeOutBack)),
      ),
    ),
    calendar().scale(1.04, T.s2, easeInOutSine),
    // pulse the 91 counter as it lands
    sequence(
      3.2,
      counter91().scale(1.08, 0.4, easeOutCubic),
      counter91().scale(1, 0.4, easeOutCubic),
    ),
    waitFor(T.s2),
  );

  // HARD CUT to act 3
  bg().fill(BG3);
  act2().opacity(0);
  act3().opacity(1);
  yield* swapCaption('1.3 kilos more than placebo.');
  yield* all(
    headline3().opacity(1, 0.5, easeOutCubic),
    headline3().position.y(-780, 0.5, easeOutCubic),
    sequence(
      0.4,
      all(
        barGrape().width(672, 2.6, easeOutCubic),
        barGrape().position.x(-450 + 672 / 2, 2.6, easeOutCubic),
        grapeVal(1.6, 2.6, easeOutCubic),
      ),
      all(
        barPlac().width(126, 2.0, easeOutCubic),
        barPlac().position.x(-450 + 126 / 2, 2.0, easeOutCubic),
        placVal(0.3, 2.0, easeOutCubic),
      ),
    ),
    // winner pulse: the grapefruit bar and value swell once the bars land
    sequence(
      5.4,
      valGrape().scale(1.1, 0.4, easeOutCubic),
      valGrape().scale(1, 0.4, easeOutCubic),
    ),
    sequence(
      5.4,
      barGrape().scale.y(1.15, 0.4, easeOutCubic),
      barGrape().scale.y(1, 0.4, easeOutCubic),
    ),
    // slow push-in keeps the frame moving during the bar hold
    act3().scale(1.04, T.s3, easeInOutSine),
    waitFor(T.s3),
  );

  // HARD CUT to act 4: the three study dots pop in one by one
  bg().fill(BG4);
  act3().opacity(0);
  act4().opacity(1);
  yield* swapCaption('Later trials did not repeat it.');
  yield* all(
    headline4().opacity(1, 0.5, easeOutCubic),
    headline4().position.y(-720, 0.5, easeOutCubic),
    sequence(
      0.4,
      all(
        dot2006().opacity(1, 0.3),
        dot2006().scale(1, 0.3, easeOutCubic),
        year2006().opacity(1, 0.3),
      ),
      all(
        dotX1().opacity(1, 0.3),
        dotX1().scale(1, 0.3, easeOutCubic),
        year2011().opacity(1, 0.3),
      ),
      all(
        dotX2().opacity(1, 0.3),
        dotX2().scale(1, 0.3, easeOutCubic),
        year2012().opacity(1, 0.3),
      ),
    ),
    dots4().scale(1.03, T.s4, easeInOutSine),
    waitFor(T.s4),
  );

  // HARD CUT to act 5: bottle slides in, mini grapefruit turns,
  // warning triangle pulses
  bg().fill(BG5);
  act4().opacity(0);
  act5().opacity(1);
  yield* swapCaption('Some medicines clash with grapefruit.');
  yield* all(
    headline5().opacity(1, 0.5, easeOutCubic),
    headline5().position.y(-720, 0.5, easeOutCubic),
    bottle().opacity(1, 0.4, easeOutCubic),
    bottle().position.x(-190, 0.6, easeOutCubic),
    miniGrape().rotation(20, T.s5, easeInOutSine),
    sequence(
      1.2,
      warnTri().scale(1.12, 1.2, easeInOutSine),
      warnTri().scale(1.0, 1.2, easeInOutSine),
    ),
    // slow push-in keeps the frame moving after the pulse ends
    act5().scale(1.04, T.s5, easeInOutSine),
    waitFor(T.s5),
  );

  // end card (hard cut back to navy): logo, brand and site stagger in
  bg().fill(BG1);
  act5().opacity(0);
  endCard().opacity(1, 0.4);
  yield* all(
    sequence(
      0.1,
      all(
        endLogo().opacity(1, 0.3, easeOutCubic),
        endLogo().position.y(-320, 0.3, easeOutCubic),
      ),
      all(
        endBrand().opacity(1, 0.3, easeOutCubic),
        endBrand().position.y(-160, 0.3, easeOutCubic),
      ),
      all(
        endSite().opacity(1, 0.3, easeOutCubic),
        endSite().position.y(-60, 0.3, easeOutCubic),
      ),
    ),
    waitFor(T.end),
  );
});
