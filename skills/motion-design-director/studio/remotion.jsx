import React, {useLayoutEffect, useRef} from 'react';
import {
  Composition, Html5Audio, registerRoot, Sequence, staticFile,
  useCurrentFrame, useDelayRender, useVideoConfig,
} from 'remotion';
import './project.js';
import './engine.js';

const plan = window.MDD.validate(window.INITIAL_PLAN);
const fps = plan.fps.num / plan.fps.den;

// Sequence subtracts the start once. The shared canvas needs global time.
function Shot({start, trace}) {
  const ref = useRef(null);
  const local = useCurrentFrame();
  const {width, height, fps: actualFps} = useVideoConfig();
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  useLayoutEffect(() => {
    const handle = delayRender('Prepare local type and paint shot');
    let active = true;
    document.fonts.ready.then(() => {
      if (!active) return;
      const state = window.MDD.draw(ref.current, plan, start + local);
      if (trace) console.info('MDD ' + JSON.stringify(state));
      active = false;
      continueRender(handle);
    }).catch(cancelRender);
    return () => {
      if (active) continueRender(handle);
      active = false;
    };
  }, [start, local, trace, delayRender, continueRender, cancelRender]);
  if (actualFps !== fps || width !== plan.width || height !== plan.height) {
    throw Error('Retime or recompose in the plan before changing output settings.');
  }
  return <canvas ref={ref} width={width} height={height} />;
}

function Film({trace}) {
  return <>
    {plan.scenes.map(({beatId, range: {inFrame, outFrameExclusive}}) =>
      <Sequence key={beatId} name={beatId} from={inFrame}
        durationInFrames={outFrameExclusive - inFrame}>
        <Shot start={inFrame} trace={trace} />
      </Sequence>
    )}
    {plan.cues.length > 0 && <Html5Audio src={staticFile('mix.wav')} />}
  </>;
}

function Root() {
  return <Composition id="Motion" component={Film} defaultProps={{trace: false}}
    width={plan.width} height={plan.height} fps={fps} durationInFrames={plan.durationFrames} />;
}

registerRoot(Root);
