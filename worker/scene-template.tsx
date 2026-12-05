// Generic Short scene for the video worker.
//
// One scene file renders EVERY job. The job data comes from
// `../job-data.ts`, which build_scene.py writes from the job JSON.
// No per-video hand-written scene is needed.
//
// HOUSE RULES, baked in here (from day10.tsx / day41.tsx comments):
// - Every Layout row carries the `layout` prop. Without it Motion Canvas
//   leaves layout disabled and children stack at the row centre.
// - Words use a plain fade + gentle settle (scale 0.92 to 1,
//   easeOutCubic, no overshoot). NEVER scale-from-0 with easeOutBack.
// - Scene changes are hard cuts: 0.05 s opacity swap, no slides, so
//   ffmpeg scene detection registers real cuts.
// - Caption swaps run inside the cut: fade out, swap text, fade in.
// - The channel logo is static top-left on every frame. It never moves,
//   zooms or drops out.
// - One headline OR one number per frame, never both full-size.
// - 1080x1920, 30 fps. No word "hook" and no "free calculator" text
//   may appear anywhere on screen; the worker rejects jobs that
//   contain them before rendering.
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

// Plain fade + gentle settle. No scale-from-zero, no spring overshoot,
// so every word lands exactly readable.
const settle = (ref: any) =>
  all(ref().scale(1, 0.35, easeOutCubic), ref().opacity(1, 0.3));

// Stat rows slide in on position only (easeOutBack on x is fine;
// it is never used on scale).
const rowIn = (ref: any) =>
  all(ref().position.x(0, 0.5, easeOutBack), ref().opacity(1, 0.3));

