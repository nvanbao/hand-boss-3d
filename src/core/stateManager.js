/**
 * Quản lý trạng thái toàn cục: INTRO -> TUTORIAL -> BATTLE -> RESULT.
 * Đảm bảo Boss tuyệt đối không tấn công khi chưa bật Camera và chưa vào trận.
 */
export function createStateManager(initialState = 'INTRO') {
  let state = initialState;
  const listeners = new Set();

  return {
    getState() {
      return state;
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setState(next) {
      if (next === state) return;
      const prev = state;
      state = next;
      for (const listener of listeners) {
        listener(state, prev);
      }
    }
  };
}
