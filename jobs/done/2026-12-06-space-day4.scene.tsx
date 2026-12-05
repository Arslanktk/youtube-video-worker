// Space and Maths Day 4 — real scene for the video worker.
//
// Visual-first, in the house Motion Canvas style (day10.tsx):
// a real NASA Sun photo, animated Earth scale graphics, one
// headline per frame, a new visual element every 2-3 seconds.
//
// The worker drops this file into the Motion Canvas project as
// render/src/scenes/worker-scene.tsx and renders it. Timing comes
// from JOB: JOB.scenes[i].duration is the measured narration
// segment length + 0.2 s gap, so every act lasts exactly its
// narration. Captions and the end card also come from JOB
// (already text-fitted by build_scene.py: captions wrap to 2 lines
// max at one uniform size for the job).
//
// House rules: Layout rows carry `layout`; words fade + gentle
// settle (scale 0.92 to 1, easeOutCubic); act changes are hard
// cuts (instant opacity swap, so the whole change lands in one
// frame boundary); logo static top-left; banned words
// never appear anywhere in this file, not even in comments,
// because the worker scans the whole scene file.
//
// Timeline math (exact, so the scene never overruns the range
// build_scene.py writes): intro 0.5 s, then each act lasts its
// JOB duration (the 0.35 s act transition is absorbed inside the
// act), then the end card holds JOB.hold. Transition cost is
// deducted from the first beat of each act, and 0.05 s per
// in-act visual swap from the following beat.
import {
  Circle,
  Img,
  Layout,
  Node,
  Rect,
  Txt,
  makeScene2D,
} from '@motion-canvas/2d';
import {
  all,
  createRef,
  delay,
  easeInOutSine,
  easeOutBack,
  easeOutCubic,
  sequence,
  waitFor,
} from '@motion-canvas/core';
import {JOB} from '../job-data';

const FONT = 'Poppins';
const WHITE = '#FFFFFF';
const MUTED = '#94A3B8';
const BLUE = '#38BDF8';

const settle = (ref: any) =>
  all(ref().scale(1, 0.35, easeOutCubic), ref().opacity(1, 0.3));
const chipIn = (ref: any) =>
  all(ref().position.x(0, 0.5, easeOutBack), ref().opacity(1, 0.3));

