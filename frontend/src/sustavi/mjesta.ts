/** Sva mjesta na ruti, redom. */
export const MJESTA = [
  'tokio', 'drift', 'fuji', 'kyoto', 'nara', 'osaka', 'sangaj', 'peking', 'zid', 'xian', 'chengdu', 'chongqing', 'zhangjiajie', 'guilin', 'hong-kong',
] as const;
export type ImeMjesta = (typeof MJESTA)[number];
