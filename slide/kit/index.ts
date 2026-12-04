/**
 * Kit slide dùng chung của khoá học (xem docs/slide-guide.md).
 * Dùng trong deck: `import { defineStage, Em, ... } from '../../kit';`
 */
export { K, FONT, toneColor } from './style';
export type { Tone } from './style';
export { Icon, ICON_NAMES } from './icons';
export type { IconName } from './icons';
export {
  Stage,
  defineStage,
  Cover,
  Opener,
  Fit,
  useFitBox,
  useFitScale,
  Scaled,
  textLen,
  Photo,
  SceneBackdrop,
  Reveal,
  Em,
  Num,
  Lede,
  Text,
  Label,
  Glass,
  Chip,
  CountUp,
  Stat,
  Checkpoint,
  QA,
  Beats,
  Beat,
  Credits,
  formatVi,
  useLive,
  cv,
} from './stage';
export type { Credit, StageProps, CoverProps, OpenerProps, PhotoTone, PhotoSide } from './stage';
export {
  Stack,
  Grid,
  Bullet,
  Row,
  Point,
  Myth,
  Quote,
  Fact,
  IconCard,
  Toast,
  Divider,
  ServerRow,
  Rung,
  Ladder,
  StackedBars,
  ToolCard,
} from './blocks';
export type { Segment, StackRow, StackMark } from './blocks';
export { kitTransition, kitCoverTransition } from './transition';
export { Diagram, LoadBalancerDiagram } from './diagram';
export type { DNode, DEdge, DSide } from './diagram';
export { Bars, LineChart, Meter, QueueFlow, Compare, Table } from './charts';
export { Timeline, Columns, Sequence } from './timeline';
export type { TLane, TSpan, TBar, TDot, TLevel, TMark, TBracket, ColItem, ColMark, SeqMsg } from './timeline';
export type { BarItem, BarMark, Series, ChartMark, Side } from './charts';
export {
  SceneRacks,
  SceneBigVsMany,
  SceneKitchen,
  SceneQueue,
  SceneHourglass,
  SceneShelves,
  SceneFunnel,
  ScenePhone,
  SCENES,
  SCENE_ASPECT,
  FitScene,
} from './scenes';
export type { SceneName } from './scenes';