export default makeScene2D(function* (view) {
  const bg = JOB.brand.background;
  const accent = JOB.brand.accent;
  const panel = JOB.brand.panel;
  view.fill(bg);

  const logo = createRef<Img>();
  const captionBar = createRef<Rect>();
  const caption = createRef<Txt>();
  const endCard = createRef<Node>();
  const endTitle = createRef<Txt>();
  const endLine = createRef<Txt>();

  const sceneNodes = JOB.scenes.map(() => createRef<Node>());
  const headlineRefs = JOB.scenes.map(() => createRef<Txt>());
  const sublineRefs = JOB.scenes.map(() => createRef<Txt>());
  const bigNumberRefs = JOB.scenes.map(() => createRef<Txt>());
  const imageRefs = JOB.scenes.map(() => createRef<Img>());
  const statRowRefs = JOB.scenes.map((s) =>
    (s.stats ?? []).map(() => createRef<Layout>()),
  );

  // ---------- static logo, top-left, never moves ----------
  if (JOB.logo) {
    view.add(
      <Img
        ref={logo}
        src={JOB.logo}
        width={JOB.logoWidth ?? 120}
        position={[-460, -880]}
      />,
    );
  }

  // ---------- caption bar, bottom ----------
  view.add(
    <Node>
      <Rect
        ref={captionBar}
        width={1080}
        height={120}
        fill={panel}
        opacity={JOB.scenes[0]?.caption ? 0.92 : 0}
        position={[0, 860]}
      />
      <Txt
        ref={caption}
        text={JOB.scenes[0]?.caption ?? ''}
        fontSize={42}
        fontWeight={400}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 860]}
        opacity={JOB.scenes[0]?.caption ? 1 : 0}
      />
    </Node>,
  );

  // ---------- scenes ----------
  JOB.scenes.forEach((scene, i) => {
    view.add(
      <Node ref={sceneNodes[i]} opacity={i === 0 ? 1 : 0}>
        <Circle size={760} fill={accent} opacity={0.06} position={[720, -820]} />
        <Circle size={820} fill={accent} opacity={0.05} position={[-720, 820]} />
        {scene.subline ? (
          <Txt
            ref={sublineRefs[i]}
            text={scene.subline}
            fontSize={46}
            fontWeight={600}
            fontFamily={FONT}
            fill={accent}
            width={960}
            textAlign="center"
            position={[0, -700]}
            opacity={0}
            scale={0.92}
          />
        ) : null}
        <Txt
          ref={headlineRefs[i]}
          text={scene.headline}
          fontSize={84}
          fontWeight={700}
          fontFamily={FONT}
          fill={WHITE}
          width={960}
          textAlign="center"
          position={[0, -560]}
          opacity={0}
          scale={0.92}
        />
        {scene.bigNumber ? (
          <Txt
            ref={bigNumberRefs[i]}
            text={scene.bigNumber}
            fontSize={200}
            fontWeight={700}
            fontFamily={FONT}
            fill={WHITE}
            position={[0, -80]}
            opacity={0}
            scale={0.92}
          />
        ) : null}
        {scene.image ? (
          <Img
            ref={imageRefs[i]}
            src={scene.image}
            width={980}
            position={[0, 120]}
            opacity={0}
          />
        ) : null}
        {scene.stats && scene.stats.length > 0 ? (
          <Layout
            layout
            direction="column"
            gap={28}
            alignItems="center"
            position={[0, 300]}
          >
            {scene.stats.map((stat, j) => (
              <Layout
                ref={statRowRefs[i][j]}
                layout
                direction="row"
                gap={20}
                alignItems="center"
                opacity={0}
              >
                <Circle size={20} fill={accent} />
                <Txt
                  text={stat.label}
                  fontSize={52}
                  fontWeight={700}
                  fontFamily={FONT}
                  fill={WHITE}
                />
                {stat.sub ? (
                  <Txt
                    text={stat.sub}
                    fontSize={44}
                    fontWeight={400}
                    fontFamily={FONT}
                    fill={MUTED}
                  />
                ) : null}
              </Layout>
            ))}
          </Layout>
        ) : null}
      </Node>,
    );
  });

  // ---------- end card ----------
  view.add(
    <Node ref={endCard} opacity={0}>
      {JOB.logo ? (
        <Img src={JOB.logo} width={200} position={[0, -320]} />
      ) : null}
      <Txt
        ref={endTitle}
        text={JOB.endCard.title}
        fontSize={84}
        fontWeight={700}
        fontFamily={FONT}
        fill={WHITE}
        position={[0, 0]}
        opacity={0}
        scale={0.92}
      />
      <Txt
        ref={endLine}
        text={JOB.endCard.line}
        fontSize={48}
        fontWeight={400}
        fontFamily={FONT}
        fill={MUTED}
        position={[0, 130]}
        opacity={0}
        scale={0.92}
      />
      <Rect width={200} height={8} radius={4} fill={accent} position={[0, 220]} />
    </Node>,
  );

  function* swapCaption(text: string) {
    const show = text ? 1 : 0;
    yield* all(
      caption().opacity(0, 0.15),
      captionBar().opacity(0, 0.15),
    );
    caption().text(text);
    yield* all(
      caption().opacity(show, 0.2),
      captionBar().opacity(show ? 0.92 : 0, 0.2),
    );
  }

  function* cut(from: any, to: any) {
    yield* all(from().opacity(0, 0.05), to().opacity(1, 0.05));
  }

  // ---------- timeline ----------
  // Intro hold on the first scene, then one block per scene.
  // Each block lasts exactly the scene duration (narration segment
  // length + the 0.2 s gap), so the visuals stay in step with the
  // narration that gets muxed on afterwards with a 0.5 s offset.
  yield* waitFor(JOB.intro);

  for (let i = 0; i < JOB.scenes.length; i++) {
    const scene = JOB.scenes[i];
    const dur = scene.duration;
    if (i > 0) {
      yield* cut(sceneNodes[i - 1], sceneNodes[i]);
      yield* swapCaption(scene.caption ?? '');
    }
    const parts: any[] = [
      settle(headlineRefs[i]),
      waitFor(dur),
    ];
    if (scene.subline) {
      parts.push(settle(sublineRefs[i]));
    }
    if (scene.bigNumber) {
      parts.push(settle(bigNumberRefs[i]));
    }
    if (scene.image) {
      parts.push(imageRefs[i]().opacity(1, 0.3));
      parts.push(imageRefs[i]().scale(1.04, dur, easeInOutSine));
    }
    const rows = statRowRefs[i];
    if (rows.length > 0) {
      parts.push(sequence(0.12, ...rows.map((r: any) => rowIn(r))));
    }
    yield* all(...parts);
  }

  yield* cut(sceneNodes[JOB.scenes.length - 1], endCard);
  yield* all(settle(endTitle), settle(endLine));
  yield* waitFor(JOB.hold);
});
