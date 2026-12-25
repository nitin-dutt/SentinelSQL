import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {figures} from './figures';

const Root: React.FC = () => (
  <>
    {figures.map(({id, height, Component}) => (
      <Composition key={id} id={id} component={Component} width={1600} height={height} fps={1} durationInFrames={1} />
    ))}
  </>
);

registerRoot(Root);
