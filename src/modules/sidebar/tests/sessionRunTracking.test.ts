import assert from 'node:assert/strict';

import { act, renderHook } from '@testing-library/react';
import { test } from 'vitest';

import { markSessionViewed, useSessionReadState, useTrackSessionRuns } from '@/modules/sidebar/hooks/useSessionReadState';

test('a run stays unseen after it ends until the session is viewed', () => {
  const { result, rerender } = renderHook(({ busy }) => {
    useTrackSessionRuns(busy);
    return useSessionReadState();
  }, { initialProps: { busy: new Set(['s1']) as ReadonlySet<string> } });

  assert.equal(result.current.hasUnseenRun('s1'), true);
  rerender({ busy: new Set() });
  assert.equal(result.current.hasUnseenRun('s1'), true);
  assert.ok(JSON.parse(localStorage.getItem('sessionReadState') ?? '{}').ran.s1);

  act(() => markSessionViewed('s1'));
  assert.equal(result.current.hasUnseenRun('s1'), false);

  rerender({ busy: new Set(['s1']) });
  assert.equal(result.current.hasUnseenRun('s1'), true);
});