export default makeScene2D(function* (view) {
  const bg = JOB.brand.background;
  const accent = JOB.brand.accent;
  const panel = JOB.brand.panel;
  view.fill(bg);

  const logo = createRef<Img>();
  const captionPanel = createRef<Rect>();
  const caption = createRef<Txt>();
  const endCard = createRef<Node>();
  const endTitle = createRef<Txt>();
  const endLine = createRef<Txt>();

  const act1 = createRef<Node>();
  const act2 = createRef<Node>();
  const act3 = createRef<Node>();
  const act4 = createRef<Node>();
  const act5 = createRef<Node>();

  const num1 = createRef<Txt>();
  const sub1 = createRef<Txt>();
  const photo1 = createRef<Rect>();
  const img1 = createRef<Img>();
  const dots1 = Array.from({length: 12}, () => createRef<Circle>());

  const head2 = createRef<Txt>();
  const photo2 = createRef<Rect>();
  const img2 = createRef<Img>();
  const dots2 = Array.from({length: 12}, () => createRef<Circle>());
  const chip2a = createRef<Node>();
  const chip2b = createRef<Node>();
  const chip2c = createRef<Node>();
  const bars2 = createRef<Node>();

  const head3 = createRef<Txt>();
  const sub3 = createRef<Txt>();
  const blocks3 = createRef<Node>();
  const cubed3 = createRef<Node>();

  const head4 = createRef<Txt>();
  const bars4 = createRef<Node>();
  const chip4a = createRef<Node>();
  const chip4b = createRef<Node>();
  const chip4c = createRef<Node>();
  const again4 = createRef<Node>();

  const sub5 = createRef<Txt>();
  const head5 = createRef<Txt>();
  const photo5 = createRef<Rect>();
  const img5 = createRef<Img>();
  const dots5 = Array.from({length: 32}, () => createRef<Circle>());
  const pills5 = createRef<Node>();

  const d = JOB.scenes.map((s: any) => s.duration);
  const wait = (v: number) => Math.max(0.2, v);

  function* swapCaption(text: string) {
    const show = text ? 1 : 0;
    yield* caption().opacity(0, 0.15);
    caption().text(text);
    yield* all(
      caption().opacity(show, 0.2),
      captionPanel().opacity(show ? 1 : 0, 0.2),
    );
  }

  function* cut(from: any, to: any) {
    yield* all(from().opacity(0, 0.01), to().opacity(1, 0.01));
  }

  // ---------- background decoration ----------
  view.add(
    <Circle size={760} fill={accent} opacity={0.06} position={[720, -820]} />,
  );
  view.add(
    <Circle size={820} fill={accent} opacity={0.05} position={[-720, 820]} />,
  );

  // ---------- act 1: opening ----------
  view.add(
    <Node ref={act1}>
      <Txt
        ref={num1}
        text={'1,300,000'}
        fontSize={190}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -520]}
        opacity={0}
        scale={0.92}
      />
      <Txt
        ref={sub1}
        text={'EARTHS FIT INSIDE THE SUN'}
        fontSize={46}
        fontWeight={600}
        fontFamily={FONT}
        fill={accent}
        position={[0, -360]}
        opacity={0}
        scale={0.92}
      />
      <Rect
        ref={photo1}
        width={980}
        height={640}
        radius={32}
        clip
        position={[0, 300]}
        opacity={0}
      >
        <Img
          ref={img1}
          src={'/img/sun-hero.jpg'}
          width={980}
          height={640}
        />
        {dots1.map((ref, k) => (
          <Circle
            key={k}
            ref={ref}
            size={44}
            fill={BLUE}
            position={[-440 + k * 80, 0]}
            opacity={0}
          />
        ))}
      </Rect>
    </Node>,
  );

  // ---------- act 2: width ----------
  view.add(
    <Node ref={act2} opacity={0}>
      <Txt
        ref={head2}
        text={'109 EARTHS ACROSS'}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -560]}
        opacity={0}
        scale={0.92}
      />
      <Rect
        ref={photo2}
        width={980}
        height={640}
        radius={32}
        clip
        position={[0, -150]}
        opacity={0}
      >
        <Img
          ref={img2}
          src={'/img/sun-hero.jpg'}
          width={980}
          height={640}
        />
        {dots2.map((ref, k) => (
          <Circle
            key={k}
            ref={ref}
            size={44}
            fill={BLUE}
            position={[-440 + k * 80, 0]}
            opacity={0}
          />
        ))}
      </Rect>
      <Node ref={chip2a} position={[-1100, 180]} opacity={0}>
        <Rect width={980} height={76} radius={38} fill={panel} />
        <Circle size={18} fill={accent} position={[-440, 0]} />
        <Txt
          text={'1,392,700 km — Sun wide'}
          fontSize={46}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
        />
      </Node>
      <Node ref={chip2b} position={[-1100, 280]} opacity={0}>
        <Rect width={980} height={76} radius={38} fill={panel} />
        <Circle size={18} fill={accent} position={[-440, 0]} />
        <Txt
          text={'12,742 km — Earth wide'}
          fontSize={46}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
        />
      </Node>
      <Node ref={chip2c} position={[-1100, 380]} opacity={0}>
        <Rect width={980} height={76} radius={38} fill={panel} />
        <Circle size={18} fill={accent} position={[-440, 0]} />
        <Txt
          text={'109 — Earths across'}
          fontSize={46}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
        />
      </Node>
      <Node ref={bars2} opacity={0}>
        <Rect width={980} height={70} radius={12} fill={accent} position={[0, -160]} />
        <Txt
          text={'SUN  1,392,700 km'}
          fontSize={44}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -80]}
        />
        <Rect width={30} height={70} radius={12} fill={BLUE} position={[-475, 40]} />
        <Txt
          text={'EARTH  12,742 km'}
          fontSize={44}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 120]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 3: cube ----------
  view.add(
    <Node ref={act3} opacity={0}>
      <Txt
        ref={head3}
        text={'VOLUME GROWS'}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -620]}
        opacity={0}
        scale={0.92}
      />
      <Txt
        ref={sub3}
        text={'WITH THE CUBE'}
        fontSize={46}
        fontWeight={600}
        fontFamily={FONT}
        fill={accent}
        position={[0, -500]}
        opacity={0}
        scale={0.92}
      />
      {/* NOTE: do NOT build this row with a <Layout>. A Layout flattens
          Node-wrapped Rect+Txt children into one row, so the 109 texts
          land beside their boxes and the whole row runs off both frame
          edges. Explicit positions keep each 109 centred inside its box. */}
      <Node ref={blocks3} opacity={0} scale={0.92}>
        <Rect width={220} height={220} radius={28} fill={panel} stroke={accent} lineWidth={4} position={[-320, -80]} />
        <Txt text={'109'} fontSize={84} fontWeight={700} fontFamily={FONT} fill={WHITE} position={[-320, -80]} />
        <Txt text={'×'} fontSize={84} fontWeight={700} fontFamily={FONT} fill={accent} position={[-160, -80]} />
        <Rect width={220} height={220} radius={28} fill={panel} stroke={accent} lineWidth={4} position={[0, -80]} />
        <Txt text={'109'} fontSize={84} fontWeight={700} fontFamily={FONT} fill={WHITE} position={[0, -80]} />
        <Txt text={'×'} fontSize={84} fontWeight={700} fontFamily={FONT} fill={accent} position={[160, -80]} />
        <Rect width={220} height={220} radius={28} fill={panel} stroke={accent} lineWidth={4} position={[320, -80]} />
        <Txt text={'109'} fontSize={84} fontWeight={700} fontFamily={FONT} fill={WHITE} position={[320, -80]} />
      </Node>
      <Node ref={cubed3} opacity={0} scale={0.92}>
        <Txt
          text={'109³'}
          fontSize={200}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -140]}
        />
        <Txt
          text={'= 1.3 MILLION'}
          fontSize={84}
          fontWeight={700}
          fontFamily={FONT}
          fill={accent}
          position={[0, 120]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 4: volumes ----------
  view.add(
    <Node ref={act4} opacity={0}>
      <Txt
        ref={head4}
        text={'CHECK THE VOLUMES'}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, -560]}
        opacity={0}
        scale={0.92}
      />
      <Node ref={bars4} opacity={0}>
        <Rect width={980} height={90} radius={12} fill={accent} position={[0, -200]} />
        <Txt
          text={'1,412,000 trillion cubic km'}
          fontSize={44}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, -120]}
        />
        <Rect width={10} height={90} radius={5} fill={BLUE} position={[-485, 40]} />
        <Txt
          text={'1.083 trillion cubic km'}
          fontSize={44}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 120]}
        />
      </Node>
      <Node ref={chip4a} position={[-1100, 180]} opacity={0}>
        <Rect width={980} height={76} radius={38} fill={panel} />
        <Circle size={18} fill={accent} position={[-440, 0]} />
        <Txt
          text={'1,412,000 trillion cubic km in the Sun'}
          fontSize={46}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
        />
      </Node>
      <Node ref={chip4b} position={[-1100, 280]} opacity={0}>
        <Rect width={980} height={76} radius={38} fill={panel} />
        <Circle size={18} fill={accent} position={[-440, 0]} />
        <Txt
          text={'1.083 trillion cubic km in Earth'}
          fontSize={46}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
        />
      </Node>
      <Node ref={chip4c} position={[-1100, 380]} opacity={0}>
        <Rect width={980} height={76} radius={38} fill={panel} />
        <Circle size={18} fill={accent} position={[-440, 0]} />
        <Txt
          text={'1.3 million — again'}
          fontSize={46}
          fontWeight={600}
          fontFamily={FONT}
          fill={WHITE}
        />
      </Node>
      <Node ref={again4} opacity={0} scale={0.92}>
        <Txt
          text={'1.3 MILLION'}
          fontSize={120}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          position={[0, 100]}
        />
        <Txt
          text={'AGAIN'}
          fontSize={46}
          fontWeight={600}
          fontFamily={FONT}
          fill={accent}
          position={[0, 240]}
        />
      </Node>
    </Node>,
  );

  // ---------- act 5: payoff ----------
  view.add(
    <Node ref={act5} opacity={0}>
      <Txt
        ref={sub5}
        text={'BY VOLUME'}
        fontSize={46}
        fontWeight={600}
        fontFamily={FONT}
        fill={accent}
        position={[0, -700]}
        opacity={0}
        scale={0.92}
      />
      <Txt
        ref={head5}
        text={'1.3 MILLION\nTIMES BIGGER'}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        textAlign={'center'}
        position={[0, -500]}
        opacity={0}
        scale={0.92}
      />
      <Rect
        ref={photo5}
        width={980}
        height={640}
        radius={32}
        clip
        position={[0, 180]}
        opacity={0}
      >
        <Img
          ref={img5}
          src={'/img/sun-hero.jpg'}
          width={980}
          height={640}
        />
        {dots5.map((ref, k) => (
          <Circle
            key={k}
            ref={ref}
            size={44}
            fill={BLUE}
            position={[-385 + (k % 8) * 110, -180 + Math.floor(k / 8) * 120]}
            opacity={0}
          />
        ))}
      </Rect>
      <Node ref={pills5} opacity={0}>
        <Rect width={940} height={96} radius={48} fill={panel} position={[0, 140]} />
        <Txt
          text={'WIDTH  109×'}
          fontSize={52}
          fontWeight={600}
          fontFamily={FONT}
          fill={MUTED}
          position={[0, 140]}
        />
        <Rect width={940} height={96} radius={48} fill={panel} stroke={accent} lineWidth={3} position={[0, 280]} />
        <Txt
          text={'VOLUME  1,300,000×'}
          fontSize={52}
          fontWeight={600}
          fontFamily={FONT}
          fill={accent}
          position={[0, 280]}
        />
      </Node>
    </Node>,
  );

  // ---------- end card ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      {JOB.logo ? (
        <Img src={JOB.logo} width={200} position={[0, -320]} />
      ) : null}
      <Txt
        ref={endTitle}
        text={JOB.endCard.title}
        fontSize={JOB.endCard.titleFontSize}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        textAlign={'center'}
        position={[0, 0]}
        opacity={0}
        scale={0.92}
      />
      <Txt
        ref={endLine}
        text={JOB.endCard.line}
        fontSize={JOB.endCard.lineFontSize}
        fontWeight={400}
        fontFamily={FONT}
        fill={MUTED}
        textAlign={'center'}
        position={[0, 130]}
        opacity={0}
        scale={0.92}
      />
      <Rect width={200} height={8} radius={4} fill={accent} position={[0, 220]} />
    </Node>,
  );

  // ---------- static chrome: logo + caption panel ----------
  if (JOB.logo) {
    view.add(
      <Img
        ref={logo}
        src={JOB.logo}
        width={JOB.logoWidth ?? 120}
        position={[-460, -880]}
        opacity={0}
      />,
    );
  }
  view.add(
    <Rect
      ref={captionPanel}
      width={980}
      height={190}
      radius={28}
      fill={panel}
      position={[0, 900]}
      opacity={0}
    >
      <Txt
        ref={caption}
        text={JOB.scenes[0]?.caption ?? ''}
        fontSize={JOB.captionFontSize}
        fontWeight={600}
        fontFamily={FONT}
        fill={WHITE}
        textAlign={'center'}
      />
    </Rect>,
  );

  // ---------- timeline ----------
  // Intro (0.00-0.50): logo fades in, caption panel slides up.
  yield* all(
    JOB.logo ? logo().opacity(1, 0.4) : waitFor(0),
    captionPanel().position.y(785, 0.5, easeOutCubic),
    captionPanel().opacity(JOB.scenes[0]?.caption ? 1 : 0, 0.4),
    waitFor(JOB.intro),
  );

  // Act 1 (opening): number + subline, Sun photo, Earth dots appear.
  yield* all(
    settle(num1),
    settle(sub1),
    photo1().opacity(1, 0.3),
    img1().scale(1.05, d[0], easeInOutSine),
    delay(0.45 * d[0], sequence(0.12, ...dots1.map((r: any) => r().opacity(1, 0.3)))),
    waitFor(d[0]),
  );

  // Act 2 (width): dots line up across the Sun, chips, width bars.
  yield* all(cut(act1, act2), swapCaption(JOB.scenes[1].caption));
  yield* all(
    settle(head2),
    photo2().opacity(1, 0.3),
    img2().scale(1.05, d[1], easeInOutSine),
    delay(0.3, sequence(0.12, ...dots2.map((r: any) => r().opacity(1, 0.3)))),
    delay(
      0.35 * d[1],
      sequence(0.7, chipIn(chip2a), chipIn(chip2b), chipIn(chip2c)),
    ),
    delay(
      0.65 * d[1],
      all(
        photo2().opacity(0, 0.3),
        chip2a().opacity(0, 0.3),
        chip2b().opacity(0, 0.3),
        chip2c().opacity(0, 0.3),
        bars2().opacity(1, 0.3),
      ),
    ),
    waitFor(wait(d[1] - 0.35)),
  );

  // Act 3 (cube): three 109 blocks, then 109 cubed equals 1.3 million.
  yield* all(cut(act2, act3), swapCaption(JOB.scenes[2].caption));
  yield* all(
    settle(head3),
    settle(sub3),
    settle(blocks3),
    delay(0.5 * d[2], all(blocks3().opacity(0, 0.3), settle(cubed3))),
    waitFor(wait(d[2] - 0.35)),
  );

  // Act 4 (volumes): volume bars, chips, 1.3 million again.
  yield* all(cut(act3, act4), swapCaption(JOB.scenes[3].caption));
  yield* all(
    settle(head4),
    bars4().opacity(1, 0.3),
    delay(
      0.4 * d[3],
      all(
        bars4().opacity(0, 0.3),
        sequence(0.7, chipIn(chip4a), chipIn(chip4b), chipIn(chip4c)),
      ),
    ),
    delay(
      0.7 * d[3],
      all(
        chip4a().opacity(0, 0.3),
        chip4b().opacity(0, 0.3),
        chip4c().opacity(0, 0.3),
        settle(again4),
      ),
    ),
    waitFor(wait(d[3] - 0.35)),
  );

  // Act 5 (payoff): Earth dots fill the Sun, then width vs volume.
  yield* all(cut(act4, act5), swapCaption(JOB.scenes[4].caption));
  yield* all(
    settle(sub5),
    settle(head5),
    photo5().opacity(1, 0.3),
    img5().scale(1.05, d[4], easeInOutSine),
    delay(0.3, sequence(0.06, ...dots5.map((r: any) => r().opacity(1, 0.3)))),
    delay(
      0.55 * d[4],
      all(photo5().opacity(0, 0.3), pills5().opacity(1, 0.3)),
    ),
    waitFor(wait(d[4] - 0.35)),
  );

  // End card (2.0 s hold).
  yield* cut(act5, endCard);
  yield* all(settle(endTitle), settle(endLine), waitFor(JOB.hold - 0.01));
});
